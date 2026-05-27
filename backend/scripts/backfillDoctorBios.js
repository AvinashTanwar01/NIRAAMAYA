require('dotenv').config();
const mongoose = require('mongoose');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');

const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';

const buildFallbackDoctorBio = (doctor) => {
    const experienceText = doctor.experience ? `${doctor.experience} years of experience` : 'clinical experience';
    return `${doctor.fullName} is a ${doctor.specialization} with ${experienceText}. They are committed to patient-centered care, clear communication, and helping patients make informed decisions about their health.`;
};

const generateDoctorBio = async (doctor) => {
    const fallbackBio = buildFallbackDoctorBio(doctor);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return fallbackBio;

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        });
        const prompt = [
            'Write a concise professional doctor bio for a healthcare appointment platform.',
            'Keep it factual, warm, and patient-friendly.',
            'Do not invent degrees, awards, hospital names, diagnoses, or claims not provided.',
            'Use 2-3 sentences only.',
            `Name: ${doctor.fullName}`,
            `Specialization: ${doctor.specialization}`,
            `Experience: ${doctor.experience || 'Not specified'} years`,
            `Doctor ID: ${doctor.doctorIdNo}`
        ].join('\n');
        const result = await model.generateContent(prompt);
        const bio = result.response.text().trim();
        return bio || fallbackBio;
    } catch (err) {
        console.error(`Bio generation failed for ${doctor.doctorIdNo}:`, err.message || err);
        return fallbackBio;
    }
};

const backfillDoctorBios = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not set');
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        const doctors = await User.find({
            role: 'Doctor',
            isApproved: true,
            $or: [
                { about: { $exists: false } },
                { about: null },
                { about: '' }
            ]
        });

        console.log(`Found ${doctors.length} approved doctors missing bios.`);

        for (const doctor of doctors) {
            doctor.about = await generateDoctorBio(doctor);
            await doctor.save();
            console.log(`Updated bio for ${doctor.doctorIdNo} - ${doctor.fullName}`);
        }

        console.log('Doctor bio backfill complete.');
    } catch (err) {
        console.error('Doctor bio backfill failed:', err.message || err);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

backfillDoctorBios();
