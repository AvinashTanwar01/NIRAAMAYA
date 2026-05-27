import React from 'react'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'

const Banner = () => {
  const navigate = useNavigate()

  return (
    <div className='relative overflow-hidden bg-gradient-to-r from-teal-700 to-teal-500 rounded-2xl px-5 sm:px-10 lg:px-20 my-14 sm:my-20 md:mx-5 shadow-xl'>
      <div className='absolute top-0 right-0 w-72 h-72 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4'></div>
      <div className='absolute bottom-0 left-20 w-40 h-40 bg-white opacity-5 rounded-full translate-y-1/2'></div>
      <div className='flex'>
        <div className='flex-1 py-8 sm:py-10 md:py-16 lg:py-24 lg:pl-5 relative z-10'>
          <p className='text-xs font-semibold tracking-widest text-teal-200 uppercase mb-3'>Trusted Healthcare Platform</p>
          <div className='text-xl sm:text-2xl md:text-3xl lg:text-5xl font-bold text-white leading-tight'>
            <p>Book Appointment</p>
            <p className='mt-2'>With <span className='text-teal-200'>100+ Verified</span> Doctors</p>
          </div>
          <p className='text-teal-100 text-sm mt-4 mb-6 max-w-sm'>Skip the queue. Book online, get digital prescriptions, carry your health history everywhere.</p>
          <button
            onClick={() => { navigate('/login'); scrollTo(0, 0); }}
            className='bg-white text-teal-700 font-semibold text-sm px-8 py-3 rounded-full hover:bg-teal-50 transition-all shadow-md'
          >
            Create Free Account →
          </button>
        </div>
        <div className='hidden md:block md:w-1/2 lg:w-[370px] relative'>
          <img className='w-full absolute bottom-0 right-0 max-w-md' src={assets.appointment_img} alt="" />
        </div>
      </div>
    </div>
  )
}

export default Banner
