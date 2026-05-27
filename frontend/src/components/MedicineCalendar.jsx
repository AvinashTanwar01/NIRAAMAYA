import React from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format } from 'date-fns';

const MedicineCalendar = ({ medicines }) => {
  // Helper function to check if a date is in any medicine range
  const isDateInMedicineRange = (date) => {
    return medicines.some(med => {
      const startDate = new Date(med.startDate);
      const endDate = new Date(med.endDate);
      return date >= startDate && date <= endDate;
    });
  };

  // Generate tile class names based on medicine dates
  const tileClassName = ({ date }) => {
    return isDateInMedicineRange(date) ? 'highlight' : null;
  };

  return (
    <div className='medicine-calendar'>
      <Calendar
        tileClassName={tileClassName}
        minDetail='month'
        showNeighboringMonth={false}
      />
    </div>
  );
};

export default MedicineCalendar;
