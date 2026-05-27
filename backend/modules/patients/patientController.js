const User = require('../../models/User');
const Appointment = require('../../models/Appointment');

// Get public patient profile + completed appointments
const getPublicPatientProfile = async (req, res) => {
    const { uniqueId } = req.params;

    try {
        const patient = await User.findOne({ uniqueId, role: 'Patient' }).select('-password');
        if (!patient) {
            return res.status(404).json({ msg: 'Patient not found' });
        }

        const appointments = await Appointment.find({
            patientId: uniqueId,
            completionStatus: true
        }).sort({ appointmentDate: -1 });

        const completedAppointments = await Promise.all(appointments.map(async (appointment) => {
            const doctor = await User.findOne({ doctorIdNo: appointment.doctorId, role: 'Doctor' }).select('fullName specialization');
            return {
                meetingId: appointment.meetingId,
                appointmentDate: appointment.appointmentDate,
                appointmentTime: appointment.appointmentTime,
                appointmentType: appointment.appointmentType,
                doctorName: doctor?.fullName || appointment.doctorId,
                doctorSpecialization: doctor?.specialization || '',
                prescription: appointment.prescription || { problems: '', medicines: [] }
            };
        }));

        res.json({
            patient: {
                fullName: patient.fullName,
                dateOfBirth: patient.dateOfBirth,
                gender: patient.gender,
                phoneNo: patient.phoneNo,
                address: patient.address,
                profileImage: patient.profileImage,
                uniqueId: patient.uniqueId
            },
            appointments: completedAppointments
        });
    } catch (err) {
        console.error('Error fetching public patient profile:', err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

module.exports = {
    getPublicPatientProfile
};
