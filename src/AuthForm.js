import React, { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Modal } from "react-bootstrap";
import './Auth.css';
import { jwtDecode } from 'jwt-decode';




const AuthForm = ({ isModalOpen, closeModal }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
  });

  const navigate = useNavigate();
  const togglePassword = () => setShowPassword(!showPassword);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isSignUp) {
        // Sign Up
        const response = await axios.post('http://localhost:3001/api/passengers/register', {
          name: formData.name,
          email: formData.email,
          username: formData.username,
          password: formData.password,
        });

        alert("Registration successful! You can now log in.");
        setIsSignUp(false);
      } else {
        // Try Admin login
        try {
          const resAdmin = await axios.post('http://localhost:3001/api/admins/login', {
            email: formData.email,
            password: formData.password,
          });

          if (resAdmin.data?.role === 'SuperAdmin') {
            localStorage.setItem('adminToken', resAdmin.data.token);
            navigate('/admin-dashboard');
            return;
          }
        } catch {
         // Passenger login
const resPassenger = await axios.post('http://localhost:3001/api/passengers/login', {
  email: formData.email,
  password: formData.password,
});

if (resPassenger.data?.role === 'Passenger') {
  const decoded = jwtDecode(resPassenger.data.token);


  const passengerId = decoded.id;  // get user id from token payload
  const passengerName = decoded.name || resPassenger.data.name || ''; // fallback if name not in token

  localStorage.setItem('passengerId', passengerId);
  localStorage.setItem('passengerToken', resPassenger.data.token);
  localStorage.setItem('passengerName', passengerName);
  localStorage.setItem('passengerEmail', formData.email); // ✅ Use the entered email


  navigate('/passenger-dashboard');
  return;
}


          alert('Invalid credentials.');
        }
      }
    } catch (error) {
      console.error('Auth error:', error.response?.data || error.message);
      alert(error.response?.data?.error || 'Authentication failed.');
    }
  };

  return (
    <Modal show={isModalOpen} onHide={closeModal} centered aria-labelledby="authModalLabel">
      <div className="modal-header border-0">
        <h5 className="modal-title fw-bold" id="authModalLabel">{isSignUp ? "Sign Up" : "Login"}</h5>
        <button type="button" className="btn-close" onClick={closeModal} aria-label="Close"></button>
      </div>
      <Modal.Body>
        <div className="auth-card">
          <form onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    placeholder="Full Name"
                    onChange={handleChange}
                    required
                  />
                  <label htmlFor="name">Full Name</label>
                </div>

                <div className="form-floating mb-3">
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    placeholder="Username"
                    onChange={handleChange}
                    required
                  />
                  <label htmlFor="username">Username</label>
                </div>
              </>
            )}

            <div className="form-floating mb-3">
              <input
                type="email"
                className="form-control"
                id="email"
                placeholder="Email Address"
                onChange={handleChange}
                required
              />
              <label htmlFor="email">Email Address</label>
            </div>

            <div className="form-floating mb-3 position-relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                id="password"
                placeholder="Password"
                onChange={handleChange}
                required
              />
              <label htmlFor="password">Password</label>
              <span
                className="position-absolute eye-icon"
                onClick={togglePassword}
                style={{ right: '10px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button type="submit" className="btn btn-success w-100 mt-2">
              {isSignUp ? "Register" : "Login"}
            </button>
          </form>

          <p className="text-center mt-3 small text-muted">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <span className="text-primary" style={{ cursor: 'pointer' }} onClick={() => setIsSignUp(!isSignUp)}>
              {isSignUp ? "Login" : "Sign Up"}
            </span>
          </p>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default AuthForm;
