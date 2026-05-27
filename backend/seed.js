require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Appointment = require('./models/Appointment');

const seedDB = async () => {
    try {
        console.log("Connecting to Database...");
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("Connected to Database.");

        // 1. Clear Collections
        console.log("Clearing existing collections...");
        await User.deleteMany({});
        await Appointment.deleteMany({});
        console.log("Collections cleared.");

        // 2. Insert Admin User
        console.log("Seeding Admin...");
        const admin = new User({
            fullName: 'Admin Niramaya',
            email: 'admin@niramaya.com',
            password: 'Admin@123',
            adminUniqueId: 'NIRA-ADMIN-001',
            role: 'Admin',
            gender: 'Male',
            dateOfBirth: new Date('1985-01-01'),
            phoneNo: '9999999999',
            address: 'Niramaya Headquarters, Delhi'
        });
        await admin.save();
        console.log("Admin seeded.");

        // 3. Insert Doctors
        console.log("Seeding Doctors...");
        const doctorsData = [
            {
                fullName: 'Dr. Arjun Mehta',
                email: 'drarjun@niramaya.com',
                password: 'Doctor@123',
                role: 'Doctor',
                gender: 'Male',
                dateOfBirth: new Date('1988-04-12'),
                phoneNo: '9876543210',
                address: 'Metro Clinic, Mumbai',
                experience: '8',
                specialization: 'General physician',
                doctorIdNo: 'DOC001',
                isApproved: true
            },
            {
                fullName: 'Dr. Priya Sharma',
                email: 'drpriya@niramaya.com',
                password: 'Doctor@123',
                role: 'Doctor',
                gender: 'Female',
                dateOfBirth: new Date('1991-09-25'),
                phoneNo: '9876543211',
                address: 'Skin Care Centre, Bangalore',
                experience: '5',
                specialization: 'Dermatologist',
                doctorIdNo: 'DOC002',
                isApproved: true
            },
            {
                fullName: 'Dr. Sunita Rao',
                email: 'drsunita@niramaya.com',
                password: 'Doctor@123',
                role: 'Doctor',
                gender: 'Female',
                dateOfBirth: new Date('1984-06-15'),
                phoneNo: '9876543212',
                address: 'Women Health Clinic, Hyderabad',
                experience: '12',
                specialization: 'Gynecologist',
                doctorIdNo: 'DOC003',
                isApproved: true
            },
            {
                fullName: 'Dr. Ravi Kumar',
                email: 'drravi@niramaya.com',
                password: 'Doctor@123',
                role: 'Doctor',
                gender: 'Male',
                dateOfBirth: new Date('1989-11-30'),
                phoneNo: '9876543213',
                address: 'Kids Care Hospital, Chennai',
                experience: '7',
                specialization: 'Pediatricians',
                doctorIdNo: 'DOC004',
                isApproved: true
            },
            {
                fullName: 'Dr. Kavita Joshi',
                email: 'drkavita@niramaya.com',
                password: 'Doctor@123',
                role: 'Doctor',
                gender: 'Female',
                dateOfBirth: new Date('1986-02-18'),
                phoneNo: '9876543214',
                address: 'Neuroscience Clinic, Delhi',
                experience: '10',
                specialization: 'Neurologist',
                doctorIdNo: 'DOC005',
                isApproved: true
            },
            {
                fullName: 'Dr. Amit Patel',
                email: 'dramit@niramaya.com',
                password: 'Doctor@123',
                role: 'Doctor',
                gender: 'Male',
                dateOfBirth: new Date('1990-07-08'),
                phoneNo: '9876543215',
                address: 'Gastro Clinic, Ahmedabad',
                experience: '6',
                specialization: 'Gastroenterologist',
                doctorIdNo: 'DOC006',
                isApproved: true
            }
        ];

        const doctors = [];
        for (const docInfo of doctorsData) {
            const doc = new User(docInfo);
            await doc.save();
            doctors.push(doc);
        }
        console.log("6 Doctors seeded.");

        // 4. Insert Patients
        console.log("Seeding Patients...");
        const patient1 = new User({
            fullName: 'Rahul Verma',
            email: 'rahul@test.com',
            password: 'Patient@123',
            role: 'Patient',
            gender: 'Male',
            dateOfBirth: new Date('1995-05-15'),
            phoneNo: '1234567890',
            address: '123 Main St, New Delhi'
        });
        await patient1.save();

        const patient2 = new User({
            fullName: 'Anjali Singh',
            email: 'anjali@test.com',
            password: 'Patient@123',
            role: 'Patient',
            gender: 'Female',
            dateOfBirth: new Date('1998-08-20'),
            phoneNo: '0987654321',
            address: '456 Elm St, Noida'
        });
        await patient2.save();
        console.log("2 Patients seeded with unique IDs:", patient1.uniqueId, patient2.uniqueId);

        // 5. Insert Appointments
        console.log("Seeding Appointments...");
        const appointmentsData = [
            {
                doctorId: 'DOC001',
                patientId: patient1.uniqueId,
                fullName: patient1.fullName,
                dateOfBirth: patient1.dateOfBirth,
                gender: patient1.gender,
                phoneNo: patient1.phoneNo,
                appointmentTime: '10:00 AM',
                appointmentDate: '2026-05-10',
                patientSummary: 'Regular fever and severe cold symptoms.',
                approval: true,
                completionStatus: true,
                appointmentType: 'In-Person',
                meetingId: 'MEET-001',
                prescription: {
                    problems: 'Viral Fever & Cough',
                    medicines: [
                        {
                            name: 'Paracetamol',
                            dosage: '500mg',
                            instructions: 'Twice daily after meals',
                            startDate: '2026-05-10',
                            endDate: '2026-05-13'
                        },
                        {
                            name: 'Cough Syrup',
                            dosage: '10ml',
                            instructions: 'Three times daily before sleep',
                            startDate: '2026-05-10',
                            endDate: '2026-05-15'
                        }
                    ]
                }
            },
            {
                doctorId: 'DOC002',
                patientId: patient1.uniqueId,
                fullName: patient1.fullName,
                dateOfBirth: patient1.dateOfBirth,
                gender: patient1.gender,
                phoneNo: patient1.phoneNo,
                appointmentTime: '02:30 PM',
                appointmentDate: '2026-05-15',
                patientSummary: 'Red itchy rash on forearms.',
                approval: true,
                completionStatus: true,
                appointmentType: 'Video Call',
                meetingId: 'MEET-002',
                prescription: {
                    problems: 'Mild Allergic Dermatitis',
                    medicines: [
                        {
                            name: 'Cetirizine',
                            dosage: '10mg',
                            instructions: 'Once daily at bedtime',
                            startDate: '2026-05-15',
                            endDate: '2026-05-20'
                        },
                        {
                            name: 'Soothe Cream',
                            dosage: 'Apply thin layer',
                            instructions: 'Twice daily to affected areas',
                            startDate: '2026-05-15',
                            endDate: '2026-05-22'
                        }
                    ]
                }
            },
            {
                doctorId: 'DOC003',
                patientId: patient1.uniqueId,
                fullName: patient1.fullName,
                dateOfBirth: patient1.dateOfBirth,
                gender: patient1.gender,
                phoneNo: patient1.phoneNo,
                appointmentTime: '11:00 AM',
                appointmentDate: '2026-06-01',
                patientSummary: 'Annual maternity checkup schedule.',
                approval: true,
                completionStatus: false,
                appointmentType: 'In-Person',
                meetingId: 'MEET-003'
            },
            {
                doctorId: 'DOC004',
                patientId: patient2.uniqueId,
                fullName: patient2.fullName,
                dateOfBirth: patient2.dateOfBirth,
                gender: patient2.gender,
                phoneNo: patient2.phoneNo,
                appointmentTime: '04:00 PM',
                appointmentDate: '2026-06-05',
                patientSummary: 'Pediatric consultation for viral rash prevention.',
                approval: false,
                completionStatus: false,
                appointmentType: 'Video Call',
                meetingId: 'MEET-004'
            }
        ];

        await Appointment.insertMany(appointmentsData);
        console.log("4 Appointments seeded.");
        console.log("Database seeded successfully!");
        mongoose.connection.close();
    } catch (err) {
        console.error("Seeding error:", err);
        mongoose.connection.close();
    }
};

seedDB();
