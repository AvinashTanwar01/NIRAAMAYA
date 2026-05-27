import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { assets } from '../assets/assets';
import { 
  FiCalendar, FiClock, FiFileText, FiX, FiCheck, FiActivity, FiBriefcase 
} from 'react-icons/fi';
import PrescriptionModal from '../components/PrescriptionModal';

const MEDI_CALL_URL = 'https://avinashtanwar01.github.io/Medi-call/lobby.html';

const Myappointment = () => {
  const [appointments, setAppointments] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All'); // All | Pending | Approved | Rejected
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);

  const fetchPatientAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const config = { headers: { 'x-auth-token': token } };
      
      // 1. Get profile
      const profileRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
      setUserData(profileRes.data);

      // 2. Fetch both active and completed appointments to calculate accurate stats
      // We fetch active
      const activeRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/myappointments/${profileRes.data.uniqueId}`,
        config
      );
      
      // We fetch completed
      const completedRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/myprofile/${profileRes.data.uniqueId}`,
        config
      );

      const merged = [
        ...(activeRes.data || []),
        ...(completedRes.data || [])
      ];

      // Fetch doctor names
      const mergedWithDoctors = await Promise.all(
        merged.map(async (appointment) => {
          try {
            const docRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/doctors/${appointment.doctorId}`, config);
            return { ...appointment, doctor: docRes.data };
          } catch {
            return { ...appointment, doctor: null };
          }
        })
      );

      setAppointments(mergedWithDoctors);
    } catch (err) {
      console.error('Error fetching patient appointments:', err);
      toast.error('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientAppointments();
  }, []);

  const handleCancelAppointment = async (meetingId) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      // Set approval to false to cancel
      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/appointments/${meetingId}/approve`,
        { approval: false },
        config
      );

      toast.success('Appointment cancelled successfully!');
      
      // Update local state to reflect cancellation in real-time
      setAppointments((prev) =>
        prev.map((a) => (a.meetingId === meetingId ? { ...a, approval: false } : a))
      );
    } catch (err) {
      console.error('Error cancelling appointment:', err);
      toast.error('Failed to cancel appointment.');
    }
  };

  // Client-side stats calculation
  const totalCount = appointments.length;
  const approvedCount = appointments.filter((a) => a.approval === true && !a.completionStatus).length;
  const pendingCount = appointments.filter((a) => a.approval === null && !a.completionStatus).length;
  const completedCount = appointments.filter((a) => a.completionStatus).length;

  // Filter list
  const filteredList = appointments.filter((a) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Pending') return a.approval === null && !a.completionStatus;
    if (activeFilter === 'Approved') return a.approval === true && !a.completionStatus;
    if (activeFilter === 'Rejected') return a.approval === false && !a.completionStatus;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-500">Loading your appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-page-bg">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">My Appointments</h1>
          <p className="text-sm text-gray-500 mt-1">Review scheduled visits, clinical checks and medical history.</p>
        </div>

        {/* Dynamic Patient Stats bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-primary-bg rounded-xl flex items-center justify-center text-primary">
              <FiCalendar size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Booked</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{totalCount}</h3>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-green-50 border border-green-100 rounded-xl flex items-center justify-center text-green-500">
              <FiCheck size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Approved Visits</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{approvedCount}</h3>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center text-amber-500">
              <FiActivity size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pending approvals</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{pendingCount}</h3>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-accent">
              <FiBriefcase size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Completed</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{completedCount}</h3>
            </div>
          </div>
        </div>

        {/* Filter Selection tabs */}
        <div className="flex border-b border-gray-200 gap-6">
          {['All', 'Pending', 'Approved', 'Rejected'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
                activeFilter === filter 
                  ? 'text-primary border-primary font-bold' 
                  : 'text-gray-400 border-transparent hover:text-gray-600'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Cards Listing Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredList.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-500">
              No appointments found matching "{activeFilter}" filter.
            </div>
          ) : (
            filteredList.map((a) => (
              <div key={a.meetingId} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <h4 className="font-bold text-gray-800">
                      {a.doctor?.fullName || `Doctor ID: ${a.doctorId}`}
                    </h4>
                    {a.completionStatus ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide">Completed</span>
                    ) : a.approval === true ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">Approved</span>
                    ) : a.approval === false ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-red-100 text-red-700 uppercase tracking-wide">Cancelled</span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-700 uppercase tracking-wide">Pending</span>
                    )}
                  </div>
                  
                  <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-4">
                    {a.doctor?.specialization || 'Clinical Specialist'}
                  </p>

                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-500 space-y-2 mb-6">
                    <p className="flex items-center gap-1.5"><FiCalendar /> Date: {a.appointmentDate}</p>
                    <p className="flex items-center gap-1.5"><FiClock /> Time Slot: {a.appointmentTime}</p>
                    <p className="font-bold text-primary">Mode: {a.appointmentType?.toUpperCase()}</p>
                    
                    {/* Lobby Room Link (Only if video consultation and approved) */}
                    {a.approval === true && a.appointmentType?.toLowerCase().replace(/\s/g, '') === 'videocall' && (
                      <div className="flex items-center justify-between border-t border-gray-200/50 pt-2 mt-2">
                        <span className="font-bold text-[10px] text-primary">Room: {a.meetingId}</span>
                        <a
                          href={MEDI_CALL_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded-lg text-[10px] uppercase tracking-wider transition text-center"
                        >
                          Join Video
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Controls */}
                <div className="flex gap-2 border-t border-gray-50 pt-4 flex-wrap">
                  {a.completionStatus && a.prescription && (
                    <button
                      onClick={() => {
                        setSelectedPrescription({
                          patientData: {
                            image: userData?.profileImage || assets.profile_pic,
                            name: userData?.fullName || a.fullName,
                            DOB: userData?.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString() : '',
                            phone: userData?.phoneNo || a.phoneNo,
                            problems: a.prescription.problems || '',
                            medicines: a.prescription.medicines || [],
                          },
                          doctorData: {
                            name: a.doctor?.fullName || a.doctorId,
                            specialty: a.doctor?.specialization || '',
                          },
                        });
                        setIsPrescriptionOpen(true);
                      }}
                      className="w-full border border-primary text-primary hover:bg-primary-bg py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FiFileText /> View Prescription
                    </button>
                  )}

                  {!a.completionStatus && a.approval === null && (
                    <button
                      onClick={() => handleCancelAppointment(a.meetingId)}
                      className="w-full border border-red-200 text-red-600 hover:bg-red-50 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FiX /> Cancel Appointment
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>

      {/* Prescription Modal */}
      {isPrescriptionOpen && selectedPrescription && (
        <PrescriptionModal 
          data={selectedPrescription} 
          closeModal={() => {
            setIsPrescriptionOpen(false);
            setSelectedPrescription(null);
          }} 
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default Myappointment;
