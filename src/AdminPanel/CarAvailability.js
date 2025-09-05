import React from 'react';
import "./adminpanel.css";

const CarAvailability = () => {
  return (
    <div className="car-availability">
      <h4>Car Availability</h4>
      <select><option>Car Number</option></select>
      <input type="date" defaultValue="2025-01-20" />
      <input type="time" defaultValue="10:00" />
      <button>Check</button>
    </div>
  );
};

export default CarAvailability;
