
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ViewAdminPreviousAppointments = () => {
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No token found');

        const config = {
          headers: {
            'x-auth-token': token,
          },
        };


        // Fetch appointments for the patient with completionStatus = false
        const appointmentsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/adminprevious`, config);
        
        
        setAppointments(appointmentsRes.data);
        console.log(appointmentsRes.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching appointments:', err);
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);
  

  return (
    <div className='p-6 min-h-screen'>
      {/* Section Title */}
      <p className='pb-3 mt-12 font-semibold text-2xl text-indigo-700 border-b-2 border-indigo-300'>
        Previous Appointments
      </p>

      {/* Appointment Cards */}
      <div className='mt-6 grid gap-6'>
        {appointments.map((appointment, index) => (
          <div className='grid grid-cols-1 sm:grid-cols-[1fr_2fr_1fr] gap-4 bg-white p-6 rounded-lg shadow-md' key={index}>
            {/* Doctor Image */}
            {/* <div className='flex justify-center items-center'>
              <img className='w-32 h-32 rounded-full bg-indigo-50 object-cover' src={item.image} alt={item.doctorName} />
            </div> */}

            {/* Appointment Details */}
            <div className='text-sm text-gray-600'>
              <p className='text-lg font-semibold text-gray-800'>{appointment.doctorIdNo}</p>
              <p className='text-gray-500 mb-2'>{appointment.fullName}</p>

              {/* <div className='mt-2'>
                <p className='font-medium text-gray-700'>Address:</p>
                <p className='text-xs'>{item.address.line1}</p>
                <p className='text-xs'>{item.address.line2}</p>
              </div> */}

              <div className='mt-4'>
                <p className='font-medium text-gray-700'>Date & Time:</p>
                <p className='text-sm'>{appointment.appointmentDate} | {appointment.appointmentTime}</p>
                <p className='font-medium text-gray-700'>Type:</p>
                <p className='text-sm'>{appointment.appointmentType.toUpperCase()}</p>
              </div>
            </div>

            {/* Completed Tick */}
            <div className='flex items-center justify-center'>
              <svg className='w-6 h-6 text-green-500' fill='none' stroke='currentColor' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M5 13l4 4L19 7' />
              </svg>
              <span className='ml-2 text-green-500 font-semibold'>Completed</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViewAdminPreviousAppointments;
