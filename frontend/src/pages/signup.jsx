import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FiCheck, FiArrowRight, FiArrowLeft, FiUser, FiBriefcase, FiShield } from 'react-icons/fi';

const SPECIALIZATIONS = [
  'General Physician', 'Cardiologist', 'Neurologist', 'Dermatologist',
  'Pediatrician', 'Gynecologist', 'Orthopedic Surgeon', 'Psychiatrist',
  'Ophthalmologist', 'ENT Specialist', 'Urologist', 'Gastroenterologist',
  'Endocrinologist', 'Pulmonologist', 'Nephrologist', 'Oncologist',
  'Rheumatologist', 'Other'
];

const SignUp = () => {
  const [step, setStep] = useState(1); // Step 1: Role, Step 2: Personal, Step 3: Account
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    dateOfBirth: '',
    phoneNo: '',
    address: '',
    gender: '',
    role: 'Patient',
    adminUniqueId: '',
    experience: '',
    specialization: '',
    customSpecialization: '',
    medicalCertificate: null,
    profileImage: null,
    doctorIdNo: '',
    password: '',
    confirmPassword: ''
  });

  const navigate = useNavigate();

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onFileChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.files[0] });
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const { role } = formData;
    const formDataObj = new FormData();
    
    formDataObj.append('fullName', formData.fullName);
    formDataObj.append('email', formData.email);
    formDataObj.append('dateOfBirth', formData.dateOfBirth ? formData.dateOfBirth.toString().split('T')[0] : '');
    formDataObj.append('phoneNo', formData.phoneNo);
    formDataObj.append('address', formData.address);
    formDataObj.append('gender', formData.gender);
    formDataObj.append('role', role);
    formDataObj.append('password', formData.password);
    formDataObj.append('confirmPassword', formData.confirmPassword);

    if (role !== 'Admin' && formData.profileImage) {
      formDataObj.append('image', formData.profileImage);
    }

    if (role === 'Admin') {
      formDataObj.append('adminUniqueId', formData.adminUniqueId);
    } else if (role === 'Doctor') {
      formDataObj.append('experience', formData.experience);
      formDataObj.append('specialization',
        formData.specialization === 'Other'
          ? formData.customSpecialization
          : formData.specialization
      );
      formDataObj.append('doctorIdNo', formData.doctorIdNo);
    }

    try {
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/signup`, formDataObj, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      localStorage.setItem('token', res.data.token);
      toast.success(
        role === 'Doctor' 
          ? 'Registration successful! Your account will be reviewed by admin before you can login.' 
          : 'Sign up successful'
      );
      navigate("/login");
    } catch (err) {
      console.error(err);
      toast.error('Sign up failed');
    }
  };

  // Step Validation Helpers
  const isPersonalValid = () => {
    return formData.fullName && formData.dateOfBirth && formData.phoneNo && formData.address && formData.gender;
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-50 p-3 sm:p-4 font-sans">
      <div className="flex flex-col md:flex-row bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm text-gray-800 w-full max-w-4xl overflow-hidden min-h-[auto] md:min-h-[75vh]">
        
        {/* Left Side: Branding Teal Panel */}
        <div className="hidden md:flex w-1/2 bg-gradient-to-br from-[#0F6E56] to-[#1D9E75] text-white p-12 flex-col justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">NIRAAMYA</h1>
            <p className="text-xs text-primary-bg/85 font-semibold mt-1 uppercase tracking-widest">Smarter Healthcare Systems</p>
          </div>
          <div className="my-auto space-y-6">
            <h2 className="text-3xl font-extrabold leading-tight">Your health, managed smarter.</h2>
            <ul className="space-y-3.5 text-primary-bg/90 text-sm">
              <li className="flex items-center gap-3">
                <span className="flex items-center justify-center w-5.5 h-5.5 rounded-full bg-white/10 text-white text-xs font-bold">✓</span>
                <span>Admin-verified medical doctors</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex items-center justify-center w-5.5 h-5.5 rounded-full bg-white/10 text-white text-xs font-bold">✓</span>
                <span>Unified digital health card registry</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex items-center justify-center w-5.5 h-5.5 rounded-full bg-white/10 text-white text-xs font-bold">✓</span>
                <span>IPFS-secure patient history lockers</span>
              </li>
            </ul>
          </div>
          <p className="text-xs text-primary-bg/60">© Niraamya 2026. All rights reserved.</p>
        </div>

        {/* Right Side: Step-by-Step Form Panel */}
        <div className="w-full md:w-1/2 p-5 sm:p-8 overflow-y-auto bg-white flex flex-col justify-between h-full max-h-[calc(100vh-1.5rem)] md:max-h-none">
          <div>
            {/* Header and Progress Indicator */}
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-800 tracking-tight">Create Account</h3>
                <p className="text-xs text-gray-400">Step {step} of 3</p>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3].map((s) => (
                  <span
                    key={s}
                    className={`w-5 h-1.5 rounded-full transition-all duration-300 ${
                      step === s ? 'bg-primary w-8' : step > s ? 'bg-primary-bg' : 'bg-gray-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step Content panels */}
            <div>
              {/* STEP 1: Role card selection */}
              {step === 1 && (
                <div className="space-y-4 animate-fadeIn">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">I want to register as a:</p>
                  
                  {/* Option: Patient */}
                  <div
                    onClick={() => setFormData({ ...formData, role: 'Patient' })}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      formData.role === 'Patient'
                        ? 'border-primary bg-primary-bg shadow-sm scale-101'
                        : 'border-gray-200 bg-white hover:border-primary hover:bg-primary-bg/25'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-primary">
                      <FiUser size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-800">Patient</h4>
                      <p className="text-[11px] text-gray-400">Book appointments, upload records, and view Health Cards.</p>
                    </div>
                  </div>

                  {/* Option: Doctor */}
                  <div
                    onClick={() => setFormData({ ...formData, role: 'Doctor' })}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      formData.role === 'Doctor'
                        ? 'border-primary bg-primary-bg shadow-sm scale-101'
                        : 'border-gray-200 bg-white hover:border-primary hover:bg-primary-bg/25'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-primary">
                      <FiBriefcase size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-800">Medical Doctor</h4>
                      <p className="text-[11px] text-gray-400">Review patient visits, write prescriptions and lobby calls.</p>
                    </div>
                  </div>

                  {/* Option: Admin */}
                  <div
                    onClick={() => setFormData({ ...formData, role: 'Admin' })}
                    className={`p-4 border rounded-2xl cursor-pointer transition-all flex items-center gap-4 ${
                      formData.role === 'Admin'
                        ? 'border-primary bg-primary-bg shadow-sm scale-101'
                        : 'border-gray-200 bg-white hover:border-primary hover:bg-primary-bg/25'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-primary">
                      <FiShield size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-800">System Admin</h4>
                      <p className="text-[11px] text-gray-400">Audit system registrations, approve doctor credentials.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Personal details */}
              {step === 2 && (
                <div className="space-y-3.5 animate-fadeIn max-h-[55vh] md:max-h-[42vh] overflow-y-auto pr-1">
                  
                  {/* Input: Full name */}
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-bold text-gray-400 uppercase mb-1">Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={onChange}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                      required
                    />
                  </div>

                  {/* Input: DOB */}
                  <div>
                    <label htmlFor="dateOfBirth" className="block text-xs font-bold text-gray-400 uppercase mb-1">Date of Birth</label>
                    <input
                      id="dateOfBirth"
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={onChange}
                      className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                      required
                    />
                  </div>

                  {/* Input: Phone */}
                  <div>
                    <label htmlFor="phoneNo" className="block text-xs font-bold text-gray-400 uppercase mb-1">Phone Number</label>
                    <input
                      id="phoneNo"
                      type="tel"
                      name="phoneNo"
                      value={formData.phoneNo}
                      onChange={onChange}
                      placeholder="e.g. +91 9876543210"
                      className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                      required
                    />
                  </div>

                  {/* Input: Address */}
                  <div>
                    <label htmlFor="address" className="block text-xs font-bold text-gray-400 uppercase mb-1">Home Address</label>
                    <input
                      id="address"
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={onChange}
                      placeholder="City, State"
                      className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                      required
                    />
                  </div>

                  {/* Selector: Gender */}
                  <div>
                    <p className="block text-xs font-bold text-gray-400 uppercase mb-2">Gender</p>
                    <div className="flex gap-2">
                      {['Male', 'Female', 'Other'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setFormData({ ...formData, gender: g })}
                          className={`flex-1 py-2 px-3 border rounded-xl text-xs font-semibold transition cursor-pointer ${
                            formData.gender === g
                              ? 'bg-primary border-primary text-white shadow-sm'
                              : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Credentials and Uploads */}
              {step === 3 && (
                <div className="space-y-3.5 animate-fadeIn max-h-[55vh] md:max-h-[42vh] overflow-y-auto pr-1">
                  
                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold text-gray-400 uppercase mb-1">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={onChange}
                      placeholder="e.g. name@example.com"
                      className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                      required
                    />
                  </div>

                  {/* Passwords */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="password" className="block text-xs font-bold text-gray-400 uppercase mb-1">Password</label>
                      <input
                        id="password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={onChange}
                        className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="confirmPassword" className="block text-xs font-bold text-gray-400 uppercase mb-1">Confirm</label>
                      <input
                        id="confirmPassword"
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={onChange}
                        className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                        required
                      />
                    </div>
                  </div>

                  {/* File: Profile Photo (optional) */}
                  {formData.role !== 'Admin' && (
                    <div>
                      <label htmlFor="profileImage" className="block text-xs font-bold text-gray-400 uppercase mb-1">Profile Photo</label>
                      <input
                        id="profileImage"
                        type="file"
                        name="profileImage"
                        accept="image/*"
                        onChange={onFileChange}
                        className="w-full p-2 border border-gray-200 rounded-xl bg-gray-50 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition"
                      />
                    </div>
                  )}

                  {/* Admin Unique ID */}
                  {formData.role === 'Admin' && (
                    <div>
                      <label htmlFor="adminUniqueId" className="block text-xs font-bold text-gray-400 uppercase mb-1">Admin Unique ID</label>
                      <input
                        id="adminUniqueId"
                        type="text"
                        name="adminUniqueId"
                        value={formData.adminUniqueId}
                        onChange={onChange}
                        placeholder="Admin Unique ID"
                        className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                        required
                      />
                    </div>
                  )}

                  {/* Doctor Specific Info */}
                  {formData.role === 'Doctor' && (
                    <div className="space-y-3.5 border-t border-gray-100 pt-4 mt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="experience" className="block text-xs font-bold text-gray-400 uppercase mb-1">Exp (Years)</label>
                          <input
                            id="experience"
                            type="text"
                            name="experience"
                            value={formData.experience}
                            onChange={onChange}
                            placeholder="e.g. 5"
                            className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor="specialization" className="block text-xs font-bold text-gray-400 uppercase mb-1">Specialty</label>
                          <select
                            id="specialization"
                            name="specialization"
                            value={formData.specialization}
                            onChange={onChange}
                            className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                            required
                          >
                            <option value="">Select Specialization</option>
                            {SPECIALIZATIONS.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          {formData.specialization === 'Other' && (
                            <input
                              type="text"
                              name="customSpecialization"
                              placeholder="Enter your specialization"
                              value={formData.customSpecialization || ''}
                              onChange={onChange}
                              className="w-full border rounded-lg p-2 text-sm mt-2 focus:border-teal-600"
                              required
                            />
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="doctorIdNo" className="block text-xs font-bold text-gray-400 uppercase mb-1">Doctor ID Number</label>
                        <input
                          id="doctorIdNo"
                          type="text"
                          name="doctorIdNo"
                          value={formData.doctorIdNo}
                          onChange={onChange}
                          placeholder="e.g. DOC-9872"
                          className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                          required
                        />
                      </div>

                      <div className="p-3 bg-blue-50 border border-blue-100 text-blue-700 text-[11px] rounded-xl leading-relaxed font-medium">
                        ⚠️ Note: Doctor accounts undergo admin verification before credentials become active.
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Actions Nav buttons */}
          <div className="flex gap-3 border-t border-gray-100 pt-4 mt-4">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <FiArrowLeft /> Back
              </button>
            )}
            
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={step === 2 && !isPersonalValid()}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer ${
                  step === 2 && !isPersonalValid()
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-primary text-white hover:bg-primary-light shadow-sm'
                }`}
              >
                Next <FiArrowRight />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                className="flex-1 bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1 cursor-pointer shadow-sm"
              >
                Submit & Sign Up
              </button>
            )}
          </div>

          <div className="text-center mt-3 text-xs text-gray-400">
            Already have an account?{' '}
            <span onClick={() => navigate('/login')} className="text-primary font-bold hover:underline cursor-pointer">
              Login here
            </span>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default SignUp;
