import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { assets } from '../assets/assets';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPills, faCalendarAlt, faBirthdayCake, faPhone, faUser, faBriefcaseMedical, faNotesMedical } from '@fortawesome/free-solid-svg-icons';

const PrescriptionModal = ({ data, closeModal }) => {
  useEffect(() => {
    // Prevent body scrolling when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      // Re-enable body scrolling when modal is closed
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div className='fixed inset-0 z-50 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 sm:p-6 lg:p-8'>
      <div className='bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[calc(100vh-1rem)] overflow-y-auto relative transform transition-all scale-100 opacity-100'>
        <button
          className='absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-3xl font-light leading-none z-10'
          onClick={closeModal}
        >
          &times;
        </button>

        <div className='p-4 sm:p-8 md:p-10'>
          <div className='flex flex-col items-center justify-center mb-6'>
            <img src={assets.logo} alt='Company Logo' className='w-28 h-auto mb-2' />
            <h2 className='text-3xl font-extrabold text-gray-800 tracking-tight'>Prescription</h2>
            <p className='text-sm text-gray-500'>Niraamaya Digital Healthcare</p>
          </div>

          <div className='overflow-y-auto max-h-[70vh] pr-2 -mr-2'> {/* Added pr-2 -mr-2 for custom scrollbar spacing */}
            <div className='bg-blue-50 border border-blue-200 rounded-lg p-5 mb-4 shadow-sm'>
              <h3 className='text-lg font-bold text-blue-800 mb-3 flex items-center'>
                <FontAwesomeIcon icon={faUser} className='text-blue-600 mr-3 text-xl' /> Patient Information
              </h3>
              <div className='flex flex-col sm:flex-row sm:items-center mb-4 gap-4'>
                <img className='w-20 h-20 rounded-full object-cover border-2 border-blue-300 shadow-md' src={data.patientData.image} alt={data.patientData.name} />
                <div className='sm:ml-5 text-gray-700'>
                  <p className='text-xl font-semibold mb-1'>{data.patientData.name}</p>
                  <p className='flex items-center text-sm mb-1'><FontAwesomeIcon icon={faBirthdayCake} className='text-blue-500 mr-2' /> DOB: {data.patientData.DOB}</p>
                  <p className='flex items-center text-sm'><FontAwesomeIcon icon={faPhone} className='text-blue-500 mr-2' /> Phone: {data.patientData.phone}</p>
                </div>
              </div>
            </div>

            <div className='bg-green-50 border border-green-200 rounded-lg p-5 mb-4 shadow-sm'>
              <h3 className='text-lg font-bold text-green-800 mb-3 flex items-center'>
                <FontAwesomeIcon icon={faBriefcaseMedical} className='text-green-600 mr-3 text-xl' /> Doctor Details
              </h3>
              <div className='text-gray-700'>
                <p className='flex items-center text-base mb-1'><FontAwesomeIcon icon={faUser} className='text-green-500 mr-2' /> {data.doctorData.name}</p>
                <p className='flex items-center text-sm'><FontAwesomeIcon icon={faPills} className='text-green-500 mr-2' /> Specialty: {data.doctorData.specialty}</p>
              </div>
            </div>

            <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-5 mb-4 shadow-sm'>
              <h3 className='text-lg font-bold text-yellow-800 mb-3 flex items-center'>
                <FontAwesomeIcon icon={faNotesMedical} className='text-yellow-600 mr-3 text-xl' /> Problems / Diagnosis
              </h3>
              <p className='text-gray-700 text-base leading-relaxed'>{data.patientData.problems}</p>
            </div>

            <div className='bg-purple-50 border border-purple-200 rounded-lg p-5 shadow-sm'>
              <h3 className='text-lg font-bold text-purple-800 mb-4 flex items-center'>
                <FontAwesomeIcon icon={faPills} className='text-purple-600 mr-3 text-xl' /> Medication Plan
              </h3>
              <div className='space-y-4'>
                {data.patientData.medicines.map((med, index) => (
                  <div key={index} className='bg-white rounded-md p-4 border border-purple-100 shadow-sm'>
                    <p className='text-base font-bold text-gray-800 mb-1 flex items-center'>
                      <FontAwesomeIcon icon={faPills} className='text-purple-500 mr-2 text-lg' /> {med.name} - <span className='ml-1 font-normal text-gray-600'>{med.dosage}</span>
                    </p>
                    <p className='text-sm text-gray-700 mb-1'>Instructions: {med.instructions}</p>
                    <p className='flex items-center text-xs text-gray-500'>
                      <FontAwesomeIcon icon={faCalendarAlt} className='mr-1.5' /> Duration: {med.startDate} to {med.endDate}
                    </p>
                  </div>
                ))}
                {data.patientData.medicines.length === 0 && (
                  <p className='text-gray-600 italic'>No medicines prescribed.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className='mt-6 border-t border-gray-200 pt-4 text-center'>
          <p className='text-xs text-gray-500'>
            Generated by Niraamaya Digital Healthcare. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

PrescriptionModal.propTypes = {
  data: PropTypes.shape({
    patientData: PropTypes.shape({
      image: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      DOB: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      problems: PropTypes.string.isRequired,
      medicines: PropTypes.arrayOf(PropTypes.shape({
        name: PropTypes.string.isRequired,
        dosage: PropTypes.string.isRequired,
        instructions: PropTypes.string.isRequired,
        startDate: PropTypes.string.isRequired,
        endDate: PropTypes.string.isRequired,
      })).isRequired,
    }).isRequired,
    doctorData: PropTypes.shape({
      name: PropTypes.string.isRequired,
      specialty: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  closeModal: PropTypes.func.isRequired,
};

export default PrescriptionModal;
