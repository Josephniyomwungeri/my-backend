import React, { useState } from 'react';
import Header from './Header';

const TourGuideRequestForm = () => {
    const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD

    const [formData, setFormData] = useState({
      fullName: '',
      email: '',
      phone: '',
      numberOfPeople: '1',        // ✅ Default to 1
      startDate: today,           // ✅ Default to today
      endDate: today,             // ✅ Default to today
      specialRequests: '',
    });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.numberOfPeople || formData.numberOfPeople < 1) 
      newErrors.numberOfPeople = 'Please enter a valid number of people';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (validateForm()) {
      setIsSubmitting(true);
  
      try {
        const response = await fetch('http://localhost:3001/api/tour-guide', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
  
        if (!response.ok) {
          throw new Error('Failed to submit form');
        }
  
        const result = await response.json();
        console.log('Submitted:', result);
  
        setSubmitted(true);
        setIsSubmitting(false);
      } catch (error) {
        console.error('Submission error:', error);
        alert('Something went wrong. Please try again.');
        setIsSubmitting(false);
      }
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      numberOfPeople: '1',
      startDate: today,
      endDate: today,
      specialRequests: '',
    });
  };

  return (
    <><Header/>
    <div className="form-container">
      <div className="form-header">
        <h2>Request a Tour Guide</h2>
        <p>Fill out the form below to book a professional tour guide for your trip</p>
      </div>

      <form onSubmit={handleSubmit} className="tour-guide-form" >
        <div className="form-grid">
          {/* Full Name */}
          <div className="form-group">
            <label htmlFor="fullName" className="form-label">
              Full Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              className={`form-control ${errors.fullName ? 'error' : ''}`}
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Your full name"
            />
            {errors.fullName && <span className="error-message">{errors.fullName}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className={`form-control ${errors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          {/* Phone Number */}
          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              className={`form-control ${errors.phone ? 'error' : ''}`}
              value={formData.phone}
              onChange={handleChange}
              placeholder="+123 456 7890"
              style={{ borderColor: "#8dc73f",borderWidth:2 }}/>
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>

          {/* Number of People */}
          <div className="form-group">
            <label htmlFor="numberOfPeople" className="form-label">
              Number of People <span className="required">*</span>
            </label>
            <input
              type="number"
              id="numberOfPeople"
              name="numberOfPeople"
              className={`form-control ${errors.numberOfPeople ? 'error' : ''}`}
              value={formData.numberOfPeople}
              onChange={handleChange}
              min="1"
              placeholder="e.g. 4"
              style={{ borderColor: "#8dc73f",borderWidth:2 }} />
            {errors.numberOfPeople && <span className="error-message">{errors.numberOfPeople}</span>}
          </div>

          {/* Start Date */}
          <div className="form-group">
            <label htmlFor="startDate" className="form-label">
              Tour Start Date <span className="required">*</span>
            </label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              min={today}
              className={`form-control ${errors.startDate ? 'error' : ''}`}
              value={formData.startDate}
              onChange={handleChange}
              style={{ borderColor: "#8dc73f",borderWidth:2 }} />
            {errors.startDate && <span className="error-message">{errors.startDate}</span>}
          </div>

          {/* End Date */}
          <div className="form-group">
            <label htmlFor="endDate" className="form-label">
              Tour End Date <span className="required">*</span>
            </label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              min={today}
              className={`form-control ${errors.endDate ? 'error' : ''}`}
              value={formData.endDate}
              onChange={handleChange}
              style={{ borderColor: "#8dc73f",borderWidth:2 }} />
            {errors.endDate && <span className="error-message">{errors.endDate}</span>}
          </div>
        </div>

        {/* Special Requests */}
        <div className="form-group full-width">
          <label htmlFor="specialRequests" className="form-label">Special Requests / Notes</label>
          <textarea
            id="specialRequests"
            name="specialRequests"
            className="form-control"
            value={formData.specialRequests}
            onChange={handleChange}
            rows="4"
            placeholder="Any specific needs, accessibility requirements, or special information we should know"
          />
        </div>

        {/* Submit Button */}
        <div className="form-actions">
          <button 
            type="submit" 
            className={`btn btn-success ${isSubmitting ? 'submitting' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                Processing...
              </>
            ) : (
              'Submit Request'
            )}
          </button>
        </div>
      </form>

      {/* Success Modal */}
      {submitted && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="success-animation">
              <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
                <path className="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
              </svg>
            </div>
            <h2>Thank You!</h2>
            <p>Your tour guide request has been submitted successfully. We will contact you shortly to confirm your booking.</p>
            <button 
              className="btn btn-primary" 
              onClick={resetForm}
            >
              Submit Another Request
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .form-container {
          max-width: 600px;
          margin: 2rem auto;
          padding: 2rem;
          background: white;
          border-radius: 12px;
          
          border: 2px solid #046333;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          position: relative;
        }
        
        .form-header {
          text-align: center;
          margin-bottom: 2rem;
        }
        
        .form-header h2 {
          color: #2c3e50;
          margin-bottom: 0.5rem;
          font-weight: 600;
        }
        
        .form-header p {
          color: #7f8c8d;
          margin: 0;
        }
        
        .tour-guide-form {
          width: 100%;
        }
        
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }
        
        .form-group {
          display: flex;
          flex-direction: column;
        }
        
        .full-width {
          grid-column: 1 / -1;
        }
        
        .form-label {
          font-weight: 500;
          margin-bottom: 0.5rem;
          color: #34495e;
        }
        
        .required {
          color: #e74c3c;
        }
        
        .form-control {
          padding: 0.75rem 1rem;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 1rem;
          transition: all 0.2s ease;
        }
        
        .form-control:focus {
          outline: none;
          border-color: #3498db;
          box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
        }
        
        .form-control.error {
          border-color: #e74c3c;
        }
        
        .error-message {
          color: #e74c3c;
          font-size: 0.85rem;
          margin-top: 0.25rem;
        }
        
        textarea.form-control {
          resize: vertical;
          min-height: 100px;
        }
        
        .form-actions {
          text-align: center;
          margin-top: 2rem;
        }
        
        .btn {
          padding: 0.875rem 2rem;
          border: none;
          border-radius: 6px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .btn-primary {
          background-color: #8dc73f;
          color: white;
        }
        
        .btn-primary:hover:not(:disabled) {
          background-color: #7cb331;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }
        
        .btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .submitting {
          position: relative;
        }
        
        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: spin 1s ease-in-out infinite;
          margin-right: 0.5rem;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 1rem;
        }
        
        .modal-content {
          background: white;
          padding: 2.5rem;
          border-radius: 12px;
          text-align: center;
          max-width: 500px;
          width: 100%;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          animation: modalFadeIn 0.3s ease-out;
        }
        
        @keyframes modalFadeIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .modal-content .success-animation {
          margin: 0 auto 1.5rem;
          width: 80px;
          height: 80px;
        }
        
        .modal-content .checkmark {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: block;
          stroke-width: 2;
          stroke: #4caf50;
          stroke-miterlimit: 10;
          box-shadow: 0 0 15px #4caf50;
          animation: fill .4s ease-in-out .4s forwards, scale .3s ease-in-out .9s both;
        }
        
        .modal-content h2 {
          color: #2c3e50;
          margin-bottom: 1rem;
          font-size: 1.8rem;
        }
        
        .modal-content p {
          color: #7f8c8d;
          margin-bottom: 2rem;
          line-height: 1.6;
          font-size: 1.1rem;
        }
        
        .checkmark__circle {
          stroke-dasharray: 166;
          stroke-dashoffset: 166;
          stroke-width: 2;
          stroke-miterlimit: 10;
          stroke: #4caf50;
          fill: none;
          animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
        }
        
        .checkmark__check {
          transform-origin: 50% 50%;
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
        }
        
        @keyframes stroke {
          100% { stroke-dashoffset: 0; }
        }
        
        @keyframes scale {
          0%, 100% { transform: none; }
          50% { transform: scale3d(1.1, 1.1, 1); }
        }
        
        @keyframes fill {
          100% { box-shadow: inset 0px 0px 0px 30px rgba(76, 175, 80, 0.1); }
        }
        
        /* Responsive design */
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
          
          .form-container {
            padding: 1.5rem;
            margin: 1rem;
          }
          
          .modal-content {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
    </>
  );
};

export default TourGuideRequestForm;