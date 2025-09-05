import React from 'react';
import "./adminpanel.css";
const TopBar = () => {
  return (
    <div className="topbar">
      <input type="text" placeholder="Search..." />
      <div className="profile">
        <img src="https://via.placeholder.com/40" alt="User" />
      </div>
    </div>
  );
};

export default TopBar;
