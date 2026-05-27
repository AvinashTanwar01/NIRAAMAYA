import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const emojiMap = {
  'General physician': '🩺',
  'General Physician': '🩺',
  'Gynecologist': '🤰',
  'Dermatologist': '🧴',
  'Pediatricians': '👶',
  'Pediatrician': '👶',
  'Neurologist': '🧠',
  'Gastroenterologist': '🥗'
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

const SpecialityMenu = () => {
  const [specializations, setSpecializations] = useState(DEFAULT_SPECIALIZATIONS);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/doctors/specializations`)
      .then(res => setSpecializations(mergeSpecializations(DEFAULT_SPECIALIZATIONS, res.data)))
      .catch(err => console.error('Error fetching specializations:', err));
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 py-12 text-gray-800" id="speciality">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-text-primary tracking-tight">Find by Speciality</h2>
        <p className="max-w-md mx-auto text-sm text-gray-500 mt-2">
          Simply browse through our extensive list of trusted doctors, and schedule your appointment hassle-free.
        </p>
      </div>

      {/* Horizontal Scrollable Pills stack */}
      <div className="flex w-full overflow-x-auto gap-3 py-4 scrollbar-hidden px-4 md:justify-center items-center">
        {specializations.map((specialization) => {
          const emoji = emojiMap[specialization] || '🩺';
          return (
            <Link
              key={specialization}
              onClick={() => {
                const el = document.getElementById('speciality');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              to={`/doctors/${specialization}`}
              className="flex items-center gap-2.5 px-5 py-2.5 bg-white border border-gray-200 hover:border-primary hover:text-primary hover:bg-primary-bg rounded-full text-sm font-medium text-gray-600 transition-all duration-300 shadow-sm cursor-pointer whitespace-nowrap shrink-0 hover:scale-105"
            >
              <span className="text-lg">{emoji}</span>
              <span>{specialization}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default SpecialityMenu;
