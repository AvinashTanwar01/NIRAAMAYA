import { useState, useEffect } from 'react';
import axios from 'axios';
import { assets } from '../assets/assets';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  FiMail, FiPhone, FiMapPin, FiCalendar, FiUser, FiInfo, 
  FiCheck, FiEdit2, FiX, FiBriefcase, FiPrinter, FiShield, FiFileText
} from 'react-icons/fi';
import HealthCard from '../components/HealthCard';
import PrescriptionModal from '../components/PrescriptionModal';
import QRCode from 'react-qr-code';
import { formatUniqueId } from '../utils/formatUniqueId';

const MEDI_CALL_URL = import.meta.env.VITE_MEDI_CALL_URL;

const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  try {
    return new Date(dateString).toISOString().split('T')[0];
  } catch (err) {
    return '';
  }
};

const MyProfile = () => {
  const [userData, setUserData] = useState(null); 
  const [activeAppointments, setActiveAppointments] = useState([]);
  const [completedAppointments, setCompletedAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEdit, setIsEdit] = useState(false);
  const [newProfileImage, setNewProfileImage] = useState(null);
  const [isHealthCardOpen, setIsHealthCardOpen] = useState(false);
  const [isPrescriptionOpen, setIsPrescriptionOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [rightTab, setRightTab] = useState('upcoming'); // upcoming | past

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const config = {
        headers: {
          'x-auth-token': token,
        },
      };

      // 1. Fetch profile
      const profileRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
      setUserData(profileRes.data); 
      
      const isPatient = profileRes.data.role === 'Patient';
      
      if (isPatient) {
        // 2. Fetch active appointments (upcoming)
        const activeRes = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/auth/myappointments/${profileRes.data.uniqueId}`,
          config
        );
        
        // Fetch doctor names for active appointments
        const activeWithDoctors = await Promise.all(
          (activeRes.data || []).map(async (appointment) => {
            try {
              const docRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/doctors/${appointment.doctorId}`, config);
              return { ...appointment, doctor: docRes.data };
            } catch {
              return { ...appointment, doctor: null };
            }
          })
        );
        setActiveAppointments(activeWithDoctors);

        // 3. Fetch completed appointments (past)
        const completedRes = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/auth/myprofile/${profileRes.data.uniqueId}`,
          config
        );
        
        // Fetch doctor names for completed appointments
        const completedWithDoctors = await Promise.all(
          (completedRes.data || []).map(async (appointment) => {
            try {
              const docRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/doctors/${appointment.doctorId}`, config);
              return { ...appointment, doctor: docRes.data };
            } catch {
              return { ...appointment, doctor: null };
            }
          })
        );
        setCompletedAppointments(completedWithDoctors);
      }
      
      setLoading(false); 
    } catch (err) {
      console.error('Error fetching patient dashboard data:', err);
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const config = {
        headers: {
          'x-auth-token': token,
        },
      };

      let imageUrl = userData.profileImage;
      if (newProfileImage) {
        const formData = new FormData();
        formData.append('image', newProfileImage);
        const uploadRes = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/upload-image`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'x-auth-token': token,
          },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const updateData = {
        fullName: userData.fullName,
        phoneNo: userData.phoneNo,
        address: userData.address,
        gender: userData.gender,
        dateOfBirth: userData.dateOfBirth,
        profileImage: imageUrl,
      };

      if (userData.role === 'Doctor') {
        updateData.experience = userData.experience;
        updateData.specialization = userData.specialization;
        updateData.doctorId = userData.doctorIdNo;
        updateData.about = userData.about || '';
      }

      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, updateData, config);
      
      setUserData(res.data);
      setIsEdit(false);
      setNewProfileImage(null);
      toast.success('Profile updated successfully!');
    } catch (err) {
      console.error('Error saving profile:', err);
      toast.error('Failed to save profile changes.');
    }
  }; // FIXED: Save profile photo and information successfully to the database

  const getInitials = (name) => {
    if (!name) return 'PT';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-gray-500">Loading profile panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-page-bg">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8 items-start">
          
          {/* LEFT COLUMN: Profile info Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col items-center relative">
            
            {/* Avatar Container */}
            <div className="relative group w-32 h-32 rounded-full overflow-hidden border-4 border-primary-bg mb-4 flex-shrink-0 flex items-center justify-center bg-primary-bg">
              {newProfileImage ? (
                <img
                  className="w-full h-full object-cover"
                  src={URL.createObjectURL(newProfileImage)}
                  alt="New Profile Avatar preview"
                />
              ) : userData.profileImage ? (
                <img
                  className="w-full h-full object-cover"
                  src={userData.profileImage}
                  alt="Profile"
                />
              ) : (
                <div className="text-primary font-bold text-3xl">
                  {getInitials(userData.fullName)}
                </div>
              )}

              {/* Edit Image overlay */}
              {isEdit && (
                <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition duration-300 cursor-pointer">
                  <FiEdit2 size={16} className="mb-1" />
                  <span>Update</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNewProfileImage(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Profile Header Details */}
            <div className="text-center w-full mb-6">
              {isEdit ? (
                <input
                  type="text"
                  value={userData.fullName}
                  onChange={(e) => setUserData((prev) => ({ ...prev, fullName: e.target.value }))}
                  className="w-full text-center text-lg font-bold bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary text-gray-800"
                />
              ) : (
                <h2 className="text-xl font-bold text-gray-800 tracking-tight leading-tight">{userData.fullName}</h2>
              )}
              <span className="text-[10px] font-bold text-primary bg-primary-bg px-2.5 py-0.5 rounded-full uppercase tracking-wider mt-1.5 inline-block">
                {userData.role}
              </span>
            </div>

            {/* General Profile fields info stack */}
            <div className="w-full space-y-4 border-t border-gray-50 pt-6 text-sm text-gray-600">
              
              {/* Field: Email */}
              <div className="flex items-center gap-3">
                <FiMail className="text-gray-400 shrink-0" size={16} />
                <div className="truncate">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Email address</p>
                  <p className="text-gray-800 font-medium truncate">{userData.email}</p>
                </div>
              </div>

              {/* Field: Phone */}
              <div className="flex items-center gap-3">
                <FiPhone className="text-gray-400 shrink-0" size={16} />
                <div className="w-full">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Phone number</p>
                  {isEdit ? (
                    <input
                      type="text"
                      value={userData.phoneNo}
                      onChange={(e) => setUserData((prev) => ({ ...prev, phoneNo: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{userData.phoneNo || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Field: Date of Birth */}
              <div className="flex items-center gap-3">
                <FiCalendar className="text-gray-400 shrink-0" size={16} />
                <div className="w-full">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Date of Birth</p>
                  {isEdit ? (
                    <input
                      type="date"
                      value={formatDateForInput(userData.dateOfBirth)}
                      onChange={(e) => setUserData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">
                      {userData.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString() : 'Not provided'}
                    </p>
                  )}
                </div>
              </div>

              {/* Field: Gender */}
              <div className="flex items-center gap-3">
                <FiUser className="text-gray-400 shrink-0" size={16} />
                <div className="w-full">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Gender</p>
                  {isEdit ? (
                    <select
                      value={userData.gender}
                      onChange={(e) => setUserData((prev) => ({ ...prev, gender: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <p className="text-gray-800 font-medium">{userData.gender || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Field: Address */}
              <div className="flex items-center gap-3">
                <FiMapPin className="text-gray-400 shrink-0" size={16} />
                <div className="w-full">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Home Address</p>
                  {isEdit ? (
                    <input
                      type="text"
                      value={userData.address}
                      onChange={(e) => setUserData((prev) => ({ ...prev, address: e.target.value }))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{userData.address || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Doctor specific parameters */}
              {userData.role === 'Doctor' && (
                <div className="border-t border-gray-50 pt-4 mt-2 space-y-4">
                  <div className="flex items-center gap-3">
                    <FiInfo className="text-gray-400 shrink-0" size={16} />
                    <div className="w-full">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Doctor Registration ID</p>
                      {isEdit ? (
                        <input
                          type="text"
                          value={userData.doctorIdNo || ''}
                          onChange={(e) => setUserData((prev) => ({ ...prev, doctorIdNo: e.target.value }))}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      ) : (
                        <p className="text-gray-800 font-medium">{userData.doctorIdNo || 'Not provided'}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FiBriefcase className="text-gray-400 shrink-0" size={16} />
                    <div className="w-full">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Experience (Years)</p>
                      {isEdit ? (
                        <input
                          type="text"
                          value={userData.experience || ''}
                          onChange={(e) => setUserData((prev) => ({ ...prev, experience: e.target.value }))}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      ) : (
                        <p className="text-gray-800 font-medium">{userData.experience || 'Not provided'}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <FiInfo className="text-gray-400 shrink-0 mt-1" size={16} />
                    <div className="w-full">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Doctor Bio</p>
                      {isEdit ? (
                        <textarea
                          value={userData.about || ''}
                          onChange={(e) => setUserData((prev) => ({ ...prev, about: e.target.value }))}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary resize-none min-h-24"
                          placeholder="Write a short professional bio for patients."
                        />
                      ) : (
                        <p className="text-gray-800 font-medium leading-relaxed">{userData.about || 'Bio will be generated after admin approval.'}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Action buttons panel */}
            <div className="w-full mt-8 flex flex-col gap-2">
              {isEdit ? (
                <>
                  <button
                    onClick={handleSave}
                    className="w-full bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                  >
                    <FiCheck /> Save Information
                  </button>
                  <button
                    onClick={() => {
                      setIsEdit(false);
                      setNewProfileImage(null);
                    }}
                    className="w-full border border-gray-200 text-gray-600 hover:bg-gray-50 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <FiX /> Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEdit(true)}
                  className="w-full bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                >
                  <FiEdit2 size={12} /> Edit Profile
                </button>
              )}

              {userData.role === 'Patient' && (
                <>
                  {/* Always visible preview - no download, no close button */}
                  {userData && (
                    <div className='border border-gray-200 rounded-xl overflow-hidden max-w-sm shadow-sm'>
                      <div className='bg-teal-700 px-4 py-3 flex justify-between items-center'>
                        <div>
                          <p className='text-xs text-teal-100 tracking-widest uppercase'>Digital Health Card</p>
                          <p className='text-lg font-bold text-white'>{userData.fullName}</p>
                        </div>
                        <div className='bg-white rounded-lg p-1.5'>
                          <img src={assets.logo} alt='Niraamaya' className='h-6 w-auto object-contain' />
                        </div>
                      </div>
                      <div className='bg-white p-4 flex gap-4 items-start'>
                        <img
                          src={userData.profileImage || assets.profile_pic}
                          className='w-16 h-16 rounded-lg object-cover border border-gray-200'
                          alt='Profile'
                        />
                        <div className='text-xs text-gray-600 space-y-1'>
                          <p><span className='font-semibold'>DOB:</span> {userData.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
                          <p><span className='font-semibold'>Phone:</span> {userData.phoneNo}</p>
                          <p><span className='font-semibold'>Gender:</span> {userData.gender}</p>
                        </div>
                      </div>
                      <div className='bg-white px-4 pb-4 flex justify-between items-center border-t border-gray-100 pt-3'>
                        <QRCode value={`${import.meta.env.VITE_FRONTEND_URL}/patient/${userData.uniqueId}`} size={64} />
                        <div className='text-right'>
                          <p className='text-xs text-gray-400 tracking-widest uppercase'>Card Number</p>
                          <p className='text-sm font-bold text-gray-800'>{formatUniqueId(userData.uniqueId)}</p>
                          <p className='text-xs text-teal-700 font-semibold mt-1'>NIRAAMAYA CARE</p>
                        </div>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => setIsHealthCardOpen(true)}
                    className="w-full border border-primary text-primary hover:bg-primary-bg font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1 mt-2"
                  >
                    <FiShield /> View Full Card
                  </button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Appointments logs tab */}
          {userData.role === 'Patient' && (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <div className="flex border-b border-gray-100 gap-6 mb-6">
                <button
                  onClick={() => setRightTab('upcoming')}
                  className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
                    rightTab === 'upcoming' 
                      ? 'text-primary border-primary font-bold' 
                      : 'text-gray-400 border-transparent hover:text-gray-600'
                  }`}
                >
                  Upcoming Appointments ({activeAppointments.length})
                </button>
                <button
                  onClick={() => setRightTab('past')}
                  className={`pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
                    rightTab === 'past' 
                      ? 'text-primary border-primary font-bold' 
                      : 'text-gray-400 border-transparent hover:text-gray-600'
                  }`}
                >
                  Completed Visits ({completedAppointments.length})
                </button>
              </div>

              {/* Render panels based on active tab selection */}
              <div>
                {rightTab === 'upcoming' ? (
                  activeAppointments.length === 0 ? (
                    <div className="py-12 text-center text-gray-500 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
                      No upcoming appointments scheduled.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                      {activeAppointments.map((a) => (
                        <div key={a.meetingId} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-2 mb-3">
                              <h4 className="font-bold text-gray-800">
                                {a.doctor?.fullName || `Doctor ID: ${a.doctorId}`}
                              </h4>
                              {a.approval === null ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-700 uppercase tracking-wide">Pending</span>
                              ) : a.approval === true ? (
                                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-green-100 text-green-700 uppercase tracking-wide">Approved</span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-red-100 text-red-700 uppercase tracking-wide">Rejected</span>
                              )}
                            </div>
                            
                            <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-3">
                              {a.doctor?.specialization || 'Clinical Specialist'}
                            </p>

                            <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-500 space-y-1.5 mb-4">
                              <p className="flex items-center gap-1.5"><FiCalendar /> {a.appointmentDate}</p>
                              <p className="flex items-center gap-1.5"><FiPhone /> {a.appointmentTime}</p>
                              <p className="font-bold text-primary">Mode: {a.appointmentType?.toUpperCase()}</p>
                            </div>
                          </div>

                          {/* Lobby Room Link (Only if video consultation and approved) */}
                          {a.approval === true && a.appointmentType?.toLowerCase().replace(/\s/g, '') === 'videocall' && (
                            <div className="flex items-center justify-between border-t border-gray-50 pt-3 mt-2">
                              <span className="font-bold text-[10px] text-gray-400">Room: {a.meetingId}</span>
                              <a
                                href={MEDI_CALL_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3.5 rounded-lg text-[10px] uppercase tracking-wider transition text-center"
                              >
                                Join Video
                              </a>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  completedAppointments.length === 0 ? (
                    <div className="py-12 text-center text-gray-500 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
                      No past consultation records.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                      {completedAppointments.map((a) => (
                        <div key={a.meetingId} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-2 mb-3">
                              <h4 className="font-bold text-gray-800">
                                {a.doctor?.fullName || `Doctor ID: ${a.doctorId}`}
                              </h4>
                              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide">Completed</span>
                            </div>
                            
                            <p className="text-xs text-primary font-semibold uppercase tracking-wider mb-3">
                              {a.doctor?.specialization || 'Clinical Specialist'}
                            </p>

                            <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-500 space-y-1.5 mb-4">
                              <p className="flex items-center gap-1.5"><FiCalendar /> {a.appointmentDate}</p>
                              <p className="flex items-center gap-1.5"><FiPhone /> {a.appointmentTime}</p>
                            </div>
                          </div>

                          {/* Prescription triggers */}
                          {a.prescription && (
                            <div className="border-t border-gray-50 pt-3">
                              <button
                                onClick={() => {
                                  setSelectedPrescription({
                                    patientData: {
                                      image: userData.profileImage || assets.profile_pic,
                                      name: userData.fullName,
                                      DOB: userData.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString() : '',
                                      phone: userData.phoneNo,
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
                                className="w-full border border-primary text-primary hover:bg-primary-bg py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <FiFileText size={14} /> View Prescription
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Render Health Card Modal */}
      {isHealthCardOpen && (
        <HealthCard 
          userData={userData} 
          closeModal={() => setIsHealthCardOpen(false)} 
        />
      )}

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

export default MyProfile;
