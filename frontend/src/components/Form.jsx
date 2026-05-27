import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPill, faCalendarDay, faClock } from '@fortawesome/free-solid-svg-icons';

const Form = ({ onGenerateCalendar }) => {
  const [diseases, setDiseases] = useState(['']);
  const [medicines, setMedicines] = useState([{
    name: '',
    days: [],
    times: [],
    dosage: ''
  }]);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const timesOfDay = ['Morning', 'Afternoon', 'Evening', 'Dinner'];

  const handleAddDisease = () => setDiseases([...diseases, '']);
  const handleDiseaseChange = (index, value) => {
    const newDiseases = [...diseases];
    newDiseases[index] = value;
    setDiseases(newDiseases);
  };

  const handleAddMedicine = () => setMedicines([...medicines, {
    name: '',
    days: [],
    times: [],
    dosage: ''
  }]);

  const handleMedicineChange = (index, field, value) => {
    const newMedicines = [...medicines];
    newMedicines[index][field] = value;
    setMedicines(newMedicines);
  };

  const toggleSelection = (index, category, item) => {
    const newMedicines = [...medicines];
    const selectedItems = newMedicines[index][category];
    if (selectedItems.includes(item)) {
      newMedicines[index][category] = selectedItems.filter(i => i !== item);
    } else {
      newMedicines[index][category] = [...selectedItems, item];
    }
    setMedicines(newMedicines);
  };

  return (
    <div className="mt-10 p-10 bg-gray-100 rounded-lg shadow-lg max-w-3xl mx-auto">
      <h2 className="text-4xl mb-6 text-teal-800 font-semibold flex items-center">
        <FontAwesomeIcon icon={faPill} className="mr-3" /> Prescription Form
      </h2>
      <div className="mb-8">
        <h3 className="text-2xl mb-4 text-teal-800 bg-teal-100 p-4 rounded-lg font-semibold flex items-center">
          <FontAwesomeIcon icon={faCalendarDay} className="mr-3" /> Disease(s)
        </h3>
        {diseases.map((disease, index) => (
          <div className="mb-5 flex flex-col" key={index}>
            <input
              type="text"
              value={disease}
              onChange={(e) => handleDiseaseChange(index, e.target.value)}
              placeholder="Enter disease"
              className="w-full p-4 mb-4 border border-gray-300 rounded-lg text-gray-800"
            />
            {index === diseases.length - 1 && (
              <button
                type="button"
                onClick={handleAddDisease}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center"
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2" /> Add More Disease
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="mb-8">
        <h3 className="text-2xl mb-4 text-teal-800 bg-teal-100 p-4 rounded-lg font-semibold flex items-center">
          <FontAwesomeIcon icon={faPill} className="mr-3" /> Medicine(s)
        </h3>
        {medicines.map((medicine, index) => (
          <div className="mb-5 flex flex-col" key={index}>
            <input
              type="text"
              value={medicine.name}
              onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
              placeholder="Medicine Name"
              className="w-full p-4 mb-4 border border-gray-300 rounded-lg text-gray-800"
            />
            <input
              type="text"
              value={medicine.dosage}
              onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
              placeholder="Dosage"
              className="w-full p-4 mb-4 border border-gray-300 rounded-lg text-gray-800"
            />
            <div className="mb-4 flex flex-wrap">
              <h4 className="w-full text-xl mb-3 text-teal-800 font-semibold flex items-center">
                <FontAwesomeIcon icon={faCalendarDay} className="mr-3" /> Select Days
              </h4>
              {daysOfWeek.map(day => (
                <button
                  key={day}
                  className={`mx-2 mb-2 px-4 py-2 border rounded-lg ${medicine.days.includes(day) ? 'bg-teal-700 text-white' : 'bg-white text-teal-700 border-teal-700'} hover:bg-teal-800 hover:text-white`}
                  onClick={() => toggleSelection(index, 'days', day)}
                >
                  {day}
                </button>
              ))}
            </div>
            <div className="mb-4 flex flex-wrap">
              <h4 className="w-full text-xl mb-3 text-teal-800 font-semibold flex items-center">
                <FontAwesomeIcon icon={faClock} className="mr-3" /> Select Times
              </h4>
              {timesOfDay.map(time => (
                <button
                  key={time}
                  className={`mx-2 mb-2 px-4 py-2 border rounded-lg ${medicine.times.includes(time) ? 'bg-teal-700 text-white' : 'bg-white text-teal-700 border-teal-700'} hover:bg-teal-800 hover:text-white`}
                  onClick={() => toggleSelection(index, 'times', time)}
                >
                  {time}
                </button>
              ))}
            </div>
            {index === medicines.length - 1 && (
              <button
                type="button"
                onClick={handleAddMedicine}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center"
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2" /> Add More Medicine
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onGenerateCalendar(medicines)}
        className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-800 flex items-center"
      >
        <FontAwesomeIcon icon={faCalendarDay} className="mr-2" /> Generate Medicine Calendar
      </button>
    </div>
  );
};

export default Form;
