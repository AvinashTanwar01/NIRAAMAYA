import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { assets } from '../assets/assets';

const DoctorList = () => {
  const { doctors } = useContext(AppContext);
  const navigate = useNavigate();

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
    <div className="flex flex-col items-center gap-6 py-12 text-gray-900 md:mx-10">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-text-primary tracking-tight">Meet Our Doctors</h2>
        <p className="max-w-md mx-auto text-sm text-gray-500 mt-2">
          All verified and approved specialists. Simply browse and book your appointment instantly.
        </p>
      </div>

      {/* Grid of Redesigned Doctor Cards (showing top 6) */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-6 px-4">
        {doctors.slice(0, 6).map((item) => (
          <div
            key={item.doctorIdNo}
            className="group bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center relative"
          >
            {/* Availability Dot */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-100">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-bold text-green-700 uppercase tracking-wide">Available</span>
            </div>

            {/* Photo: Circular 80x80 */}
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary-bg mb-4 flex-shrink-0 flex items-center justify-center bg-primary-bg">
              {item.profileImage ? (
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src={item.profileImage}
                  alt={item.fullName}
                />
              ) : (
                <div className="text-primary font-bold text-xl">
                  {getInitials(item.fullName)}
                </div>
              )}
            </div>

            {/* Doctor Info */}
            <h3 className="font-bold text-lg text-gray-800 tracking-tight group-hover:text-primary transition-colors">
              {item.fullName}
            </h3>
            <p className="text-sm font-semibold text-primary mt-0.5 uppercase tracking-wide">
              {item.specialization}
            </p>

            {/* Rating / Experience */}
            <div className="flex items-center gap-1 mt-2 text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
              <span className="text-yellow-400">⭐</span>
              <span>{item.experience || '3+'} Years Exp</span>
            </div>

            {/* Book Now Button */}
            <button
              onClick={() => navigate(`/appointment/${item.doctorIdNo}`)}
              className="mt-6 w-full py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-light transition-all shadow-sm group-hover:shadow hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              Book Now
            </button>
          </div>
        ))}
      </div>

      <Link to="/doctors" className="mt-4">
        <button className="border border-primary text-primary px-8 py-2.5 rounded-xl hover:bg-primary-bg transition font-semibold text-sm cursor-pointer hover:scale-105 active:scale-95">
          More Doctors
        </button>
      </Link>
    </div>
  );
};

export default DoctorList;
