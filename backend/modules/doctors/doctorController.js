const User = require('../../models/User');
const { GoogleGenerativeAI } = require('@google/generative-ai');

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
        console.error('Doctor bio generation error:', err.message || err);
        return fallbackBio;
    }
};

// Get all approved doctors, optionally filtered by speciality
const getApprovedDoctors = async (req, res) => {
    const { speciality } = req.query;
    try {
        const query = { role: 'Doctor', isApproved: true };
        if (speciality) {
            query.specialization = speciality;
        }
        const doctors = await User.find(query);
        res.json(doctors || []);
    } catch (err) {
        console.error("Error fetching approved doctors:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Get single doctor by doctorIdNo
const getSingleDoctor = async (req, res) => {
    const { doctorIdNo } = req.params;
    try {
        const doctor = await User.findOne({ doctorIdNo, role: 'Doctor' });
        if (!doctor) {
            return res.status(404).json({ msg: 'Doctor not found' });
        }
        res.json(doctor);
    } catch (err) {
        console.error("Error fetching doctor:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Delete a doctor (Admin only)
const deleteDoctor = async (req, res) => {
    const { doctorIdNo } = req.params;
    try {
        const result = await User.deleteOne({ doctorIdNo, role: 'Doctor' });
        if (result.deletedCount === 0) {
            return res.status(404).json({ msg: 'Doctor not found' });
        }
        res.json({ msg: 'Doctor deleted successfully' });
    } catch (err) {
        console.error("Error deleting doctor:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Approve or reject doctor (Admin only)
const approveDoctor = async (req, res) => {
    const { doctorIdNo } = req.params;
    const { isApproved } = req.body;

    try {
        const doctor = await User.findOne({ doctorIdNo, role: 'Doctor' });
        if (!doctor) {
            return res.status(404).json({ msg: 'Doctor not found' });
        }
        doctor.isApproved = isApproved;
        if (isApproved === true && !doctor.about) {
            doctor.about = await generateDoctorBio(doctor);
        }
        await doctor.save();
        res.json(doctor);
    } catch (err) {
        console.error("Error approving doctor:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

const getApprovedSpecializations = async (req, res) => {
    try {
        const specializations = await User.distinct('specialization', {
            role: 'Doctor',
            isApproved: true
        });
        res.json(specializations.filter(Boolean).sort());
    } catch (err) {
        console.error('Error fetching specializations:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

module.exports = {
    getApprovedDoctors,
    getSingleDoctor,
    deleteDoctor,
    approveDoctor,
    getApprovedSpecializations
};
