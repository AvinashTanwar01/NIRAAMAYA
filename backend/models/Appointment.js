const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    doctorId: {
        type: String,
        required: true,
        default: null
    },
    patientId: {
        type: String,
        required: true,
    },
    fullName: {
        type: String,
        required: true
    },
    dateOfBirth: {
        type: Date,
        required: true
    },
    gender: {
        type: String,
        required: true
    },
    phoneNo: {
        type: String,
        required: true
    },
    appointmentTime: {
        type: String, 
        required: true
    },
    appointmentDate: {
        type: String,
        required: true
    },
    patientSummary: {
        type: String,
        required: false
    },
    approval: {
        type: Boolean,
        required: false,
        default: null // null=pending, true=approved, false=rejected
    },
    completionStatus: {
        type: Boolean,
        required: true,
        default: false
    },
    appointmentType: {
        type: String,
        enum: ['In-Person', 'Video Call'],
        required: true,
        default: null
    },
    meetingId: {
        type: String,
        default: null
    },
    prescription: {
        problems: { type: String, default: '' },
        medicines: [{
            name: String,
            dosage: String,
            instructions: String,
            startDate: String,
            endDate: String
        }]
    }
}, { collection: 'appointments' });

module.exports = mongoose.model('Appointment', AppointmentSchema);
