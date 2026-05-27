import React, { useEffect, useState } from 'react';
import { assets } from '../assets/assets';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiMenu, FiX, FiBell } from 'react-icons/fi';

const Navbar = ({ loggedIn }) => {
  const [userData, setUserData] = useState(null); 
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [token, setToken] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    setToken(!!storedToken);

    const handleStorageChange = () => {
      const updatedToken = localStorage.getItem('token');
      setToken(!!updatedToken);
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loggedIn]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(false);
    setUserData(null);
    setShowDropdown(false);
    setShowMobileMenu(false);
    navigate('/login');
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }

        const config = {
          headers: {
            'x-auth-token': token,
          },
        };

        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`, config);
        setUserData(res.data); 
        setLoading(false); 
      } catch (err) {
        console.error('Error fetching profile:', err);
        setLoading(false); 
      }
    };

    fetchProfile();
  }, [token]);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  if (loading) {
    return null;
  }

  // Common NavLink styling logic
  const linkClass = ({ isActive }) =>
    `font-medium text-sm transition-all duration-200 py-2 border-b-2 ${
      isActive
        ? 'text-primary border-primary font-semibold'
        : 'text-gray-600 border-transparent hover:text-primary hover:border-primary-light'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left Side: Brand Logo */}
          <div className="flex-shrink-0 flex items-center">
            <img
              className="w-36 h-auto cursor-pointer"
              src={assets.logo}
              alt="Logo"
              onClick={() => navigate('/')}
            />
          </div>

          {/* Center Section: Navigation Links */}
          <div className="hidden md:flex space-x-8 items-center">
            {userData?.role !== 'Doctor' && (
              <>
                <NavLink to="/" className={linkClass}>
                  HOME
                </NavLink>
                <NavLink to="/doctors" className={linkClass}>
                  ALL DOCTORS
                </NavLink>
              </>
            )}
            <NavLink to="/about" className={linkClass}>
              ABOUT
            </NavLink>
            <NavLink to="/contact" className={linkClass}>
              CONTACT
            </NavLink>
          </div>

          {/* Right Section: Actions / Dropdown */}
          <div className="hidden md:flex items-center gap-4">
            {token ? (
              <div className="flex items-center gap-4 relative">
                {/* Notification Bell (Only for Patients) */}
                {userData?.role === 'Patient' && (
                  <button className="text-gray-500 hover:text-primary transition duration-200">
                    <FiBell size={20} />
                  </button>
                )}

                {/* Profile dropdown trigger */}
                <div 
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  {userData?.profileImage ? (
                    <img
                      className="w-9 h-9 rounded-full object-cover border-2 border-primary-bg"
                      src={userData.profileImage}
                      alt="Profile"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                      {getInitials(userData?.fullName)}
                    </div>
                  )}
                  <img className="w-2" src={assets.dropdown_icon} alt="dropdown" />
                </div>

                {/* Dropdown Menu */}
                {showDropdown && (
                  <div className="absolute right-0 top-10 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg py-2 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-gray-50 mb-1">
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className="text-sm font-semibold text-gray-800 truncate">{userData?.fullName}</p>
                    </div>
                    {userData?.role === 'Patient' && (
                      <>
                        <p
                          onClick={() => {
                            navigate('/my-profile');
                            setShowDropdown(false);
                          }}
                          className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer hover:text-primary transition"
                        >
                          My Profile
                        </p>
                        <p
                          onClick={() => {
                            navigate('/my-appointments');
                            setShowDropdown(false);
                          }}
                          className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer hover:text-primary transition"
                        >
                          My Appointments
                        </p>
                      </>
                    )}
                    {userData?.role === 'Doctor' && (
                      <p
                        onClick={() => {
                          navigate('/doctor-dashboard');
                          setShowDropdown(false);
                        }}
                        className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer hover:text-primary transition"
                      >
                        Doctor Dashboard
                      </p>
                    )}
                    {userData?.role === 'Admin' && (
                      <p
                        onClick={() => {
                          navigate('/admin-dashboard');
                          setShowDropdown(false);
                        }}
                        className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer hover:text-primary transition"
                      >
                        Admin Dashboard
                      </p>
                    )}
                    <hr className="border-gray-100 my-1" />
                    <p
                      onClick={handleLogout}
                      className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer transition font-medium"
                    >
                      Logout
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/login')}
                  className="border border-primary text-primary hover:bg-primary-bg rounded-xl px-5 py-2 transition font-medium text-sm cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-primary text-white hover:bg-primary-light rounded-xl px-5 py-2 transition font-medium text-sm cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="text-gray-600 hover:text-primary p-2 focus:outline-none"
            >
              {showMobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {showMobileMenu && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-2 pb-4 space-y-1 shadow-lg animate-fadeIn">
          {userData?.role !== 'Doctor' && (
            <>
              <p
                onClick={() => {
                  navigate('/');
                  setShowMobileMenu(false);
                }}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
              >
                HOME
              </p>
              <p
                onClick={() => {
                  navigate('/doctors');
                  setShowMobileMenu(false);
                }}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
              >
                ALL DOCTORS
              </p>
            </>
          )}
          <p
            onClick={() => {
              navigate('/about');
              setShowMobileMenu(false);
            }}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
          >
            ABOUT
          </p>
          <p
            onClick={() => {
              navigate('/contact');
              setShowMobileMenu(false);
            }}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
          >
            CONTACT
          </p>
          {token ? (
            <>
              <div className="border-t border-gray-100 my-2 pt-2">
                <p className="px-3 py-1 text-xs text-gray-400 font-semibold truncate">Signed in as {userData?.fullName}</p>
              </div>
              {userData?.role === 'Patient' && (
                <>
                  <p
                    onClick={() => {
                      navigate('/my-profile');
                      setShowMobileMenu(false);
                    }}
                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                  >
                    My Profile
                  </p>
                  <p
                    onClick={() => {
                      navigate('/my-appointments');
                      setShowMobileMenu(false);
                    }}
                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                  >
                    My Appointments
                  </p>
                </>
              )}
              {userData?.role === 'Doctor' && (
                <p
                  onClick={() => {
                    navigate('/doctor-dashboard');
                    setShowMobileMenu(false);
                  }}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                >
                  Doctor Dashboard
                </p>
              )}
              {userData?.role === 'Admin' && (
                <p
                  onClick={() => {
                    navigate('/admin-dashboard');
                    setShowMobileMenu(false);
                  }}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                >
                  Admin Dashboard
                </p>
              )}
              <p
                onClick={handleLogout}
                className="block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 transition"
              >
                Logout
              </p>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  navigate('/login');
                  setShowMobileMenu(false);
                }}
                className="w-full border border-primary text-primary hover:bg-primary-bg rounded-xl py-2 transition font-medium text-sm text-center"
              >
                Login
              </button>
              <button
                onClick={() => {
                  navigate('/signup');
                  setShowMobileMenu(false);
                }}
                className="w-full bg-primary text-white hover:bg-primary-light rounded-xl py-2 transition font-medium text-sm text-center"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
