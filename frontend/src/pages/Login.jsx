import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Login = ({ setLoggedIn }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        role: 'Patient',
        adminUniqueId: ''
    });
    
    const { email, password, role, adminUniqueId } = formData;
    const navigate = useNavigate();

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login`, formData);
            toast.success('Login successful');
            localStorage.setItem('token', res.data.token);
            setLoggedIn(true);
            switch (role) {
                case 'Admin':
                    navigate('/admin-dashboard');
                    break;
                case 'Doctor':
                    navigate('/doctor-dashboard');
                    break;
                case 'Patient':
                    navigate('/');
                    break;
                default:
                    navigate('/');
                    break;
            }
            window.location.reload();
        } catch (error) {
            if (error.response) {
                console.error('Error response:', error.response.data);
                toast.error(error.response.data.msg || error.response.data.message || 'Login failed');
            } else if (error.request) {
                console.error('Error request:', error.request);
                toast.error('No response from server. Please try again later.');
            } else {
                console.error('Error', error.message);
                toast.error('An unexpected error occurred. Please try again.');
            }
        }
        
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-slate-50 p-3 sm:p-4 font-sans">
            <div className="flex flex-col md:flex-row bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm text-gray-800 w-full max-w-4xl overflow-hidden min-h-[auto] md:min-h-[70vh]">
                
                {/* Left Side: Branding Teal Panel */}
                <div className="hidden md:flex w-1/2 bg-gradient-to-br from-primary to-primary-light text-white p-12 flex-col justify-between">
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

                {/* Right Side: Form Card */}
                <div className="w-full md:w-1/2 p-5 sm:p-8 flex flex-col justify-between bg-white h-full">
                    <div>
                        <div className="mb-6">
                            <h3 className="text-xl font-bold text-gray-800 tracking-tight">Welcome Back</h3>
                            <p className="text-xs text-gray-400">Please sign in to access your dashboard.</p>
                        </div>

                        <form onSubmit={onSubmit} className="space-y-4">
                            {/* Role selector pills */}
                            <div className='flex gap-2 bg-gray-100 p-1 rounded-lg mb-4'>
                              {['Patient', 'Doctor', 'Admin'].map(r => (
                                <button
                                  key={r}
                                  type='button'
                                  onClick={() => setFormData({ ...formData, role: r })}
                                  className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                                    role === r ? 'bg-teal-700 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                                  }`}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>

                            {/* Admin Unique ID input */}
                            {role === 'Admin' && (
                                <div className="animate-fadeIn">
                                    <label htmlFor="adminUniqueId" className="block text-xs font-bold text-gray-400 uppercase mb-1">Admin Unique ID</label>
                                    <input
                                        id="adminUniqueId"
                                        name="adminUniqueId"
                                        type="text"
                                        value={adminUniqueId}
                                        onChange={onChange}
                                        placeholder="Admin Unique ID"
                                        className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                                        required
                                    />
                                </div>
                            )}

                            {/* Email Input */}
                            <div>
                                <label htmlFor="email" className="block text-xs font-bold text-gray-400 uppercase mb-1">Email Address</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={email}
                                    onChange={onChange}
                                    placeholder="name@example.com"
                                    className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                                    required
                                />
                            </div>

                            {/* Password Input */}
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label htmlFor="password" className="block text-xs font-bold text-gray-400 uppercase">Password</label>
                                    <span className="text-[10px] text-primary font-bold hover:underline cursor-pointer">Forgot password?</span>
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={password}
                                    onChange={onChange}
                                    placeholder="••••••••"
                                    className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition"
                                    required
                                />
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="w-full py-3 bg-primary hover:bg-primary-light text-white font-bold rounded-xl text-sm transition-all shadow-sm hover:scale-[1.02] active:scale-95 cursor-pointer mt-4"
                            >
                                Login
                            </button>
                        </form>
                    </div>

                    <div className="text-center text-xs text-gray-400 mt-6">
                        Don't have an account?{' '}
                        <span onClick={() => navigate('/signup')} className="text-primary font-bold hover:underline cursor-pointer">
                            Sign up here
                        </span>
                    </div>
                </div>
            </div>
            <ToastContainer />
        </div>
    );
};

export default Login;
