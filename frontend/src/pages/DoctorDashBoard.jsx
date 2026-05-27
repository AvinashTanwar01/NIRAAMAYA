import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { assets } from '../assets/assets';
import { FiCalendar, FiClock, FiFileText, FiCheck, FiX, FiActivity, FiBriefcase } from 'react-icons/fi';
import AddPrescription from '../components/AddPrescription';
import PrescriptionModal from '../components/PrescriptionModal';

const MEDI_CALL_URL = 'https://avinashtanwar01.github.io/Medi-call/lobby.html';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'completed'
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  const fetchDoctorData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const config = { headers: { 'x-auth-token': token } };
      
      // Get profile to retrieve doctor ID
      const profileRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
      setUserData(profileRes.data);

      const appointmentsRes = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/appointments/doctor/${profileRes.data.doctorIdNo}`,
        config
      );
      setAppointments(appointmentsRes.data || []);
    } catch (err) {
      console.error('Error fetching doctor dashboard data:', err);
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const handleApprove = async (meetingId) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/appointments/${meetingId}/approve`,
        { approval: true },
        config
      );
      
      toast.success('Appointment approved successfully!');
      
      // Update local state to update counts in real time
      setAppointments((prev) =>
        prev.map((a) => (a.meetingId === meetingId ? { ...a, approval: true } : a))
      );
    } catch (err) {
      console.error('Error approving appointment:', err);
      toast.error('Failed to approve appointment.');
    }
  };

  const handleReject = async (meetingId) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/appointments/${meetingId}/approve`,
        { approval: false },
        config
      );
      
      toast.success('Appointment rejected.');
      
      // Update local state
      setAppointments((prev) =>
        prev.map((a) => (a.meetingId === meetingId ? { ...a, approval: false } : a))
      );
    } catch (err) {
      console.error('Error rejecting appointment:', err);
      toast.error('Failed to reject appointment.');
    }
  };

  const handleComplete = async (appointment) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/appointments/${appointment.meetingId}/complete`,
        { completionStatus: true },
        config
      );
      
      toast.success('Appointment marked as completed!');
      
      // Update local state
      setAppointments((prev) =>
        prev.map((a) => (a.meetingId === appointment.meetingId ? { ...a, completionStatus: true } : a))
      );
      
      // Open add prescription automatically
      setSelectedAppointment({
        ...appointment,
        completionStatus: true,
        doctorName: userData?.fullName,
        doctorSpecialty: userData?.specialization,
      });
    } catch (err) {
      console.error('Error completing appointment:', err);
      toast.error('Failed to complete appointment.');
    }
  };

  const handlePrescriptionSaved = (meetingId, prescription) => {
    setAppointments((prev) =>
      prev.map((a) => (a.meetingId === meetingId ? { ...a, prescription } : a))
    );
    setSelectedAppointment(null);
  };

  // Client side counts
  const totalCount = appointments.length;
  const pendingCount = appointments.filter((a) => a.approval === null && !a.completionStatus).length;
  const approvedCount = appointments.filter((a) => a.approval === true && !a.completionStatus).length;
  const completedCount = appointments.filter((a) => a.completionStatus).length;

  const activeList = appointments.filter((a) => !a.completionStatus && a.approval !== false);
  const completedList = appointments.filter((a) => a.completionStatus);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-500">Loading Doctor Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-page-bg">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Profile Welcome Banner */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary-bg flex items-center justify-center text-primary font-bold text-xl">
              👨‍⚕️
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Welcome, Dr. {userData?.fullName}</h1>
              <p className="text-sm text-gray-500 font-medium">Department: {userData?.specialization} | ID: {userData?.doctorIdNo}</p>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary-bg text-primary">
            Live Dashboard
          </span>
        </div>

        {/* Dynamic Stats bar - 4 Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-primary-bg rounded-xl flex items-center justify-center text-primary">
              <FiCalendar size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total booked</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{totalCount}</h3>
            </div>
          </div>

          {/* Card 2: Pending */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center text-amber-500">
              <FiActivity size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Action</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{pendingCount}</h3>
            </div>
          </div>

          {/* Card 3: Approved */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-green-50 border border-green-100 rounded-xl flex items-center justify-center text-green-500">
              <FiCheck size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Approved Visits</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{approvedCount}</h3>
            </div>
          </div>

          {/* Card 4: Completed */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-accent">
              <FiBriefcase size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Completed</p>
              <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{completedCount}</h3>
            </div>
          </div>
        </div>

        {/* Tab Toggle buttons */}
        <div className="flex border-b border-gray-200 gap-6">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
              activeTab === 'active' 
                ? 'text-primary border-primary font-bold' 
                : 'text-gray-400 border-transparent hover:text-gray-600'
            }`}
          >
            Active Appointments ({activeList.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
              activeTab === 'completed' 
                ? 'text-primary border-primary font-bold' 
                : 'text-gray-400 border-transparent hover:text-gray-600'
            }`}
          >
            Completed Appointments ({completedList.length})
          </button>
        </div>

        {/* Dynamic appointments cards view */}
        <div>
          {activeTab === 'active' ? (
            activeList.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-gray-300 text-gray-500">
                No active appointments scheduled.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeList.map((a) => (
                  <div key={a.meetingId} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-bg flex items-center justify-center text-primary font-bold text-sm">
                            {a.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800">{a.fullName}</h4>
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{a.gender || 'Unknown'}</p>
                          </div>
                        </div>
                        {a.approval === null ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 uppercase tracking-wide">Pending Action</span>
                        ) : a.approval === true ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">Approved</span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 uppercase tracking-wide">Rejected</span>
                        )}
                      </div>

                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-2 text-xs text-gray-500 mb-6">
                        <div className="flex items-center gap-2">
                          <FiCalendar className="text-gray-400" />
                          <span>Date: {a.appointmentDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiClock className="text-gray-400" />
                          <span>Time: {a.appointmentTime}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Type:</span>
                          <span className="font-bold text-primary">{a.appointmentType?.toUpperCase()}</span>
                        </div>
                        
                        {/* Lobby Room Link (Only if video consultation and approved) */}
                        {a.approval === true && a.appointmentType?.toLowerCase().replace(/\s/g, '') === 'videocall' && (
                          <div className="flex items-center justify-between border-t border-gray-200/50 pt-2 mt-2">
                            <span className="font-bold text-primary">Room: {a.meetingId}</span>
                            <a
                              href={MEDI_CALL_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3.5 rounded-lg text-[10px] uppercase tracking-wider transition"
                            >
                              Join Call
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Inline Actions */}
                    <div className="flex gap-2 border-t border-gray-50 pt-4 flex-wrap">
                      {a.approval === null && (
                        <>
                          <button
                            onClick={() => handleApprove(a.meetingId)}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <FiCheck /> Approve
                          </button>
                          <button
                            onClick={() => handleReject(a.meetingId)}
                            className="flex-1 border border-red-200 text-red-600 hover:bg-red-50 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <FiX /> Reject
                          </button>
                        </>
                      )}
                      {a.approval === true && (
                        <button
                          onClick={() => handleComplete(a)}
                          className="flex-1 bg-accent hover:bg-blue-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <FiCheck /> Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            completedList.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-gray-300 text-gray-500">
                No completed appointments yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {completedList.map((a) => (
                  <div key={a.meetingId} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-bg flex items-center justify-center text-primary font-bold text-sm">
                            {a.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800">{a.fullName}</h4>
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{a.gender || 'Unknown'}</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide">Completed</span>
                      </div>

                      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-2 text-xs text-gray-500 mb-6">
                        <div className="flex items-center gap-2">
                          <FiCalendar className="text-gray-400" />
                          <span>Completed on: {a.appointmentDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FiClock className="text-gray-400" />
                          <span>Time Slot: {a.appointmentTime}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-50 pt-4 flex gap-2">
                      {a.prescription ? (
                        <button
                          onClick={() => {
                            setSelectedPrescription({
                              patientData: {
                                image: assets.profile_pic,
                                name: a.fullName,
                                DOB: a.dateOfBirth,
                                phone: a.phoneNo,
                                problems: a.prescription.problems || '',
                                medicines: a.prescription.medicines || [],
                              },
                              doctorData: {
                                name: userData?.fullName || a.doctorId,
                                specialty: userData?.specialization || '',
                              },
                            });
                            setIsPrescriptionModalOpen(true);
                          }}
                          className="w-full border border-primary text-primary hover:bg-primary-bg py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <FiFileText /> View Prescription
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedAppointment({
                            ...a,
                            doctorName: userData?.fullName,
                            doctorSpecialty: userData?.specialization,
                          })}
                          className="w-full bg-primary hover:bg-primary-light text-white py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <FiFileText /> Add Prescription
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

      </div>

      {/* Render Modals */}
      {selectedAppointment && (
        <AddPrescription
          data={selectedAppointment}
          closeModal={() => setSelectedAppointment(null)}
          onSaved={(prescription) => handlePrescriptionSaved(selectedAppointment.meetingId, prescription)}
        />
      )}

      {isPrescriptionModalOpen && selectedPrescription && (
        <PrescriptionModal
          data={selectedPrescription}
          closeModal={() => {
            setIsPrescriptionModalOpen(false);
            setSelectedPrescription(null);
          }}
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default DoctorDashboard;
