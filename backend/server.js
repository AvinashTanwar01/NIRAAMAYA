require('dotenv').config(); // Load environment variables first
if (!process.env.GEMINI_API_KEY) {
  console.error('WARNING: GEMINI_API_KEY is not set in .env — MediBot will not work');
}
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to Database
connectDB();

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Import Routers
const authRoutes = require('./modules/auth/authRoutes');
const doctorRoutes = require('./modules/doctors/doctorRoutes');
const appointmentRoutes = require('./modules/appointments/appointmentRoutes');
const prescriptionRoutes = require('./modules/prescriptions/prescriptionRoutes');
const patientRoutes = require('./modules/patients/patientRoutes');
const chatRoutes = require('./modules/chat/chatRoutes');

// Mount Routers (New REST API structure)
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/chat', chatRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
