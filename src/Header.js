import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import LanguageSelector from './components/LanguageSelector';
import { useLanguage } from './context/LanguageContext';  // import hook here

import { Icon } from '@iconify/react';
import {
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaSearch,
  FaRegClock,
  FaYoutube,
  FaTiktok,
  FaWhatsapp,
  FaInstagram
} from "react-icons/fa";


import SearchModal from "./SearchModel";
import "./Home.css";
import AuthForm from './AuthForm'; // Import AuthForm
import ContactInfo from "./ContactInfo";

const Header = () => {
  const { t } = useLanguage();  // get translation function
  const [openDropdown, setOpenDropdown] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

 


 


 const menuItems = [
  { to: "/", labelKey: "home" },
  { to: "/aboutus", labelKey: "aboutUs" },
  { to: "/car-for-rental", labelKey: "carForRental" },

  // Other Services dropdown
  {
    labelKey: "otherServices",
    subItems: [
      { to: "/driver-support", labelKey: "driverSupport" },
      { to: "/tour-guide", labelKey: "tourGuide" },
    ],
  },
  { to: "/track-bookings", labelKey: "trackYourBookings" },
  { to: "/news", labelKey: "news" },


  { to: "/contact", labelKey: "contactUs" },
];


  const navigate = useNavigate();
  const location = useLocation();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // State for Auth/Login modal
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Open/close handlers for Search modal
  const openSearchModal = () => setIsSearchModalOpen(true);
  const closeSearchModal = () => setIsSearchModalOpen(false);
  
  // Open/close handlers for Auth modal
  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);
  
  const [isSticky, setIsSticky] = useState(false);

  const handleBookingClick = () => {
    if (location.pathname === "/") {
      window.dispatchEvent(new CustomEvent("scrollToBooking"));
    } else {
      sessionStorage.setItem("scrollToBooking", "true");
      navigate("/");
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [isCollapsed, setIsCollapsed] = useState(true);
 

  const handleLinkClick = () => {
    if (!isCollapsed) setIsCollapsed(true);
  };



  return (
    <>
      <div>
        
      <nav className="navbar navbar-expand-md navbar-dark" style={{ backgroundColor: '#8dc73f' }}>
      <div className="container-fluid">
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#topBarContent"
          aria-controls="topBarContent"
          aria-expanded={!isCollapsed}
          aria-label="Toggle navigation"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`collapse navbar-collapse justify-content-between align-items-center ${!isCollapsed ? 'show' : ''}`}
          id="topBarContent"
        >
           {/* // Clock Section */}
    <div className="d-flex align-items-center mb-2 mb-md-0" style={{ fontSize: 18, color:"white" }}>
      <FaRegClock className="me-2" />
      <span>{t('workingHours')}</span>

    </div>

          {/* Contact Info */}
          <ContactInfo />

          {/* Social + Language + Login */}
          <div className="d-flex align-items-center flex-wrap justify-content-center gap-2">
          <span style={{color:"white"}}>{t('VisitUson')}</span>
           
            <div className="d-flex flex-wrap align-items-center gap-2 social-icons">
              {/* Social Icons */}
              <div className="tooltip-wrapper" style={{ color: '#1877F2' }}>
                <a href="#" aria-label="Facebook" onClick={handleLinkClick}>
                  <FaFacebookF />
                </a>
                <span className="tooltip-text">Facebook</span>
              </div>
              <div className="tooltip-wrapper" style={{ color: '#010203FF' }}>
                <a href="#" aria-label="X (Twitter)" onClick={handleLinkClick}>
                  <Icon icon="tabler:brand-x" style={{ fontSize: '1.25rem' }} />
                </a>
                <span className="tooltip-text">X (formerly Twitter)</span>
              </div>
              <div className="tooltip-wrapper" style={{ color: '#0A66C2' }}>
                <a href="#" aria-label="LinkedIn" onClick={handleLinkClick}>
                  <FaLinkedinIn />
                </a>
                <span className="tooltip-text">LinkedIn</span>
              </div>
              <div className="tooltip-wrapper" style={{ color: '#FF0000' }}>
                <a href="#" aria-label="YouTube" onClick={handleLinkClick}>
                  <FaYoutube />
                </a>
                <span className="tooltip-text">YouTube</span>
              </div>
              <div className="tooltip-wrapper" style={{ color: '#F2F2F2FF' }}>
                <a
                  href="https://wa.me/250791196394"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  onClick={handleLinkClick}
                >
                  <FaWhatsapp />
                </a>
                <span className="tooltip-text">WhatsApp</span>
              </div>
              <div className="tooltip-wrapper" style={{ color: '#E4405F' }}>
                <a href="#" aria-label="Instagram" onClick={handleLinkClick}>
                  <FaInstagram />
                </a>
                <span className="tooltip-text">Instagram</span>
              </div>
            </div>

            <div className="ms-2">
              <LanguageSelector />
            </div>

            <div className="ms-2">
              <button
                onClick={() => {
                  openAuthModal();
                  handleLinkClick();
                }}
                className="btn btn-success btn-md"
              >
                {t('Login')}
              </button>
            </div>

            <AuthForm isModalOpen={isAuthModalOpen} closeModal={closeAuthModal} />
          </div>
        </div>
      </div>
    </nav>
        {/* Main Header */}
        <header
          className="py-3 px-4 d-flex align-items-center justify-content-between shadow-sm"
          style={{
            position: isSticky ? "fixed" : "relative",
            top: isSticky ? 0 : "auto",
            left: 0,
            width: "100%",
            zIndex: 1000,
            backgroundColor: "#046333",
            transition: "all 0.3s ease",
          }}
        >
          <Link to="/">
            <img
              src="/FGSWHITE.png"
              alt={t('logoAlt', { defaultValue: 'FGS Logo' })}
              style={{ height: "60px", width: "100px" }}
            />
          </Link>
          {/* Hamburger Menu Button (only visible on small screens) */}
<button className="navbar-toggler d-md-none" onClick={toggleMobileMenu}>
  <span className="navbar-toggler-icon"></span>
</button>


          <nav className="d-none d-md-flex">

            
          <ul className="nav align-items-center">
  {menuItems.map((item, index) => {
    if (item.subItems) {
      // Dropdown menu
      return (
        <li
          key={index}
          className="nav-item dropdown"
          onMouseEnter={() => setOpenDropdown(index)}
          onMouseLeave={() => setOpenDropdown(null)}
          style={{ position: "relative" }}
        >
          <span
            className="nav-link dropdown-toggle px-3"
            role="button"
            aria-haspopup="true"
            aria-expanded={openDropdown === index}
            style={{ color: "white", fontSize: 20, cursor: "pointer" }}
            onClick={() =>
              setOpenDropdown(openDropdown === index ? null : index)
            }
          >
            {t(item.labelKey)}
          </span>

          {openDropdown === index && (
            <ul
              className="dropdown-menu show"
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                backgroundColor: "#046333",
                border: "none",
                minWidth: "180px",
                padding: "0.5rem 0",
                zIndex: 1050,
              }}
            >
              {item.subItems.map((subItem, subIndex) => (
                <li key={subIndex}>
                <Link
    to={subItem.to}
    className="dropdown-item"
    style={{
      color: "white",
      fontSize: 20,
      padding: "0.5rem 1rem",
      display: "block",
      textDecoration: "none",
      backgroundColor: hoveredIndex === subIndex ? "#8dc73f" : "transparent",
      transition: "background-color 0.3s ease",
    }}
    onClick={() => setOpenDropdown(null)}
    onMouseEnter={() => setHoveredIndex(subIndex)}
    onMouseLeave={() => setHoveredIndex(null)}
  >
    {t(subItem.labelKey)}
  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      );
    }

    // Normal menu item
    return (
      <li className="nav-item" key={index}>
        <Link
          to={item.to}
          className={`nav-link px-3 ${
            location.pathname === item.to ? "active" : ""
          }`}
          style={{
            color: "white",
            fontSize: 20,
            fontFamily: "Arial, Helvetica, sans-serif",
          }}
        >
          {t(item.labelKey)}
        </Link>
      </li>
    );
  })}
</ul>

          </nav>

          {isMobileMenuOpen && (
  <div className="mobile-menu d-md-none">
    <ul className="nav flex-column">
      {menuItems.map((item, index) => (
        item.subItems ? (
          <li key={index}>
            <span className="nav-link" style={{ color: 'white' }}>
              {t(item.labelKey)}
            </span>
            <ul className="ps-3">
              {item.subItems.map((subItem, subIndex) => (
                <li key={subIndex}>
                  <Link
                    to={subItem.to}
                    className="nav-link"
                    style={{ color: 'white' }}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t(subItem.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ) : (
          <li key={index}>
            <Link
              to={item.to}
              className="nav-link"
              style={{ color: 'white' }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {t(item.labelKey)}
            </Link>
          </li>
        )
      ))}
    </ul>
  </div>
)}


          <FaSearch
  className="me-2"
  style={{ fontSize: 20, cursor: "pointer" }}
  onClick={openSearchModal}
  id="s1"
/>
<SearchModal isOpen={isSearchModalOpen} onClose={closeSearchModal} />

          <div
            className="d-flex align-items-center"
            style={{ cursor: "pointer" }}
          >
            <button
              className="btn custom-booking-btn"
              id="btn1"
              onClick={handleBookingClick}
            >
              {t('booking')}
            </button>
          </div>
        </header>
      </div>
    </>
  );
};

export default Header;
