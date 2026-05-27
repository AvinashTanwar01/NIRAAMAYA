import { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaCheckCircle } from 'react-icons/fa';
import ViewMedicalHistory from '../components/ViewPatientHistory';
import { assets } from '../assets/assets';
import AddPrescription from '../components/AddPrescription';
import axios from 'axios';

const MEDI_CALL_URL = 'https://avinashtanwar01.github.io/Medi-call/lobby.html';

const ViewAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelledAppointments, setCancelledAppointments] = useState({});
  const [showMedicalHistory, setShowMedicalHistory] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileAndAppointments = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No token found');

        const config = { headers: { 'x-auth-token': token } };
        const profileRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
        setUserData(profileRes.data);

        const appointmentsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/appointments/${profileRes.data.doctorIdNo}`, config);
        setAppointments(appointmentsRes.data.filter((appointment) => appointment.completionStatus === false));
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndAppointments();
  }, []);

  const handleApprove = async (meetingId) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/appointments/${meetingId}/approve`, { approval: true }, config);
      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment.meetingId === meetingId ? { ...appointment, approval: true } : appointment
        )
      );
    } catch (err) {
      console.error('Error approving appointment:', err);
    }
  };

  const handleCancel = async (meetingId) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/appointments/${meetingId}/approve`, { approval: false }, config);
      setCancelledAppointments((prev) => ({ ...prev, [meetingId]: true }));
      setAppointments((prevAppointments) => prevAppointments.filter((appointment) => appointment.meetingId !== meetingId));
    } catch (err) {
      console.error('Error cancelling appointment:', err);
    }
  };

  const handleComplete = async (appointment) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/appointments/${appointment.meetingId}/complete`, { completionStatus: true }, config);
      setAppointments((prevAppointments) => prevAppointments.filter((a) => a.meetingId !== appointment.meetingId));
      setSelectedAppointment({
        ...appointment,
        completionStatus: true,
        doctorName: userData?.fullName,
        doctorSpecialty: userData?.specialization,
      });
    } catch (err) {
      console.error('Error completing appointment:', err);
    }
  };

  const handlePrescriptionSaved = (meetingId, prescription) => {
    setAppointments((prevAppointments) =>
      prevAppointments.map((appointment) =>
        appointment.meetingId === meetingId ? { ...appointment, prescription } : appointment
      )
    );
  };

  if (loading) return <p>Loading appointments...</p>;

  return (
    <div className='mt-6 grid gap-6'>
      {appointments.map((appointment) => (
        <div
          key={appointment.meetingId}
          className='grid grid-cols-1 sm:grid-cols-[1fr_2fr_1fr] gap-4 bg-white p-6 rounded-lg shadow-md'
        >
          <div className='flex justify-center items-center'>
            <img
              src={appointment.profileImage || assets.profile_pic}
              alt='Patient'
              className='w-48 h-32 object-cover rounded-lg bg-indigo-50'
            />
          </div>

          <div className='text-sm text-gray-600'>
            <div className="flex flex-col gap-2">
              <p className='text-lg font-semibold text-gray-800'>{appointment.fullName}</p>
              {appointment.approval && appointment.appointmentType && appointment.appointmentType.toLowerCase().replace(/\s/g, '') === 'videocall' && (
                <div className='flex flex-col sm:flex-row sm:items-center gap-2'>
                  <span className='font-bold text-green-700'>Room ID: {appointment.meetingId}</span>
                  <a
                    href={MEDI_CALL_URL}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='bg-green-600 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-green-700 transition text-center'
                  >
                    Join Call
                  </a>
                </div>
              )}
            </div>

            <div className='flex items-center text-gray-600 mb-2 mt-3'>
              <FaCalendarAlt className='mr-2' />
              <p>Date: {appointment.appointmentDate}</p>
            </div>
            <div className='flex items-center text-gray-600 mb-4'>
              <FaClock className='mr-2' />
              <p>Time: {appointment.appointmentTime}</p>
            </div>
            <div className='flex items-center gap-2 text-sm text-green-500'>
              <span className='w-2 h-2 bg-green-500 rounded-full'></span>
              <p>{appointment.appointmentType.toUpperCase()}</p>
            </div>

            {cancelledAppointments[appointment.meetingId] ? (
              <p className='text-red-500 font-semibold'>Cancelled</p>
            ) : appointment.approval && (
              <div className='flex items-center space-x-2 mt-2'>
                <FaCheckCircle className='text-green-500 text-lg' />
                <p className='text-green-500 font-semibold'>Approved</p>
              </div>
            )}
          </div>

          <div className='flex flex-col justify-center gap-2'>
            {appointment.approval ? (
              <>
                <button
                  onClick={() => handleComplete(appointment)}
                  className='bg-blue-500 text-white px-3 py-2 rounded-md text-sm hover:bg-blue-600 transition duration-300'
                >
                  Mark Complete
                </button>
              </>
            ) : (
              <button
                onClick={() => handleApprove(appointment.meetingId)}
                className='bg-green-500 text-white px-3 py-2 rounded-md text-sm hover:bg-green-600 transition duration-300'
              >
                Approve Appointment
              </button>
            )}

            <button
              onClick={() => handleCancel(appointment.meetingId)}
              className='bg-red-500 text-white px-3 py-2 rounded-md text-sm hover:bg-red-600 transition duration-300'
            >
              Cancel Appointment
            </button>

            <button
              onClick={() => setShowMedicalHistory(true)}
              className='bg-blue-500 text-white px-3 py-2 rounded-md text-sm hover:bg-blue-600 transition duration-300'
            >
              View Medical History
            </button>
          </div>
        </div>
      ))}

      {showMedicalHistory && (
        <ViewMedicalHistory data={{ appointmentsInLastYear: 15, majorDiseases: [] }} closeModal={() => setShowMedicalHistory(false)} />
      )}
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

export default ViewAppointments;
