import { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { assets } from '../assets/assets';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const images = [
  {
    src: 'https://plus.unsplash.com/premium_photo-1681996484614-6afde0d53071?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    alt: 'Slide 1'
  },
  {
    src: 'https://plus.unsplash.com/premium_photo-1661766718556-13c2efac1388?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    alt: 'Slide 2'
  },
  {
    src: 'https://plus.unsplash.com/premium_photo-1661758899958-050ce4481f35?q=80&w=1954&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    alt: 'Slide 3'
  }
];

const Header = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stats, setStats] = useState({ doctorsCount: 12, specsCount: 6 });
  const navigate = useNavigate();

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 3500); 
    return () => clearInterval(interval); 
  }, []);

  useEffect(() => {
    const fetchHeaderStats = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/doctors-list`);
        const approved = (res.data || []).filter(doc => doc.isApproved);
        const specs = new Set(approved.map(doc => doc.specialization?.trim()).filter(Boolean));
        setStats({
          doctorsCount: approved.length || 12,
          specsCount: specs.size || 6
        });
      } catch (err) {
        console.error('Error fetching header stats:', err);
      }
    };
    fetchHeaderStats();
  }, []);

  return (
    <div className="w-full flex flex-col gap-8 mb-12">
      {/* Hero Header Slider Container */}
      <div className="relative w-full min-h-[560px] sm:min-h-[500px] md:h-[55vh] rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg border border-gray-100 bg-[#0F6E56]"> 
        {/* Background Image Slider Section */}
        <div className="absolute inset-0 z-0">
          <img
            className="w-full h-full object-cover transition-all duration-1000 transform scale-105"
            src={images[currentIndex].src}
            alt={images[currentIndex].alt}
          />
          {/* Overlay gradient - Deep brand green with opacity */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F6E56] via-[#0F6E56]/90 to-[#1a7a5e]/70" />
        </div>

        {/* Content Section Overlay */}
        <div className="absolute inset-0 z-10 flex flex-col md:flex-row items-center justify-center md:justify-between px-5 sm:px-12 md:px-16 lg:px-20 text-white py-8">
          <div className="md:w-3/5 flex flex-col items-start justify-center gap-4 sm:gap-5 text-left">
            <span className="bg-primary-light/35 border border-primary-light/50 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-primary-bg">
              Verify and Connect
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Your Health, <br className="hidden sm:block" />Our Priority
            </h1>
            <p className="text-base md:text-lg text-primary-bg font-light max-w-xl">
              Book appointments with top doctors near you. Fast, easy, and reliable. Browse our list of approved clinical specialists and consultants.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto mt-2">
              <button
                onClick={() => {
                  const el = document.getElementById('speciality');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white text-primary font-semibold px-8 py-3.5 rounded-xl hover:bg-primary-bg transition transform hover:scale-105 shadow-md text-sm text-center cursor-pointer"
              >
                Book Appointment
              </button>
              <button
                onClick={() => navigate('/doctors')}
                className="border-2 border-white text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition transform hover:scale-105 text-sm text-center cursor-pointer"
              >
                Browse Doctors
              </button>
            </div>
          </div>

          {/* Right side illustration section (Hidden on small screens) */}
          <div className="hidden lg:flex md:w-2/5 justify-end relative h-full items-end pb-4">
            <img 
              className="max-h-[85%] w-auto object-contain transform translate-y-4 hover:translate-y-2 transition duration-300 drop-shadow-xl" 
              src={assets.header_img} 
              alt="Medical Team illustration" 
            />
          </div>
        </div>

        {/* Navigation Arrows for slide controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 bottom-4 bg-white/15 hover:bg-white/30 text-white p-2.5 rounded-xl z-20 transition focus:outline-none"
        >
          ❮
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 bottom-4 bg-white/15 hover:bg-white/30 text-white p-2.5 rounded-xl z-20 transition focus:outline-none"
        >
          ❯
        </button>
      </div>

      {/* Dynamic Stats Row beneath Hero */}
      <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:divide-x divide-gray-100 text-center">
          <div className="flex flex-col justify-center items-center">
            <span className="text-3xl sm:text-4xl font-extrabold text-primary">{stats.doctorsCount}+</span>
            <span className="text-xs sm:text-sm text-gray-500 font-medium mt-1">Verified Doctors</span>
          </div>
          <div className="flex flex-col justify-center items-center">
            <span className="text-3xl sm:text-4xl font-extrabold text-primary">500+</span>
            <span className="text-xs sm:text-sm text-gray-500 font-medium mt-1">Patients Served</span>
          </div>
          <div className="flex flex-col justify-center items-center">
            <span className="text-3xl sm:text-4xl font-extrabold text-primary">{stats.specsCount}</span>
            <span className="text-xs sm:text-sm text-gray-500 font-medium mt-1">Specializations</span>
          </div>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default Header;
