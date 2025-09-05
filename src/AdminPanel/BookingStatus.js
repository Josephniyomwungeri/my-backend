import React from 'react';
import "./adminpanel.css";

const BookingStatus = () => {
  return (
    <div className="booking-status">
      <h4>Booking Status</h4>
      <div className="status-circle">
        {/* You can use a chart here instead for better visuals */}
        <p>Hired (40%)</p>
        <p>Pending (60%)</p>
      </div>
    </div>
  );
};

export default BookingStatus;
