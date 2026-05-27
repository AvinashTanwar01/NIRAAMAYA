import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { assets } from '../assets/assets';

const PatientPublicProfile = () => {
  const { uniqueId } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/auth/patient-public/${uniqueId}`);
        setPatient(res.data.patient);
        setAppointments(res.data.appointments || []);
      } catch (err) {
        console.error('Error fetching public patient profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [uniqueId]);

  if (loading) return <p className="p-6">Loading patient profile...</p>;
  if (!patient) return <p className="p-6 text-red-600">Patient profile not found.</p>;

  return (
    <div className="min-h-screen py-10 px-4 bg-gray-50">
      <div className="max-w-5xl mx-auto bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-6">
          <img
            src={patient.profileImage || assets.profile_pic}
            alt={patient.fullName}
            className="w-32 h-32 rounded-lg object-cover border border-gray-200"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-700 flex-1">
            <h1 className="sm:col-span-2 text-2xl font-semibold text-gray-900">{patient.fullName}</h1>
            <p><span className="font-semibold">DOB:</span> {new Date(patient.dateOfBirth).toLocaleDateString()}</p>
            <p><span className="font-semibold">Gender:</span> {patient.gender}</p>
            <p><span className="font-semibold">Phone:</span> {patient.phoneNo}</p>
            <p><span className="font-semibold">Address:</span> {patient.address}</p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold text-indigo-700 border-b pb-2">Completed Appointments</h2>
          <div className="mt-4 grid gap-4">
            {appointments.length === 0 ? (
              <p className="text-gray-600">No completed appointments found.</p>
            ) : appointments.map((appointment) => (
              <div key={appointment.meetingId} className="border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-700">
                  <p><span className="font-semibold">Date:</span> {appointment.appointmentDate} {appointment.appointmentTime}</p>
                  <p><span className="font-semibold">Doctor:</span> {appointment.doctorName}</p>
                  <p><span className="font-semibold">Type:</span> {appointment.appointmentType}</p>
                </div>

                {appointment.prescription?.problems && (
                  <div className='mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3'>
                    <p className='font-semibold text-blue-800 text-sm mb-1'>Prescription</p>
                    <p className='text-sm'>
                      <span className='font-semibold'>Problems:</span> {appointment.prescription.problems}
                    </p>
                    {appointment.prescription.medicines?.length > 0 && (
                      <div className='mt-2 space-y-2'>
                        {appointment.prescription.medicines.map((med, i) => (
                          <div key={i} className='text-sm border-t border-blue-100 pt-2'>
                            <p className='font-semibold text-gray-800'>{med.name} {med.dosage && `- ${med.dosage}`}</p>
                            {med.instructions && <p className='text-gray-600'>{med.instructions}</p>}
                            {med.startDate && <p className='text-gray-500 text-xs'>{med.startDate}{med.endDate && ` to ${med.endDate}`}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {!appointment.prescription?.problems && !appointment.prescription?.medicines?.length && (
                  <p className='text-xs text-gray-400 mt-2 italic'>No prescription added for this appointment</p>
                )}

                {appointment.prescription?.medicines?.length > 0 && !appointment.prescription?.problems && (
                  <div className='mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3'>
                    <p className='font-semibold text-blue-800 text-sm mb-1'>Prescription</p>
                    <div className='mt-2 space-y-2'>
                      {appointment.prescription.medicines.map((med, i) => (
                        <div key={i} className='text-sm border-t border-blue-100 pt-2 first:border-t-0 first:pt-0'>
                          <p className='font-semibold text-gray-800'>{med.name} {med.dosage && `- ${med.dosage}`}</p>
                          {med.instructions && <p className='text-gray-600'>{med.instructions}</p>}
                          {med.startDate && <p className='text-gray-500 text-xs'>{med.startDate}{med.endDate && ` to ${med.endDate}`}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientPublicProfile;
