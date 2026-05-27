import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { assets } from '../assets/assets';

const PendingDoctors = () => {
  const [pendingDocs, setPendingDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPendingDoctors = async () => {
    setLoading(true);
    try {
      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/admin/doctors`, config);
      // Filter for unapproved doctors only
      const unapproved = response.data.filter((doc) => doc.isApproved === false);
      setPendingDocs(unapproved);
    } catch (err) {
      console.error("Error fetching pending doctors:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingDoctors();
  }, []);

  const handleApprove = async (doctorIdNo) => {
    try {
      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/doctors/${doctorIdNo}/approve`,
        { isApproved: true },
        config
      );
      toast.success('Doctor approved successfully!');
      fetchPendingDoctors();
    } catch (err) {
      console.error("Error approving doctor:", err);
      toast.error('Failed to approve doctor.');
    }
  };

  const handleReject = async (doctorIdNo) => {
    try {
      const config = {
        headers: {
          'x-auth-token': localStorage.getItem('token'),
        },
      };
      await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/api/doctors/${doctorIdNo}`,
        config
      );
      toast.success('Doctor request rejected/deleted.');
      fetchPendingDoctors();
    } catch (err) {
      console.error("Error rejecting doctor:", err);
      toast.error('Failed to reject doctor.');
    }
  };

  return (
    <div>
      <p className='text-gray-600 mb-6'>Review and approve new doctor accounts.</p>
      {loading ? (
        <p>Loading pending doctor accounts...</p>
      ) : error ? (
        <p className='text-red-500'>{`Error: ${error}`}</p>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {pendingDocs.length > 0 ? pendingDocs.map((item) => (
            <div
              className='border border-orange-200 rounded-xl overflow-hidden shadow-lg transition-transform hover:translate-y-[-5px] duration-300 bg-white'
              key={item.doctorIdNo}
            >
              <img
                className='bg-orange-50 w-full h-48 object-cover'
                src={item.profileImage || item.image || assets.profile_pic}
                alt={item.fullName}
              />
              <div className='p-4'>
                <p className='font-semibold text-lg mt-2'>{item.fullName}</p>
                <p className='text-gray-500 mb-1'>{item.specialization}</p>
                <p className='text-gray-400 text-xs mb-4'>Exp: {item.experience} years | ID: {item.doctorIdNo}</p>
                <div className='flex gap-2'>
                  <button
                    onClick={() => handleApprove(item.doctorIdNo)}
                    className='flex-1 py-2 px-4 bg-green-500 text-white rounded-md hover:bg-green-600 transition font-medium text-sm'
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(item.doctorIdNo)}
                    className='flex-1 py-2 px-4 bg-red-500 text-white rounded-md hover:bg-red-600 transition font-medium text-sm'
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-8 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              No pending doctor approval requests.
            </div>
          )}
        </div>
      )}
      <ToastContainer />
    </div>
  );
};

export default PendingDoctors;
