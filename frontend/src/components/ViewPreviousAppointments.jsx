import { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios'; 
import { assets } from '../assets/assets';
import AddPrescription from './AddPrescription';


const PreviousAppointment = () => {
    const [appointments, setAppointments] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); 
    const [userData, setUserData] = useState(null);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    useEffect(() => {
        const fetchProfileAndAppointments = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) throw new Error('No token found');

                const config = {
                    headers: {
                        'x-auth-token': token,
                    },
                };

                const profileRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
                setUserData(profileRes.data);
                const doctorId = profileRes.data.doctorIdNo;

                const appointmentsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/appointments/${doctorId}`, config);

                const filteredAppointments = appointmentsRes.data.filter(
                    (appointment) => appointment.completionStatus === true
                );

                setAppointments(filteredAppointments);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load appointments.');
                setLoading(false);
            }
        };

        fetchProfileAndAppointments();
    }, []);

    if (loading) {
        return <p>Loading appointments...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    const handlePrescriptionSaved = (meetingId, prescription) => {
        setAppointments((prev) =>
            prev.map((appointment) =>
                appointment.meetingId === meetingId ? { ...appointment, prescription } : appointment
            )
        );
        setSelectedAppointment(null);
    };

    return (
        <div className='mt-6 grid gap-6'>
            {appointments.map((appointment) => (
                <div
                    key={appointment.id}
                    className='grid grid-cols-1 sm:grid-cols-[1fr_2fr_1fr] gap-4 bg-white p-6 rounded-lg shadow-md'
                >
                    {/* Patient Image */}
                    <div className='flex justify-center items-center'>
                        <img
                            src={assets.profile_pic} 
                            alt='Patient'
                            className='w-48 h-32 object-cover rounded-lg bg-indigo-50'
                        />
                    </div>

                    {/* Appointment Details */}
                    <div className='text-sm text-gray-600'>
                        <p className='text-lg font-semibold text-gray-800'>{appointment.fullName}</p>
                        <div className='flex items-center text-gray-600 mb-2'>
                            <FaCalendarAlt className='mr-2' />
                            <p>Date: {appointment.appointmentDate}</p>
                        </div>
                        <div className='flex items-center text-gray-600 mb-4'>
                            <FaClock className='mr-2' />
                            <p>Time: {appointment.appointmentTime}</p>
                        </div>
                    <div className='flex items-center space-x-2'>
                        <FaCheckCircle className='text-green-500 text-lg' />
                        <p className='text-green-500 font-semibold'>Completed</p>
                    </div>
                    </div>

                    <div className='flex flex-col justify-center'>
                        <button
                            onClick={() => setSelectedAppointment({
                                ...appointment,
                                doctorName: userData?.fullName,
                                doctorSpecialty: userData?.specialization,
                            })}
                            className='bg-primary hover:bg-primary-light text-white px-3 py-2 rounded-md text-sm transition duration-300'
                        >
                            {appointment.prescription ? 'Edit Prescription' : 'Add Prescription'}
                        </button>
                    </div>
                </div>
            ))}
            {selectedAppointment && (
                <AddPrescription
                    data={selectedAppointment}
                    closeModal={() => setSelectedAppointment(null)}
                    onSaved={(prescription) => handlePrescriptionSaved(selectedAppointment.meetingId, prescription)}
                />
            )}
        </div>
    );
};

export default PreviousAppointment;
