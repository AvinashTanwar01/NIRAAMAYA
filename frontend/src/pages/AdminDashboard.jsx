import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { assets } from '../assets/assets';
import { 
  FiUsers, FiUserCheck, FiCalendar, FiBriefcase, FiSearch, 
  FiCheck, FiX, FiTrash2, FiFileText, FiGrid, FiActivity 
} from 'react-icons/fi';
import PrescriptionModal from '../components/PrescriptionModal';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, all-doctors, pending-doctors, all-appointments, completed-appointments
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // All, Pending, Approved, Completed
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const config = { headers: { 'x-auth-token': token } };

      // 1. Fetch doctors list
      const doctorsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/admin/doctors`, config);
      setDoctors(doctorsRes.data || []);

      // 2. Fetch all appointments
      const appointmentsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/appointments/all`, config);
      setAppointments(appointmentsRes.data || []);
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      toast.error('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApproveDoctor = async (doctorIdNo) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/doctors/${doctorIdNo}/approve`,
        { isApproved: true },
        config
      );

      toast.success('Doctor approved successfully!');
      setDoctors((prev) =>
        prev.map((doc) => (doc.doctorIdNo === doctorIdNo ? { ...doc, isApproved: true } : doc))
      );
    } catch (err) {
      console.error('Error approving doctor:', err);
      toast.error('Failed to approve doctor.');
    }
  };

  const handleDeleteDoctor = async (doctorIdNo) => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };

      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/auth/doctors/${doctorIdNo}`, config);

      toast.success('Doctor record deleted successfully.');
      setDoctors((prev) => prev.filter((doc) => doc.doctorIdNo !== doctorIdNo));
      setDeleteTargetId(null);
    } catch (err) {
      console.error('Error deleting doctor:', err);
      toast.error('Failed to delete doctor.');
    }
  };

  const getInitials = (name) => {
    if (!name) return 'DR';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  // Stats
  const totalDoctorsCount = doctors.filter(doc => doc.isApproved).length;
  const pendingApprovalsCount = doctors.filter(doc => !doc.isApproved).length;
  const totalAppointmentsCount = appointments.length;
  const completedAppointmentsCount = appointments.filter(a => a.completionStatus).length;

  const pendingDoctors = doctors.filter((doc) => !doc.isApproved);
  const approvedDoctors = doctors.filter((doc) => doc.isApproved);

  // Sorting helper (Newest appointments first)
  const sortedAppointments = [...appointments].sort(
    (a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate)
  );

  const recentActivity = sortedAppointments.slice(0, 5);

  // Filtered lists
  const filteredDoctors = approvedDoctors.filter((doc) => {
    const q = searchQuery.toLowerCase();
    return doc.fullName?.toLowerCase().includes(q) || doc.specialization?.toLowerCase().includes(q);
  });

  const filteredAppointments = sortedAppointments.filter((a) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = a.fullName?.toLowerCase().includes(q) || a.doctorId?.toLowerCase().includes(q);
    
    let matchesStatus = true;
    if (statusFilter === 'Pending') matchesStatus = a.approval === null && !a.completionStatus;
    if (statusFilter === 'Approved') matchesStatus = a.approval === true && !a.completionStatus;
    if (statusFilter === 'Completed') matchesStatus = a.completionStatus;

    return matchesQuery && matchesStatus;
  });

  const completedOnlyList = sortedAppointments.filter((a) => {
    const q = searchQuery.toLowerCase();
    return a.completionStatus && (a.fullName?.toLowerCase().includes(q) || a.doctorId?.toLowerCase().includes(q));
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-500">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page-bg flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-64 bg-white border-r border-gray-100 p-6 flex flex-col shrink-0">
        <h2 className="text-xl font-extrabold text-gray-800 tracking-tight mb-8">Admin Console</h2>
        <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-1.5 pb-3 lg:pb-0 scrollbar-hidden">
          {[
            { id: 'overview', label: 'Overview', icon: <FiGrid size={18} /> },
            { id: 'all-doctors', label: 'All Doctors', icon: <FiUsers size={18} /> },
            { id: 'pending-doctors', label: 'Pending Approvals', icon: <FiUserCheck size={18} /> },
            { id: 'all-appointments', label: 'All Appointments', icon: <FiCalendar size={18} /> },
            { id: 'completed-appointments', label: 'Completed Visits', icon: <FiBriefcase size={18} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchQuery('');
              }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition whitespace-nowrap cursor-pointer lg:w-full ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-500 hover:bg-primary-bg hover:text-primary'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.id === 'pending-doctors' && pendingDoctors.length > 0 && (
                <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'pending-doctors' ? 'bg-white text-primary' : 'bg-red-500 text-white animate-pulse'}`}>
                  {pendingDoctors.length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Panel Content */}
      <div className="flex-grow p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Dashboard Dynamic Stats - Rendered on Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Console Overview</h1>
                <p className="text-sm text-gray-500 mt-1">Live metrics across Niramaya healthcare platform.</p>
              </div>

              {/* Stats row Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                  <div className="w-11 h-11 bg-primary-bg rounded-xl flex items-center justify-center text-primary">
                    <FiUsers size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Doctors</p>
                    <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{totalDoctorsCount}</h3>
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                  <div className="w-11 h-11 bg-amber-50 border border-amber-100 rounded-xl flex items-center justify-center text-amber-500">
                    <FiUserCheck size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pending approvals</p>
                    <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{pendingApprovalsCount}</h3>
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                  <div className="w-11 h-11 bg-green-50 border border-green-100 rounded-xl flex items-center justify-center text-green-500">
                    <FiCalendar size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Appointments</p>
                    <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{totalAppointmentsCount}</h3>
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                  <div className="w-11 h-11 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-accent">
                    <FiBriefcase size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Completed Visits</p>
                    <h3 className="text-2xl font-extrabold text-gray-800 mt-1">{completedAppointmentsCount}</h3>
                  </div>
                </div>
              </div>

              {/* Recent Activity List */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-gray-800 text-lg mb-4">Recent Bookings Ticker</h3>
                <div className="divide-y divide-gray-100">
                  {recentActivity.length === 0 ? (
                    <p className="text-gray-500 text-center py-6 text-sm">No recent booking logs.</p>
                  ) : (
                    recentActivity.map((item, index) => (
                      <div key={item.meetingId || index} className="py-4 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-bg flex items-center justify-center font-bold text-primary text-xs">
                            {item.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{item.fullName}</p>
                            <p className="text-xs text-gray-400">Date: {item.appointmentDate} | Time: {item.appointmentTime}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary-bg text-primary uppercase">
                            {item.appointmentType}
                          </span>
                          {item.completionStatus ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase">Completed</span>
                          ) : item.approval === true ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">Approved</span>
                          ) : item.approval === false ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 uppercase">Rejected</span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 uppercase">Pending</span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* All Doctors Tab */}
          {activeTab === 'all-doctors' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Approved Specialists</h1>
                  <p className="text-sm text-gray-500 mt-1">Search, review and delete doctor accounts.</p>
                </div>
                <div className="relative w-full md:w-64">
                  <input
                    type="text"
                    placeholder="Search doctor..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs shadow-sm"
                  />
                  <FiSearch className="absolute left-3 top-3 text-gray-400" size={14} />
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-gray-100">
                        <th className="py-4 px-6">Avatar</th>
                        <th className="py-4 px-6">Doctor details</th>
                        <th className="py-4 px-6">Specialty</th>
                        <th className="py-4 px-6">Exp</th>
                        <th className="py-4 px-6">Doctor ID</th>
                        <th className="py-4 px-6 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {filteredDoctors.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-gray-500 text-sm">No approved doctors matching criteria.</td>
                        </tr>
                      ) : (
                        filteredDoctors.map((doc) => (
                          <tr key={doc.doctorIdNo} className="hover:bg-gray-50/50 transition">
                            <td className="py-4 px-6">
                              {doc.profileImage ? (
                                <img
                                  className="w-9 h-9 rounded-full object-cover border border-gray-100"
                                  src={doc.profileImage}
                                  alt={doc.fullName}
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-primary-bg text-primary flex items-center justify-center font-bold text-xs">
                                  {getInitials(doc.fullName)}
                                </div>
                              )}
                            </td>
                            <td className="py-4 px-6 font-bold text-gray-800">{doc.fullName}</td>
                            <td className="py-4 px-6">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary-bg text-primary uppercase">
                                {doc.specialization}
                              </span>
                            </td>
                            <td className="py-4 px-6 font-medium">{doc.experience} years</td>
                            <td className="py-4 px-6 font-semibold text-xs text-gray-500">{doc.doctorIdNo}</td>
                            <td className="py-4 px-6 text-center">
                              <button
                                onClick={() => setDeleteTargetId(doc.doctorIdNo)}
                                className="text-red-500 hover:text-red-700 p-2 rounded-xl hover:bg-red-50 transition cursor-pointer"
                              >
                                <FiTrash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Pending Doctors Tab */}
          {activeTab === 'pending-doctors' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Review Doctor requests</h1>
                <p className="text-sm text-gray-500 mt-1">Approve pending credentials to grant platform access.</p>
              </div>

              {pendingDoctors.length === 0 ? (
                <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-gray-300 text-gray-500">
                  🎉 All doctor signups have been fully reviewed!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingDoctors.map((doc) => (
                    <div key={doc.doctorIdNo} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          {doc.profileImage ? (
                            <img
                              className="w-12 h-12 rounded-full object-cover border border-primary-bg"
                              src={doc.profileImage}
                              alt={doc.fullName}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-primary-bg text-primary flex items-center justify-center font-bold text-sm">
                              {getInitials(doc.fullName)}
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold text-gray-800 text-lg leading-tight">{doc.fullName}</h4>
                            <span className="text-[10px] font-bold text-primary bg-primary-bg px-2.5 py-0.5 rounded-full uppercase mt-1 inline-block">
                              {doc.specialization}
                            </span>
                          </div>
                        </div>

                        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-500 space-y-2 mb-6">
                          <p><span className="font-semibold text-gray-700">Exp:</span> {doc.experience} years</p>
                          <p><span className="font-semibold text-gray-700">ID:</span> {doc.doctorIdNo}</p>
                          <p><span className="font-semibold text-gray-700">Email:</span> {doc.email}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveDoctor(doc.doctorIdNo)}
                          className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
                        >
                          <FiCheck /> Approve
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doc.doctorIdNo)}
                          className="flex-1 border border-red-200 text-red-600 hover:bg-red-50 font-bold py-2 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
                        >
                          <FiX /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Appointments Tab */}
          {activeTab === 'all-appointments' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Active & Historical Appointments</h1>
                  <p className="text-sm text-gray-500 mt-1">Review scheduled visits, sorted by date.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Status filter toggles */}
                  {['All', 'Pending', 'Approved', 'Completed'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        statusFilter === filter
                          ? 'bg-primary border-primary text-white shadow-sm'
                          : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                  <div className="relative w-full md:w-48 ml-0 md:ml-2">
                    <input
                      type="text"
                      placeholder="Search patient..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs shadow-sm"
                    />
                    <FiSearch className="absolute left-3 top-3 text-gray-400" size={12} />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-gray-100">
                        <th className="py-4 px-6">Patient Name</th>
                        <th className="py-4 px-6">Doctor ID</th>
                        <th className="py-4 px-6">Schedule Date</th>
                        <th className="py-4 px-6">Time Slot</th>
                        <th className="py-4 px-6">Consult Mode</th>
                        <th className="py-4 px-6 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {filteredAppointments.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-gray-500 text-sm">No appointments matching selectors.</td>
                        </tr>
                      ) : (
                        filteredAppointments.map((a, idx) => (
                          <tr key={a.meetingId || idx} className="hover:bg-gray-50/50 transition">
                            <td className="py-4 px-6 font-bold text-gray-800">{a.fullName}</td>
                            <td className="py-4 px-6 font-semibold text-xs text-gray-500">{a.doctorId}</td>
                            <td className="py-4 px-6 font-medium">{a.appointmentDate}</td>
                            <td className="py-4 px-6 font-medium">{a.appointmentTime}</td>
                            <td className="py-4 px-6">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-gray-50 border border-gray-100 text-gray-600 uppercase">
                                {a.appointmentType}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              {a.completionStatus ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide">Completed</span>
                              ) : a.approval === true ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">Approved</span>
                              ) : a.approval === false ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 uppercase tracking-wide">Rejected</span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 uppercase tracking-wide">Pending</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Completed Appointments Tab */}
          {activeTab === 'completed-appointments' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">Completed Consultations Log</h1>
                  <p className="text-sm text-gray-500 mt-1">Review finalized clinic bookings and prescriptions.</p>
                </div>
                <div className="relative w-full md:w-64">
                  <input
                    type="text"
                    placeholder="Search patient..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs shadow-sm"
                  />
                  <FiSearch className="absolute left-3 top-3 text-gray-400" size={12} />
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-gray-100">
                        <th className="py-4 px-6">Patient Name</th>
                        <th className="py-4 px-6">Doctor ID</th>
                        <th className="py-4 px-6">Consultation Date</th>
                        <th className="py-4 px-6">Consult Mode</th>
                        <th className="py-4 px-6 text-center">Prescription</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {completedOnlyList.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="py-8 text-center text-gray-500 text-sm">No completed visits matching filters.</td>
                        </tr>
                      ) : (
                        completedOnlyList.map((a, idx) => (
                          <tr key={a.meetingId || idx} className="hover:bg-gray-50/50 transition">
                            <td className="py-4 px-6 font-bold text-gray-800">{a.fullName}</td>
                            <td className="py-4 px-6 font-semibold text-xs text-gray-500">{a.doctorId}</td>
                            <td className="py-4 px-6 font-medium">{a.appointmentDate}</td>
                            <td className="py-4 px-6">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-gray-50 border border-gray-100 text-gray-600 uppercase">
                                {a.appointmentType}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-center">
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
                                        name: a.doctorId,
                                        specialty: '',
                                      },
                                    });
                                    setIsPrescriptionModalOpen(true);
                                  }}
                                  className="mx-auto border border-primary text-primary hover:bg-primary-bg py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer w-fit"
                                >
                                  <FiFileText /> View
                                </button>
                              ) : (
                                <span className="text-gray-400 text-xs italic">Not written</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 bg-[#1A1A2E]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm border border-gray-100 shadow-xl animate-fadeIn">
            <h3 className="font-bold text-gray-800 text-lg mb-2">Delete Doctor Account?</h3>
            <p className="text-xs text-gray-500 mb-6">Are you sure you want to permanently delete this doctor's account from the Niramaya platform? This action cannot be undone.</p>
            <div className="flex gap-2">
              <button
                onClick={() => handleDeleteDoctor(deleteTargetId)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Delete Account
              </button>
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Modal */}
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

export default AdminDashboard;
