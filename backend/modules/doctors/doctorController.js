const User = require('../../models/User');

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
