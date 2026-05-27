import React from 'react';

const Features = () => {
  const features = [
    {
      title: 'Video Call',
      description: 'Connect with your doctor virtually from anywhere with secure, high-definition video consultations.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      title: 'Appointment Scheduling',
      description: 'Schedule, reschedule, or cancel appointments easily. Pick dates and slots that fit your daily calendar.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },
    {
      title: 'Health Card',
      description: 'Access your global digital emergency health card with QR-enabled public access portals for paramedics.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.373 0 2.63.563 3.541 1.472M9 13h.01M12 17h.01" />
        </svg>
      )
    },
    {
      title: 'Prescription Management',
      description: 'Review digital medical diagnosis records and dosage guidelines written securely by approved physicians.',
      icon: (
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    }
  ];

  return (
    <div className="flex flex-col items-center gap-6 py-12 text-gray-900">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-text-primary tracking-tight">Our Feature Highlights</h2>
        <p className="max-w-md mx-auto text-sm text-gray-500 mt-2">
          Experience state-of-the-art telehealth features and verified medical administration panels.
        </p>
      </div>

      {/* Grid of Redesigned Feature Cards */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 px-4">
        {features.map((feature, index) => (
          <div
            key={index}
            className="group bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:border-t-2 hover:border-t-primary transition-all duration-300 flex flex-col items-start text-left cursor-pointer"
          >
            {/* Top Teal Icon Container */}
            <div className="w-12 h-12 rounded-xl bg-primary-bg flex items-center justify-center mb-4 transition duration-300 group-hover:scale-110">
              {feature.icon}
            </div>

            {/* Content Details */}
            <h3 className="font-bold text-base text-gray-800 tracking-tight group-hover:text-primary transition-colors mb-2">
              {feature.title}
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
