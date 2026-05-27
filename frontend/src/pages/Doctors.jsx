import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import { FiSearch } from 'react-icons/fi';
import axios from 'axios';

const Doctors = () => {
  const { speciality } = useParams();  
  const { doctors } = useContext(AppContext);
  const [filterDoc, setFilterDoc] = useState([]);  
  const [filters, setFilters] = useState(DEFAULT_SPECIALIZATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();  

  const applyFilter = () => {
    if (doctors.length) {
      let filtered = doctors;
      
      // Specialization filter
      if (speciality) {
        filtered = filtered.filter(
          (doc) => doc.specialization?.trim().toLowerCase() === speciality.trim().toLowerCase()
        );
      }

      // Name search filter
      if (searchQuery.trim()) {
        filtered = filtered.filter((doc) =>
          doc.fullName.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setFilterDoc(filtered);
    }
  };

  useEffect(() => {
    applyFilter();
  }, [doctors, speciality, searchQuery]);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/doctors/specializations`)
      .then(res => setFilters(mergeSpecializations(DEFAULT_SPECIALIZATIONS, res.data)))
      .catch(err => console.error('Error fetching filters:', err));
  }, []);

  const getInitials = (name) => {
    if (!name) return 'DR';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="min-h-screen py-6 px-4">
      {/* Header and Live Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Our Specialists</h1>
          <p className="text-sm text-gray-500 mt-1">Browse through our verified, top-tier clinical professionals.</p>
        </div>
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search doctor by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition text-sm shadow-sm"
          />
          <FiSearch className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sidebar Category Pills */}
        <div className="w-full lg:w-64 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible py-2 shrink-0 scrollbar-hidden">
          <button
            onClick={() => navigate('/doctors')}
            className={`px-4 py-2 text-sm font-medium rounded-xl border text-center transition-all cursor-pointer whitespace-nowrap lg:w-full lg:text-left ${
              !speciality
                ? 'bg-primary border-primary text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-primary-bg hover:text-primary hover:border-primary'
            }`}
          >
            All Specialties
          </button>
          {filters.map((spec) => (
            <button
              key={spec}
              onClick={() => navigate(`/doctors/${spec}`)}
              className={`px-4 py-2 text-sm font-medium rounded-xl border text-center transition-all cursor-pointer whitespace-nowrap lg:w-full lg:text-left ${
                speciality?.toLowerCase() === spec.toLowerCase()
                  ? 'bg-primary border-primary text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-primary-bg hover:text-primary hover:border-primary'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        {/* Right Content Panel - Doctors Grid */}
        <div className="flex-grow w-full">
          {!doctors.length ? (
            /* Skeleton Pulse Loading State */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-2xl p-6 flex flex-col items-center animate-pulse">
                  <div className="w-20 h-20 rounded-full bg-gray-200 mb-4" />
                  <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
                  <div className="h-3 bg-gray-200 rounded w-1/3 mb-4" />
                  <div className="h-10 bg-gray-200 rounded w-full mt-2" />
                </div>
              ))}
            </div>
          ) : filterDoc.length > 0 ? (
            /* Redesigned Doctors Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filterDoc.map((item) => (
                <div
                  key={item.doctorIdNo}
                  className="group bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center relative"
                >
                  {/* Availability badge */}
                  <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-100">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-[10px] font-bold text-green-700 uppercase tracking-wide">Available</span>
                  </div>

                  {/* Circular Avatar */}
                  <div className="w-20 h-20 rounded-full border-2 border-primary-bg overflow-hidden mb-4 flex items-center justify-center bg-primary-bg flex-shrink-0">
                    {item.profileImage ? (
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        src={item.profileImage}
                        alt={item.fullName}
                      />
                    ) : (
                      <div className="text-primary font-bold text-xl">{getInitials(item.fullName)}</div>
                    )}
                  </div>

                  {/* Name and Speciality Badge */}
                  <h3 className="font-bold text-lg text-gray-800 tracking-tight group-hover:text-primary transition-colors">
                    {item.fullName}
                  </h3>
                  <span className="mt-1 px-3 py-0.5 rounded-full text-xs font-semibold bg-primary-bg text-primary uppercase tracking-wide">
                    {item.specialization}
                  </span>

                  {/* Experience rating bar */}
                  <div className="flex items-center gap-1 mt-3 text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                    <span className="text-yellow-400">⭐</span>
                    <span>{item.experience || '3+'} Years Exp</span>
                  </div>

                  {/* Booking button */}
                  <button
                    onClick={() => navigate(`/appointment/${item.doctorIdNo}`)}
                    className="mt-6 w-full py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-light transition-all shadow-sm group-hover:shadow hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          ) : (
            /* Redesigned Empty State */
            <div className="w-full py-16 flex flex-col items-center justify-center text-center bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
              <div className="w-20 h-20 rounded-full bg-primary-bg flex items-center justify-center text-primary mb-4 text-3xl font-bold">
                🔍
              </div>
              <h3 className="text-lg font-bold text-gray-800">No Doctors Found</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-sm">
                We couldn't find any approved specialists matching your active filters or name search. Try clearing your queries.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  navigate('/doctors');
                }}
                className="mt-6 border border-primary text-primary px-6 py-2 rounded-xl hover:bg-primary-bg transition font-semibold text-sm cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const DEFAULT_SPECIALIZATIONS = [
  'General physician',
  'Gynecologist',
  'Dermatologist',
  'Pediatricians',
  'Neurologist',
  'Gastroenterologist'
];

const mergeSpecializations = (defaults, fetched) => {
  const seen = new Set();
  return [...defaults, ...(fetched || [])].filter((specialization) => {
    const key = specialization.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export default Doctors;
