const { GoogleGenerativeAI } = require('@google/generative-ai');

const medibotPrompt = "You are MediBot, a medical assistant for the NIRAMAYA healthcare platform. Help patients with minor health questions and website navigation. For serious symptoms, always recommend they consult a doctor. Keep responses concise and friendly. Never diagnose. If someone asks where to find something on the website, guide them clearly.";
const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';
let quotaBlockedUntil = 0;

const getLocalMediBotReply = (message = '') => {
    const text = message.toLowerCase();

    if (/\b(hi|hello|hey|namaste)\b/.test(text)) {
        return "Hey! I'm MediBot. I can help you book appointments, find doctors, understand your health card, or guide you around NIRAAMAYA.";
    }

    if (text.includes('appointment') || text.includes('book') || text.includes('doctor')) {
        return "To book an appointment, open All Doctors, choose a specialist, select a doctor, then pick an available date, time slot, and appointment type. Red time slots are already booked and cannot be selected.";
    }

    if (text.includes('health card') || text.includes('card') || text.includes('qr')) {
        return "Your digital health card is available in My Profile. You can view the preview there, open the full card, download it as PNG, and upload records when needed.";
    }

    if (text.includes('prescription') || text.includes('medicine')) {
        return "You can view prescriptions from completed appointments in My Appointments or My Profile. If a prescription is missing, it may not have been added by the doctor yet.";
    }

    if (text.includes('video') || text.includes('call') || text.includes('room')) {
        return "For approved video call appointments, open My Appointments and use the Join Video button. The room ID is shown on the approved appointment card.";
    }

    if (text.includes('emergency') || text.includes('chest pain') || text.includes('breathing') || text.includes('severe')) {
        return "If symptoms are severe or urgent, please contact emergency services or visit the nearest hospital immediately. I can help with basic guidance, but I cannot diagnose.";
    }

    return "I can help with booking appointments, doctor search, prescriptions, health cards, records, and video call navigation. For medical symptoms, please consult a doctor for a proper diagnosis.";
};

const getRetryDelayMs = (err) => {
    const message = err?.message || '';
    const retryDelay = message.match(/"retryDelay":"(\d+)s"/)?.[1] || message.match(/retry in ([\d.]+)s/i)?.[1];
    return retryDelay ? Math.ceil(Number(retryDelay) * 1000) : 60 * 1000;
};

const isQuotaError = (err) => {
    const message = err?.message || '';
    return err?.status === 429 || message.includes('429') || message.toLowerCase().includes('quota') || message.includes('Too Many Requests');
};

const isModelConfigError = (err) => {
    const message = err?.message || '';
    return err?.status === 404 || message.includes('404') || message.includes('is not found') || message.includes('not supported');
};

// Interact with MediBot AI Chatbot
const interactWithMediBot = async (req, res) => {
    const { messages = [] } = req.body;
    const normalizedMessages = messages.filter((message, index) => !(index === 0 && message.isBot));
    const latestMessage = [...normalizedMessages].reverse().find((message) => !message.isBot)?.text;

    if (!latestMessage) {
        return res.status(400).json({ msg: 'No message provided.' });
    }

    if (Date.now() < quotaBlockedUntil) {
        return res.json({
            reply: getLocalMediBotReply(latestMessage),
            fallback: true
        });
    }

    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("Gemini API Key is missing in environment variables");
            return res.status(200).json({
                reply: getLocalMediBotReply(latestMessage),
                fallback: true
            });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
            systemInstruction: medibotPrompt,
        });

        const history = normalizedMessages.slice(0, -1).map((message) => ({
            role: message.isBot ? 'model' : 'user',
            parts: [{ text: message.text || '' }],
        })).filter((message) => message.parts[0].text);

        const chat = model.startChat({ history });
        const result = await chat.sendMessage(latestMessage);
        
        res.json({ reply: result.response.text() });
    } catch (err) {
        console.error('Gemini chat error:', err.message || err);
        if (isQuotaError(err)) {
            quotaBlockedUntil = Date.now() + getRetryDelayMs(err);
        } else if (isModelConfigError(err)) {
            quotaBlockedUntil = Date.now() + 5 * 60 * 1000;
        }
        res.status(200).json({
            reply: getLocalMediBotReply(latestMessage),
            fallback: true
        });
    }
};

module.exports = {
    interactWithMediBot
};
