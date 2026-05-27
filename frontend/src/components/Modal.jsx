import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const Modal = ({ isOpen, onClose, onConfirm, docId }) => {
  const [step, setStep] = useState(1);
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState('');
  const [userData, setUserData] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [appointmentType, setAppointmentType] = useState('');
  const navigate = useNavigate();

  // Fetch user data when the modal is open
  useEffect(() => {
    if (isOpen) {
      const fetchUserProfile = async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) throw new Error('No token found');

          const config = {
            headers: {
              'x-auth-token': token,
            },
          };

          const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
          setUserData(res.data); 
        } catch (err) {
          console.error('Error fetching profile:', err);
        }
      };

      fetchUserProfile();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !docId) return;
    const fetchBookedSlots = async () => {
      try {
        const formattedDate = date.toISOString().split('T')[0];
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/auth/booked-slots/${docId}?date=${formattedDate}`
        );
        setBookedSlots(res.data.bookedSlots || []);
      } catch (err) {
        console.error('Error fetching booked slots:', err);
      }
    };
    fetchBookedSlots();
  }, [isOpen, date, docId]);

  useEffect(() => {
    if (time && bookedSlots.includes(time)) {
      setTime('');
    }
  }, [bookedSlots, time]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (!time) { toast.error('Please select a time slot'); return; }
    if (bookedSlots.includes(time)) { toast.error('This time slot is already booked'); return; }
    if (!appointmentType) { toast.error('Please select appointment type'); return; }

    const formattedDate = date.toISOString().split('T')[0];
    const rawDOB = userData.dateOfBirth;
    const formattedDOB = rawDOB ? new Date(rawDOB).toISOString().split('T')[0] : '';

    const appointmentData = {
        doctorId: docId,
        fullName: userData.fullName,
        patientId: userData.uniqueId,
        dateOfBirth: formattedDOB,
        gender: userData.gender,
        phoneNo: userData.phoneNo,
        appointmentTime: time,
        appointmentDate: formattedDate,
        patientSummary: '',
        completionStatus: false,
        appointmentType,
        meetingId: Math.random().toString(36).substr(2, 10)
    };
  
    try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/appointments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': localStorage.getItem('token'),
            },
            body: JSON.stringify(appointmentData),
        });

        if (!response.ok) {
            throw new Error('Failed to save appointment');
        }

        toast.success('Appointment successful');
        onConfirm();
        navigate('/my-appointments'); // Direct to appointments page directly
    } catch (error) {
        console.error('Error saving appointment:', error);
        toast.error('Failed to book appointment.');
    }
  };

  // Group slots
  const morningSlots = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM'
  ];
  const afternoonSlots = [
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM'
  ];

  return (
    <div className="fixed inset-0 bg-[#1A1A2E]/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl p-4 sm:p-6 w-full max-w-xl max-h-[calc(100vh-1.5rem)] overflow-y-auto relative border border-gray-100 animate-fadeIn">
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition p-1 rounded-full hover:bg-gray-50"
        >
          &times;
        </button>

        {/* Step Wizard Header */}
        <div className="flex justify-between items-center gap-1 mb-6 sm:mb-8 border-b border-gray-100 pb-4 pr-6 overflow-x-auto">
          {['Date', 'Time', 'Type', 'Confirm'].map((label, idx) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                step === idx + 1 
                  ? 'bg-primary text-white' 
                  : step > idx + 1 
                  ? 'bg-primary-bg text-primary' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {idx + 1}
              </span>
              <span className={`text-[10px] sm:text-xs font-bold transition-all duration-300 ${
                step === idx + 1 ? 'text-primary' : 'text-gray-400'
              }`}>
                {label}
              </span>
              {idx < 3 && <span className="text-gray-300 text-xs ml-1">→</span>}
            </div>
          ))}
        </div>

        {/* Wizard Panel Panels */}
        <div className="min-h-[280px]">
          
          {/* Step 1: Select Date */}
          {step === 1 && (
            <div className="flex flex-col items-center">
              <h3 className="text-lg font-bold text-gray-800 mb-4 self-start">Select Date</h3>
              <Calendar 
                onChange={setDate} 
                value={date} 
                minDate={new Date()}
                className="react-calendar border-0 shadow-sm rounded-2xl w-full p-2" 
              />
              
              {/* Calendar Overrides */}
              <style>
                {`
                  .react-calendar {
                    border: none !important;
                    font-family: inherit;
                  }
                  .react-calendar__tile--active {
                    background: #0F6E56 !important;
                    color: white !important;
                    border-radius: 0.5rem;
                  }
                  .react-calendar__tile--now {
                    background: #E8F5F0 !important;
                    color: #0F6E56 !important;
                    border-radius: 0.5rem;
                  }
                  .react-calendar__tile:hover {
                    background: #F9FAFB !important;
                    border-radius: 0.5rem;
                  }
                  .react-calendar__navigation button:hover {
                    background: #F9FAFB !important;
                    border-radius: 0.5rem;
                  }
                `}
              </style>
              <button 
                onClick={() => setStep(2)}
                className="mt-6 w-full py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-light transition cursor-pointer"
              >
                Next: Select Time
              </button>
            </div>
          )}

          {/* Step 2: Select Time */}
          {step === 2 && (
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">Select Time</h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {/* Morning Slots */}
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Morning (9:00 AM - 12:00 PM)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {morningSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          onClick={() => !isBooked && setTime(slot)}
                          disabled={isBooked}
                          className={`border rounded-md py-2 px-2 text-xs ${
                            isBooked
                              ? 'bg-red-100 text-red-400 cursor-not-allowed line-through border-red-200'
                              : time === slot
                              ? 'bg-teal-600 text-white border-teal-600'
                              : 'bg-white text-gray-800 hover:bg-gray-100 border-gray-200'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Afternoon Slots */}
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Afternoon (12:00 PM - 5:00 PM)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {afternoonSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          onClick={() => !isBooked && setTime(slot)}
                          disabled={isBooked}
                          className={`border rounded-md py-2 px-2 text-xs ${
                            isBooked
                              ? 'bg-red-100 text-red-400 cursor-not-allowed line-through border-red-200'
                              : time === slot
                              ? 'bg-teal-600 text-white border-teal-600'
                              : 'bg-white text-gray-800 hover:bg-gray-100 border-gray-200'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  Back
                </button>
                <button 
                  onClick={() => setStep(3)}
                  disabled={!time}
                  className={`flex-1 py-3 text-sm font-semibold rounded-xl transition cursor-pointer ${
                    time 
                      ? 'bg-primary text-white hover:bg-primary-light shadow-sm' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Next: Select Type
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Select Type */}
          {step === 3 && (
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">Appointment Type</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Clinic Card */}
                <div
                  onClick={() => setAppointmentType('In-Person')}
                  className={`p-5 border rounded-2xl cursor-pointer transition-all duration-300 flex flex-col items-center text-center ${
                    appointmentType === 'In-Person'
                      ? 'border-primary bg-primary-bg shadow-sm scale-102'
                      : 'border-gray-200 bg-white hover:border-primary hover:bg-primary-bg/30'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h4 className="font-bold text-sm text-gray-800">Book In-Person</h4>
                  <p className="text-[11px] text-gray-500 mt-1">Visit the doctor at their designated clinic address.</p>
                </div>

                {/* Video Consultation Card */}
                <div
                  onClick={() => setAppointmentType('Video Call')}
                  className={`p-5 border rounded-2xl cursor-pointer transition-all duration-300 flex flex-col items-center text-center ${
                    appointmentType === 'Video Call'
                      ? 'border-primary bg-primary-bg shadow-sm scale-102'
                      : 'border-gray-200 bg-white hover:border-primary hover:bg-primary-bg/30'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h4 className="font-bold text-sm text-gray-800">Book Video Call</h4>
                  <p className="text-[11px] text-gray-500 mt-1">Connect virtually online from the comfort of home.</p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  Back
                </button>
                <button 
                  onClick={() => setStep(4)}
                  disabled={!appointmentType}
                  className={`flex-1 py-3 text-sm font-semibold rounded-xl transition cursor-pointer ${
                    appointmentType 
                      ? 'bg-primary text-white hover:bg-primary-light shadow-sm' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Next: Summary
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === 4 && (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="w-14 h-14 rounded-full bg-primary-bg flex items-center justify-center text-primary text-2xl font-bold mb-4">
                📝
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Your Details</h3>
              <p className="text-xs text-gray-500 mb-6 text-center max-w-xs">Please review your selections before scheduling the appointment.</p>
              
              <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 text-sm space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Date</span>
                  <span className="font-semibold text-gray-800">{date.toDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time Slot</span>
                  <span className="font-semibold text-gray-800">{time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Type</span>
                  <span className="font-semibold text-gray-800">
                    {appointmentType === 'Video Call' ? 'Video Consultation' : 'In-Person Clinic Visit'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full mt-6">
                <button 
                  onClick={handleConfirm}
                  className="w-full py-3 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-light transition-all shadow-sm hover:scale-[1.02] active:scale-95 cursor-pointer"
                >
                  Confirm Appointment
                </button>
                <button 
                  onClick={() => setStep(3)}
                  className="w-full py-2.5 border border-gray-200 text-gray-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  Back
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
      <ToastContainer />
    </div> 
  );
};

export default Modal;
