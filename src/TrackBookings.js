import React, { useState,useEffect } from 'react';
import axios from 'axios';
import './TrackBookings.css'; // Updated CSS file for styling
import Header from './Header';

function TrackBookings() {
  const [bookingNumber, setBookingNumber] = useState('');
  const [bookingDetails, setBookingDetails] = useState(null);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Make a GET request to the backend with booking number
      const response = await axios.get(`http://localhost:3001/api/booking/${bookingNumber}`);
      setBookingDetails(response.data);
      setError(null);
    } catch (err) {
      setError('Booking not found');
      setBookingDetails(null);
    }
  };

  // Fetch profile data on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/admin/profile');
        if (!response.ok) throw new Error('Failed to fetch profile');
        const data = await response.json();
        setFormData(data);
      } catch (error) {
        showAlert('Failed to load profile data', 'danger');
      }
    };
    fetchProfile();
  }, []);

  return (
    <>
      <Header />
      <div className="track-booking-container">
        <div className="track-booking-form">
          <h1 className="header">Track Your Booking</h1>
          <p className="form-description">
            To track your booking, please enter your booking Number below and press the "Track" button. This was given to you on your receipt and in the confirmation email.
          </p>
          <form className="form-container" onSubmit={handleSubmit}>
            <label className="input-label">
              Order Number *
              <input
                type="text"
                value={bookingNumber}
                onChange={(e) => setBookingNumber(e.target.value)}
                required
                className="input-field"
                placeholder="Enter Booking Number"
              />
            </label>

            <button type="submit" className="submit-button">TRACK</button>
          </form>

          {error && <p className="error-message">{error}</p>}
        </div>

        {bookingDetails && (
          <div className="booking-details">
            <h2 className="details-header">Booking Details</h2>
            <div className="details-row">
              <strong>Booking Number:</strong>
              <span>{bookingDetails.booking_number}</span>
            </div>
            <div className="details-row">
              <strong>Full Name:</strong>
              <span>{bookingDetails.full_names}</span>
            </div>
            <div className="details-row">
              <strong>Phone:</strong>
              <span>{bookingDetails.phone}</span>
            </div>
            <div className="details-row">
              <strong>Email:</strong>
              <span>{bookingDetails.email}</span>
            </div>
            <div className="details-row">
              <strong>Driver Support:</strong>
              <span>{bookingDetails.driver_support}</span>
            </div>
            <div className="details-row">
              <strong>Purpose:</strong>
              <span>{bookingDetails.purpose}</span>
            </div>
            <div className="details-row">
              <strong>Car Price:</strong>
              <span>{bookingDetails.car_price}</span>
            </div>
            <div className="details-row">
              <strong>Status:</strong>
              <span>{bookingDetails.status}</span>
            </div>
            <div className="details-row">
              <strong>Response:</strong>
              <span>{bookingDetails.response}</span>
            </div>
            <div className="details-row">
              <strong>Fgs car rental services Contact</strong>
              <strong><span>{formData.phone}</span></strong>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default TrackBookings;
