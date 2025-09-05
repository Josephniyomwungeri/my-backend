import React, { useState, useEffect } from "react";
import {
  FaTachometerAlt, FaUserCog, FaUsers, FaCar, FaEnvelope, FaFacebookF,
  FaLinkedinIn, FaBullhorn, FaKey, FaSitemap, FaCogs, FaGoogle,FaNewspaper,FaRegCalendarAlt
} from 'react-icons/fa';
import {
  BsPerson, BsBuilding, BsGearFill
} from 'react-icons/bs';
import {
  MdListAlt, MdSettings
} from 'react-icons/md';
import {
  GiCarWheel, GiCarKey
} from 'react-icons/gi';
import {
  FiMenu
} from "react-icons/fi";
import {
  Link
} from "react-router-dom";
import "./AdminDashboard.css";
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import GlobalSearch from "./GlobalSearch";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [adminOpen, setAdminOpen] = useState(false);
  const [usersOpen, setusersOpen] = useState(false);
  const [newsOpen, setnewsOpen] = useState(false);
  // const [passengerOpen, setPassengerOpen] = useState(false);
  const [brandModelOpen, setBrandModelOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [carListingOpen, setCarListingOpen] = useState(false);
  const [rentalTransactionOpen, setRentalTransactionOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [adminName, setAdminName] = useState('');

  useEffect(() => {
    document.body.classList.add("hide-footer");
    return () => {
      document.body.classList.remove("hide-footer");
    };
  }, []);

  useEffect(() => {
    axios.get('http://localhost:3001/api/admin/profile')
      .then(res => {
        const { firstName, lastName } = res.data;
        setAdminName(`${firstName} ${lastName}`);
      })
      .catch(err => {
        console.error('Failed to fetch admin profile:', err);
        setAdminName('Administrator'); // fallback
      });
  }, []);
  
useEffect(() => {
  const isLoggedIn = localStorage.getItem('adminToken');
  if (!isLoggedIn) {
    navigate('/');
  }
}, []);



const handleLogout = () => {
  localStorage.removeItem('adminToken');
  navigate('/');
};

  return (
    <div className="d-flex vh-100 font-sans">
      {/* Sidebar */}
      <div className={`sidebar border-end ${sidebarVisible ? "" : "sidebar-hidden"}`}>
        <div className="sidebar-header fw-bold fs-4 p-3 text-white">
          <Link to="/admin-dashboard">
            <img src="/FGSWHITE.png" alt="FGS Logo" id="admin-logo-img" />
          </Link>
        </div>

        <nav className="nav flex-column px-2" style={{ backgroundColor: "#046333", color: "white" }}>
          <NavItem label="Dashboard" icon={<FaTachometerAlt />} to="/admin-dashboard" />

          {/* Dropdowns */}
          <DropdownSection
            isOpen={adminOpen}
            toggle={() => setAdminOpen(!adminOpen)}
            icon={<FaUserCog />}
            label="Admin"
            items={[
              { icon: <FaKey />, label: "Manage Profile", to: "/admin-profile-management" },
              // { icon: <FaCogs />, label: "Settings", to: "/admin-settings" },
              
            ]}
          />
          {/* Dropdowns */}
          <DropdownSection
            isOpen={usersOpen}
            toggle={() => setusersOpen(!usersOpen)}
            icon={<FaUserCog />}
            label="Passengers"
            items={[
              { icon: <FaKey />, label: "Manage Passengers", to: "/passenger-list" },
              // { icon: <FaCogs />, label: "Add Users", to: "/user-list" },
              
            ]}
          />

<Link
  to="/bookings-management"
  className="d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 text-white"
  style={{ textDecoration: "none", fontSize: 20 }}
>
  
  <GiCarKey /><span>Bookings</span>
</Link>


<DropdownSection
  isOpen={newsOpen}
  toggle={() => setnewsOpen(!newsOpen)}
  icon={<FaBullhorn />}  // Using bullhorn icon for news
  label="News"
  items={[
    
    { icon: <FaNewspaper />, label: "Manage News", to: "/manage-news" },
    // { icon: <FaUserCog />, label: "Add News", to: "/add-news" },
    
  ]}
/>


          <Link
            to="/advertisement-management"
            className="d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 text-white"
            style={{ textDecoration: "none", fontSize: 20 }}
          >
            <FaBullhorn />
            <span>Advertisement</span>
          </Link>

         

          <DropdownSection
            isOpen={brandModelOpen}
            toggle={() => setBrandModelOpen(!brandModelOpen)}
            icon={<GiCarWheel />}
            label="Car Brand"
            items={[
              { icon: <BsBuilding />, label: "Car Brand List", to: "/car-brand-management" },
             
            ]}
          />

          <DropdownSection
            isOpen={featuresOpen}
            toggle={() => setFeaturesOpen(!featuresOpen)}
            icon={<BsGearFill />}
            label="Featured Cars"
            items={[
              { icon: <MdListAlt />, label: "Featured Cars", to: "/featured-cars" },
              
            ]}
          />

          <DropdownSection
            isOpen={carListingOpen}
            toggle={() => setCarListingOpen(!carListingOpen)}
            icon={<MdListAlt />}
            label="Car Listing"
            items={[
          
              { icon: <FaCar />, label: "Manage Cars", to: "/cars-management" },
             
            ]}
          />

        

          <Link
            to="/settings"
            className="d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 text-white"
            style={{ fontSize: 20, textDecoration: "none" }}
          >
            <MdSettings />
            <span>Settings</span>
          </Link>
        </nav>
      </div>
     
      {/* Main content area */}
      <div className="flex-grow-1  overflow-auto" >
        {/* Header */}
        
        <div
    className="d-flex justify-content-between align-items-center border-bottom px-4 py-2 shadow-sm position-fixed w-100"
    style={{ top: 0, zIndex: 1000 }} id="maincontent"
  >
    {/* <div className="d-flex align-items-center gap-4">
      <FiMenu
        className="fs-4"
        style={{ cursor: "pointer" }}
        onClick={() => setSidebarVisible(!sidebarVisible)}
      />
    </div> */}

          <div
  className="d-flex align-items-center gap-3"
  style={{
    position: "fixed",
    top: "1px",
    right: "10px",
    zIndex: 1000,
    backgroundColor: "#fff",
    padding: "6px 10px",
    borderRadius: "8px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  }}
>
<GlobalSearch />

  <div class="dropdown">
  <div class="d-flex align-items-center gap-2 dropdown-toggle" data-bs-toggle="dropdown">
  Welcome
  <span className="small fw-medium">{adminName}</span>
  </div>
  <ul class="dropdown-menu">
    <li><a class="dropdown-item" href="admin-profile-management">Profile</a></li>
    <li><a class="dropdown-item" href="/settings">Settings</a></li>
    <li><hr class="dropdown-divider"></hr> </li>
    <li>
  <button className="dropdown-item" onClick={handleLogout}>
    Logout
  </button>
</li>

  </ul>
</div>





          </div>
        </div>

       

        {/* Main dashboard content */}
        <div className="p-4">
          {/* You can add other dashboard content here */}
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
    style={{ textDecoration: "none" }}
  >
    {icon && <span>{icon}</span>}
    <span>{label}</span>
  </Link>
);

const DropdownSection = ({ isOpen, toggle, icon, label, items }) => (
  <div>
    <div
      onClick={toggle}
      className={`d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 ${isOpen ? "fw-bold text-white" : "text-secondary"}`}
      style={{ cursor: "pointer" }}
    >
      <span style={{ color: "white", fontSize: 20 }}>{icon}</span>
      <span style={{ color: "white", fontSize: 20 }}>{label}</span>
    </div>
    {isOpen && (
      <div className="ms-4">
        {items.map(({ icon, label, to, onClick }, idx) =>
          onClick ? (
            <div
              key={idx}
              onClick={onClick}
              className="d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 text-white"
              style={{ cursor: "pointer" }}
            >
              {icon && <span>{icon}</span>}
              <span>{label}</span>
            </div>
          ) : (
            <DropdownItem key={idx} icon={icon} label={label} to={to} />
          )
        )}
      </div>
    )}
  </div>
);

const DropdownItem = ({ icon, label, to }) => (
  <Link
    to={to}
    className="d-flex align-items-center gap-2 px-3 py-2 rounded mb-1 text-white"
    style={{ textDecoration: "none" }}
  >
    {icon && <span>{icon}</span>}
    <span>{label}</span>
  </Link>
);


export default AdminDashboard;
