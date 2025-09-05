import React, { useState, useEffect } from "react";
import {
  FaTachometerAlt, FaUser, FaEnvelope, FaBullhorn, FaRegCalendarAlt, FaBars, FaTimes
} from 'react-icons/fa';
import { GiCarKey } from 'react-icons/gi';
import { MdSettings } from 'react-icons/md';
import { Link, useNavigate } from "react-router-dom";
import "./PassengerDashboard.css";

const PassengerDashboard = () => {
  const navigate = useNavigate();
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [passengerName, setPassengerName] = useState('');
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    document.body.classList.add("hide-footer");
    return () => {
      document.body.classList.remove("hide-footer");
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('passengerToken');
    const name = localStorage.getItem('passengerName');

    if (!token) {
      navigate('/');
    } else {
      setPassengerName(name || "Passenger");
    }
  }, [navigate]);

  // Update windowWidth on resize
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Hide sidebar by default on mobile/tablet (< 768px)
  useEffect(() => {
    if (windowWidth < 768) {
      setSidebarVisible(false);
    } else {
      setSidebarVisible(true);
    }
  }, [windowWidth]);

  const handleLogout = () => {
    localStorage.removeItem('passengerToken');
    localStorage.removeItem('passengerName');
    navigate('/');
  };

  return (
    <div className="d-flex vh-100 font-sans">
      {/* Sidebar */}
      <div className={`sidebar border-end ${sidebarVisible ? "sidebar-visible" : "sidebar-hidden"}`}>
        <div className="sidebar-header fw-bold fs-4 p-3 text-white d-flex justify-content-between align-items-center">
          <Link to="/passenger-dashboard">
            <img src="/FGSWHITE.png" alt="FGS Logo" id="admin-logo-img" />
          </Link>
          {/* Close button visible only on mobile */}
          {windowWidth < 768 && (
            <button className="btn btn-link text-white fs-4" onClick={() => setSidebarVisible(false)}>
              <FaTimes />
            </button>
          )}
        </div>

        <nav className="nav flex-column px-2" style={{ backgroundColor: "#046333", color: "white" }}>
          <NavItem icon={<FaTachometerAlt />} label="Dashboard" to="/passenger-dashboard" />
          <NavItem icon={<FaUser />} label="My Profile" to="/passenger-profile" />
          <NavItem icon={<GiCarKey />} label="My Bookings" to="/passenger-bookings" />
          <NavItem icon={<FaBullhorn />} label="News & Offers" to="/news-offers" />
          <NavItem icon={<FaEnvelope />} label="Support" to="/support" />
          
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 overflow-auto">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center border-bottom px-4 py-2 shadow-sm position-fixed w-100" style={{ top: 0, zIndex: 1100 }} id="maincontent">

          {/* Hamburger menu toggle visible only on mobile */}
          {windowWidth < 768 && (
            <button
              className="btn btn-link fs-4"
              onClick={() => setSidebarVisible(true)}
              style={{ color: '#046333' }}
            >
              <FaBars />
            </button>
          )}

          <div
            className="d-flex align-items-center gap-3"
            style={{
              position: "fixed",
              top: "1px",
              right: "10px",
              zIndex: 1100,
              backgroundColor: "#fff",
              padding: "6px 10px",
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            }}
          >
            <div className="dropdown">
            <div
  className="d-flex align-items-center gap-2 dropdown-toggle"
  data-bs-toggle="dropdown"
  style={{
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '100%',  // full width but no wrapping
  }}
>
  Welcome{' '}
  <span
    className="small fw-medium"
    style={{
      maxWidth: '190px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      display: 'inline-block',
      verticalAlign: 'bottom',
    }}
  >
    {passengerName}
  </span>
</div>

              <ul className="dropdown-menu">
                <li><Link className="dropdown-item" to="/passenger-profile">Profile</Link></li>
                <li><Link className="dropdown-item" to="/settings">Settings</Link></li>
                <li><hr className="dropdown-divider" /></li>
                <li><button className="dropdown-item" onClick={handleLogout}>Logout</button></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="container pt-4" style={{ marginTop: '70px', maxWidth: '100%' }}>
  <h4 className="fs-4">Hello, {passengerName}! 👋</h4>
  <p className="fs-6">Welcome to your dashboard. 🚗</p>
</div>



        {/* Footer */}
        <div
          className="text-center py-3"
          style={{
            position: "fixed",
            bottom: -17,
            width: "100%",
            zIndex: 1000,
          }}
          id="dev"
        >
          <div className="developer-credit" style={{ width: '100%', textAlign: 'center', marginTop: '30px' }}>
            <img
              src="imigongo.jpg"
              alt="Imigongo Decoration"
              style={{
                width: '100%',
                maxWidth: '2000px',
                height: '12px',
                display: 'block',
                marginLeft: '-1px',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const NavItem = ({ icon, label, to }) => (
  <Link
    to={to}
    className="d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 text-white"
    style={{ textDecoration: "none", fontSize: 18 }}
  >
    {icon}
    <span>{label}</span>
  </Link>
);

export default PassengerDashboard;
