import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { FiX, FiDownload, FiUpload, FiShield } from 'react-icons/fi';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 

import { assets } from '../assets/assets';
import { formatUniqueId } from '../utils/formatUniqueId'; 

const HealthCard = ({ userData, closeModal }) => {
  const [file, setFile] = useState(null); 
  const [fileUrl, setFileUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const cardNumber = formatUniqueId(userData.uniqueId);
  const patientProfileUrl = `${import.meta.env.VITE_FRONTEND_URL || window.location.origin}/patient/${userData.uniqueId}`;

  const downloadCard = () => {
    const healthCardElement = document.querySelector("#health-card-render");

    html2canvas(healthCardElement, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      logging: false
    }).then(canvas => { 
      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `Niramaya_HealthCard_${userData.fullName.replace(/\s+/g, '_')}.png`; 
      link.click(); 
    });
  };

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      handleSubmit(selectedFile); 
    }
  };

  const handleSubmit = async (file) => {
    setUploading(true);
    try {
      const fileData = new FormData();
      fileData.append("file", file); 
  
      const responseData = await axios({
        method: "post",
        url: "https://api.pinata.cloud/pinning/pinFileToIPFS",
        data: fileData,
        headers: {
          pinata_api_key: import.meta.env.VITE_PINATA_API_KEY,
          pinata_secret_api_key: import.meta.env.VITE_PINATA_SECRET_KEY,
          "Content-Type": "multipart/form-data",
        },
      });
  
      const fileUrl = responseData.data.IpfsHash;
      setFileUrl(fileUrl); 
      toast.success('IPFS File uploaded successfully!'); 
  
      console.log('File uploaded to IPFS:', fileUrl);

      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/hashurl/${userData.uniqueId}`, { 
        hashurl: 'https://gateway.pinata.cloud/ipfs/' + fileUrl 
      });
      toast.success('IPFS Hash successfully saved to your medical profile.');
    } catch (err) {
      toast.error('Pinata IPFS File upload failed.'); 
      console.error('File upload failed', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#1A1A2E]/60 backdrop-blur-sm flex justify-center items-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl max-w-md w-full max-h-[calc(100vh-1.5rem)] overflow-y-auto relative border border-gray-100 animate-fadeIn">
        {/* Close Button */}
        <button 
          onClick={closeModal} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition p-1 rounded-full hover:bg-gray-50 z-20"
        >
          <FiX size={20} />
        </button>

        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FiShield className="text-primary" /> Emergency Health Card
        </h3>

        {/* Digital Card Render Area */}
        <div 
          id="health-card-render" 
          className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col"
        >
          {/* Card Header: Teal Gradient */}
          <div className="bg-gradient-to-r from-[#0F6E56] to-[#1D9E75] text-white p-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-teal-100">Digital Health Card</p>
              <h4 className="text-lg font-bold mt-0.5">{userData.fullName}</h4>
            </div>
            <div className='bg-white rounded-lg p-1.5 flex items-center justify-center'>
              <img
                src={assets.logo}
                alt='Niraamaya'
                className='h-8 w-auto object-contain'
                crossOrigin="anonymous"
              />
            </div>
          </div>

          {/* Card Body */}
          <div className="p-4 sm:p-5 flex gap-3 sm:gap-4 border-b border-gray-100">
            {userData.profileImage ? (
              <img
                className="w-24 h-24 rounded-xl object-cover border border-gray-100 shrink-0 bg-primary-bg"
                src={userData.profileImage}
                alt="Profile"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="w-24 h-24 rounded-xl bg-primary-bg text-primary font-bold text-2xl flex items-center justify-center border border-gray-100 shrink-0">
                {userData.fullName.charAt(0)}
              </div>
            )}
            <div className="text-xs text-gray-500 space-y-1.5 leading-tight min-w-0">
              <p><span className="font-semibold text-gray-700">DOB:</span> {userData.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString() : 'N/A'}</p>
              <p><span className="font-semibold text-gray-700">Phone:</span> {userData.phoneNo}</p>
              <p><span className="font-semibold text-gray-700">Gender:</span> {userData.gender}</p>
              <p className='text-sm mt-1 text-gray-600 break-words whitespace-normal'>
                <span className="font-semibold text-gray-700">Address:</span> {userData.address}
              </p>
            </div>
          </div>

          {/* Card Footer: QR code and Unique ID */}
          <div className="px-5 py-4 bg-gray-50/50 flex items-center justify-between">
            <div className="bg-white p-1.5 border border-gray-100 rounded-lg shadow-sm">
              <QRCode value={patientProfileUrl} size={64} /> 
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Card unique number</p>
              <p className="text-sm font-extrabold tracking-wider text-gray-800 mt-0.5">{cardNumber}</p>
              <p className="text-[10px] font-bold text-primary tracking-widest mt-1 uppercase">Niraamya Care</p>
            </div>
          </div>
        </div>

        {/* Card Actions Panel */}
        <div className="mt-6 flex gap-3">
          <button 
            onClick={downloadCard} 
            className="flex-1 bg-primary hover:bg-primary-light text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm hover:scale-[1.02] active:scale-95"
          >
            <FiDownload size={14} /> Download PNG
          </button>

          <div className="flex-1">
            <input 
              type="file" 
              id="pinataFileInput" 
              className="hidden" 
              onChange={handleFileChange} 
            />
            <button 
              onClick={() => document.getElementById("pinataFileInput").click()} 
              disabled={uploading}
              className={`w-full border border-primary text-primary hover:bg-primary-bg font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
                uploading ? 'opacity-50 cursor-wait' : ''
              }`}
            >
              <FiUpload size={14} /> {uploading ? 'Pinning...' : 'Upload Records'}
            </button>
          </div>
        </div>
      </div>
      <ToastContainer /> 
    </div>
  );
};

HealthCard.propTypes = {
  userData: PropTypes.shape({
    fullName: PropTypes.string.isRequired,
    dateOfBirth: PropTypes.string.isRequired,
    phoneNo: PropTypes.string.isRequired,
    gender: PropTypes.string.isRequired,
    address: PropTypes.string.isRequired,
    uniqueId: PropTypes.string.isRequired,
    profileImage: PropTypes.string
  }).isRequired, 
  closeModal: PropTypes.func.isRequired, 
};

export default HealthCard;
