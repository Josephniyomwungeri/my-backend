import React from 'react';
import { FaTachometerAlt, FaDollarSign, FaCar, FaCalendarAlt, FaWrench, FaUser } from 'react-icons/fa';
import "./adminpanel.css";
const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2 className="logo">HashStudioz</h2>
      <ul>
        <li><FaTachometerAlt /> Dashboard</li>
        <li><FaDollarSign /> Earnings</li>
        <li><FaCar /> Cars List</li>
        <li><FaCalendarAlt /> Booking</li>
        <li><FaCalendarAlt /> Schedule</li>
        <li><FaWrench /> Maintenance</li>
        <li><FaUser /> Profile</li>
      </ul>
    </div>
  );
};

export default Sidebar;
