import React, { useState } from 'react';
import { assets } from '../assets/assets';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPills, faCalendarAlt, faBirthdayCake, faPhone, faUser, faVenusMars } from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const emptyMedicine = { name: '', dosage: '', instructions: '', startDate: '', endDate: '' };

const AddPrescription = ({ data, closeModal, onSaved }) => {
  const [problems, setProblems] = useState(data?.prescription?.problems || '');
  const [medicines, setMedicines] = useState(
    data?.prescription?.medicines?.length ? data.prescription.medicines : [{ ...emptyMedicine }]
  );
  const [saving, setSaving] = useState(false);

  const handleMedicineChange = (index, field, value) => {
    setMedicines((prev) => prev.map((medicine, medicineIndex) => (
      medicineIndex === index ? { ...medicine, [field]: value } : medicine
    )));
  };

  const addMedicine = () => {
    setMedicines((prev) => [...prev, { ...emptyMedicine }]);
  };

  const savePrescription = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/prescriptions/${data.meetingId}`,
        { problems, medicines },
        { headers: { 'x-auth-token': token } }
      );
      onSaved?.(res.data);
      // Show alert/notification or toast
      alert('Prescription saved successfully!');
      closeModal();
    } catch (err) {
      console.error('Error saving prescription:', err);
      alert('Failed to save prescription. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className='fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4'>
      <div className='bg-white rounded-lg shadow-lg w-full max-w-3xl relative flex flex-col h-[min(90vh,44rem)] max-h-[90vh]'>
        <button
          className='absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl'
          onClick={closeModal}
        >
          &times;
        </button>

        <div className='flex-1 overflow-y-auto p-4 sm:p-6'>
          <div className='flex items-center justify-center mb-4'>
            <img src={assets.logo} alt='Company Logo' className='w-24 h-auto' />
          </div>

          <h2 className='text-xl font-semibold mb-4'>Add Prescription</h2>

          <div className='flex flex-col sm:flex-row sm:items-center mb-4 p-4 border border-gray-300 rounded-lg gap-3'>
            <img className='w-16 h-16 rounded-full object-cover' src={data?.patientImage || assets.profile_pic} alt={data?.fullName} />
            <div className='sm:ml-4 grid gap-1'>
              <p className='text-lg font-semibold'>{data?.fullName}</p>
              <p><FontAwesomeIcon icon={faBirthdayCake} className='text-gray-500 mr-2' />DOB: {data?.dateOfBirth ? new Date(data.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
              <p><FontAwesomeIcon icon={faPhone} className='text-gray-500 mr-2' />Phone: {data?.phoneNo || 'N/A'}</p>
              <p><FontAwesomeIcon icon={faVenusMars} className='text-gray-500 mr-2' />Gender: {data?.gender || 'N/A'}</p>
            </div>
          </div>

          <div className='mb-4 p-4 border border-gray-300 rounded-lg'>
            <p className='font-semibold mb-2'>Doctor:</p>
            <p><FontAwesomeIcon icon={faUser} className='text-gray-500 mr-2' /> {data?.doctorName || data?.doctorId}</p>
            <p><FontAwesomeIcon icon={faCalendarAlt} className='text-gray-500 mr-2' /> {data?.appointmentDate} | {data?.appointmentTime}</p>
          </div>

          <div className='mb-4 p-4 border border-gray-300 rounded-lg'>
            <p className='font-semibold mb-2'>Problems:</p>
            <textarea
              className='border w-full p-2 rounded resize-none'
              value={problems}
              onChange={(e) => setProblems(e.target.value)}
              rows={4}
            />
          </div>

          <div className='p-4 border border-gray-300 rounded-lg'>
            <p className='font-semibold mb-2'>Medicines:</p>
            {medicines.map((med, index) => (
              <div key={index} className='mb-4 border-b border-gray-100 pb-4 last:border-b-0'>
                <div className='flex flex-col sm:flex-row gap-2 mb-2'>
                  <input
                    type='text'
                    className='border p-2 rounded flex-1'
                    value={med.name}
                    onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                    placeholder='Medicine Name'
                  />
                  <input
                    type='text'
                    className='border p-2 rounded flex-1'
                    value={med.dosage}
                    onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                    placeholder='Dosage'
                  />
                </div>
                <textarea
                  className='border w-full p-2 mt-1 rounded resize-none'
                  value={med.instructions}
                  onChange={(e) => handleMedicineChange(index, 'instructions', e.target.value)}
                  placeholder='Instructions'
                />
                <div className='flex flex-col sm:flex-row sm:items-center gap-2 mt-2'>
                  <FontAwesomeIcon icon={faPills} className='text-gray-500' />
                  <input
                    type='date'
                    className='border p-2 rounded'
                    value={med.startDate}
                    onChange={(e) => handleMedicineChange(index, 'startDate', e.target.value)}
                  />
                  <input
                    type='date'
                    className='border p-2 rounded'
                    value={med.endDate}
                    onChange={(e) => handleMedicineChange(index, 'endDate', e.target.value)}
                  />
                </div>
              </div>
            ))}
            <button
              onClick={addMedicine}
              className='bg-blue-500 text-white px-3 py-1 rounded-md text-sm hover:bg-blue-600 transition duration-300 mt-2'
            >
              + Add Medicine
            </button>
          </div>
        </div>

        <div className='border-t border-gray-300 bg-white p-4 flex justify-between items-center'>
          <button
            onClick={savePrescription}
            disabled={saving}
            className='bg-green-500 text-white px-4 py-2 rounded-md text-sm hover:bg-green-600 transition duration-300 disabled:bg-gray-400'
          >
            {saving ? 'Saving...' : 'Save Prescription'}
          </button>
          <p className='text-sm text-gray-600'>
            All rights reserved by @<span className='font-semibold'>NIRAAMAYA</span>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AddPrescription;
