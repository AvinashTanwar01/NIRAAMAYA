

import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPill, faCalendarCheck, faTimesCircle } from '@fortawesome/free-solid-svg-icons';

const Calendar = ({ medicines }) => {
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const timesOfDay = ['Morning', 'Afternoon', 'Evening', 'Dinner'];

  const getMedicineSchedule = () => {
    const schedule = {};
    daysOfWeek.forEach(day => {
      schedule[day] = timesOfDay.reduce((acc, time) => {
        acc[time] = medicines
          .filter(med => med.days.includes(day) && med.times.includes(time))
          .map(med => `${med.name} (${med.dosage})`)
          .join(', ');
        return acc;
      }, {});
    });
    return schedule;
  };

  const schedule = getMedicineSchedule();

  return (
    <div className="mt-5 p-5 bg-gray-100 rounded-lg shadow-md overflow-x-auto">
      <div className="mb-4 flex items-center space-x-2">
        <FontAwesomeIcon icon={faCalendarCheck} className="text-blue-600 text-2xl" />
        <h2 className="text-2xl font-semibold text-gray-800">Medicine Schedule</h2>
      </div>
      <table className="w-full border-collapse text-gray-800">
        <thead>
          <tr>
            <th className="border px-4 py-2 bg-blue-600 text-white"></th>
            {daysOfWeek.map(day => (
              <th key={day} className="border px-4 py-2 bg-blue-700 text-white font-bold">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {timesOfDay.map(time => (
            <tr key={time} className="hover:bg-gray-200">
              <td className="border px-4 py-2 bg-gray-200 text-gray-800 font-bold flex items-center space-x-2">
                <FontAwesomeIcon icon={faPill} className="text-teal-600" />
                <span>{time}</span>
              </td>
              {daysOfWeek.map(day => (
                <td key={day} className="border px-4 py-2">
                  {schedule[day][time] || (
                    <span className="text-gray-400 italic">
                      <FontAwesomeIcon icon={faTimesCircle} className="text-red-500" /> Not Scheduled
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Calendar;
