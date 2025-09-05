import React from 'react';
import './contact.css'; // Your CSS file for custom styles
import { Icon } from '@iconify/react'; // For X (Twitter) icon
import { FaInstagram } from 'react-icons/fa';
import {
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhoneAlt,
  FaFacebookF,
  FaWhatsapp,
  FaLinkedinIn,
  FaYoutube,
  FaTiktok,
} from 'react-icons/fa';
import { FaTelegramPlane } from 'react-icons/fa';

import Header from './Header';

const Contact = () => {
  return (
    <>
      <Header />
      <div className="contact-page py-5">
        <h2 className="text-center fw-bold mb-5">Contact Informations</h2>

        <div className="container d-flex flex-column flex-md-row justify-content-around align-items-start gap-4 flex-wrap">
          {/* Location */}
          <div className="contact-card text-center p-4 shadow rounded bg-white">
            <div className="icon-box text-white rounded p-3 mx-auto mb-3">
              <FaMapMarkerAlt size={28} />
            </div>
            <h5 className="fw-bold">Our Location</h5>
            <p className="text-muted mb-1">Kigali Rwanda</p>
            <p className="text-muted">KN 3</p>
          </div>

          {/* Email */}
          <div className="contact-card text-center p-4 shadow rounded bg-white">
            <div className="icon-box text-white rounded p-3 mx-auto mb-3">
              <FaEnvelope size={28} />
            </div>
            <h5 className="fw-bold">Email Address</h5>
            <p className="text-muted mb-1">info@fgs.rw</p>
            <p className="text-muted">fgs@gmail.com</p>
          </div>

          {/* Phone */}
          <div className="contact-card text-center p-4 shadow rounded bg-white">
            <div className="icon-box text-white rounded p-3 mx-auto mb-3">
              <FaPhoneAlt size={28} />
            </div>
            <h5 className="fw-bold">Phone Number</h5>
            
            <p className="text-muted">(+250) 788 891 625 / (+250) 788 212 648 / (+250) 788 959 538</p>
          </div>

          {/* Social Media Cards */}
          {/* Facebook */}
          <a
            href="https://www.facebook.com/yourpage"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
            style={{ cursor: 'pointer', minWidth: '200px' }}
          >
            <div
              className="icon-box rounded p-3 mx-auto mb-3"
              style={{
                backgroundColor: '#3b5998',
                color: 'white',
                width: '56px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <FaFacebookF size={28} />
            </div>
            <h5 className="fw-bold" style={{ color: '#3b5998' }}>
              Facebook
            </h5>
            <p className="text-muted mb-1">Follow us on Facebook</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#3b5998' }}
            >
              https://www.facebook.com/yourpage
            </p>
          </a>

          {/* WhatsApp */}
          <a
            href="https://wa.me/250788891625"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
            style={{ cursor: 'pointer', minWidth: '200px' }}
          >
            <div
              className="icon-box rounded p-3 mx-auto mb-3"
              style={{
                backgroundColor: '#25D366',
                color: 'white',
                width: '56px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <FaWhatsapp size={28} />
            </div>
            <h5 className="fw-bold" style={{ color: '#25D366' }}>
              WhatsApp
            </h5>
            <p className="text-muted mb-1">Chat with us</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#25D366' }}
            >
              https://wa.me/250788891625
            </p>
          </a>

          {/* LinkedIn */}
          <a
            href="https://www.linkedin.com/company"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
            style={{ cursor: 'pointer', minWidth: '200px' }}
          >
            <div
              className="icon-box rounded p-3 mx-auto mb-3"
              style={{
                backgroundColor: '#0077b5',
                color: 'white',
                width: '56px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <FaLinkedinIn size={28} />
            </div>
            <h5 className="fw-bold" style={{ color: '#0077b5' }}>
              LinkedIn
            </h5>
            <p className="text-muted mb-1">Connect with us</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#0077b5' }}
            >
              https://www.linkedin.com/company
            </p>
          </a>

          {/* YouTube */}
          <a
            href="https://www.youtube.com/channel"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
            style={{ cursor: 'pointer', minWidth: '200px' }}
          >
            <div
              className="icon-box rounded p-3 mx-auto mb-3"
              style={{
                backgroundColor: '#FF0000',
                color: 'white',
                width: '56px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <FaYoutube size={28} />
            </div>
            <h5 className="fw-bold" style={{ color: '#FF0000' }}>
              YouTube
            </h5>
            <p className="text-muted mb-1">Subscribe to our channel</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#FF0000' }}
            >
              https://www.youtube.com/channel
            </p>
          </a>

          {/* TikTok */}
          <a
            href="https://www.tiktok.com/@yourprofile"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
            style={{ cursor: 'pointer', minWidth: '200px' }}
          >
            <div
              className="icon-box rounded p-3 mx-auto mb-3"
              style={{
                backgroundColor: '#000000',
                color: 'white',
                width: '56px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <FaTiktok size={28} />
            </div>
            <h5 className="fw-bold" style={{ color: '#000000' }}>
              TikTok
            </h5>
            <p className="text-muted mb-1">Follow us on TikTok</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#000000' }}
            >
              https://www.tiktok.com/@yourprofile
            </p>
          </a>

          {/* X (Twitter)
          <a
            href="https://x.com/yourhandle"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
            style={{ cursor: 'pointer', minWidth: '200px' }}
          >
            <div
              className="icon-box rounded p-3 mx-auto mb-3"
              style={{
                backgroundColor: '#1DA1F2',
                color: 'white',
                width: '56px',
                height: '56px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <Icon icon="tabler:brand-x" width="28" height="28" />
            </div>
            <h5 className="fw-bold" style={{ color: '#1DA1F2' }}>
              X (Twitter)
            </h5>
            <p className="text-muted mb-1">Follow us on X</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#1DA1F2' }}
            >
              https://x.com/yourhandle
            </p>
          </a> */}
        </div>
        <div className="container mt-5">
  <div className="row">
    {/* Left Column (Social Media + Subscribe) */}
    <div className="col-md-6 d-flex flex-column gap-4">
      {/* Social Media Cards in a Single Row */}
      <div className="d-flex justify-content-between">
        {/* Instagram Card */}
        <a
          href="https://instagram.com/yourprofile"
          target="_blank"
          rel="noopener noreferrer"
          className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
          style={{ cursor: 'pointer', flex: '1 1 45%' }} // Adjusted flex for equal spacing
        >
          <div className="icon-box rounded p-3 mx-auto mb-3"
            style={{
              background: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
              color: 'white',
              width: '56px',
              height: '56px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
            }}
          >
            <FaInstagram size={28} />
          </div>
          <h5 className="fw-bold" style={{ color: '#E1306C' }}>Instagram</h5>
          <p className="text-muted mb-1">Follow us on Instagram</p>
          <p className="text-break" style={{ fontSize: '0.85rem', color: '#E1306C' }}>
            https://instagram.com/yourprofile
          </p>
        </a>

        {/* Telegram Card */}
        <a
          href="https://t.me/yourusername"
          target="_blank"
          rel="noopener noreferrer"
          className="contact-card text-center p-4 shadow rounded bg-white text-decoration-none"
          style={{ cursor: 'pointer', flex: '1 1 45%' }} // Adjusted flex for equal spacing
        >
          <div className="icon-box rounded p-3 mx-auto mb-3"
            style={{
              backgroundColor: '#0088cc',
              color: 'white',
              width: '56px',
              height: '56px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
            }}
          >
           <Icon icon="tabler:brand-x" width="28" height="28" />
          </div>
          <h5 className="fw-bold" style={{ color: '#1DA1F2' }}>
              X (Twitter)
            </h5>
            <p className="text-muted mb-1">Follow us on X</p>
            <p
              className="text-break"
              style={{ fontSize: '0.85rem', color: '#1DA1F2' }}
            >
              https://x.com/yourhandle
            </p>
        </a>
      </div>

      {/* Subscribe Section (Full Width) */}
      <div className="subscribe-section text-white d-flex flex-column justify-content-between px-4 py-4 rounded" style={{ backgroundColor: '#E1306C', width: '100%' }}>
        <form className="d-flex flex-column gap-2">
          <input
            type="email"
            className="form-control"
            placeholder="Email Address"
            required
            style={{ borderRadius: '8px' }} // Rounded input
          />
          <button
            type="submit"
            className="subscribe-btn d-flex align-items-center justify-content-center gap-2 mt-2"
            style={{
              width: '100%',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: 'red',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#c00'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'red'}
          >
            <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'white', textTransform: 'uppercase' }}>
              SUBSCRIBE
            </span>
            <i className="bi bi-bell-fill bell-icon" style={{ color: 'white', fontSize: '1.4rem' }}></i>
          </button>
        </form>
      </div>
    </div>

    {/* Right Column - Contact Form with Increased Width */}
    <div className="col-md-6 d-flex flex-column" style={{ height: '100%'  }}>
      <div className="contact-form bg-white p-4 rounded shadow flex-grow-1" style={{ height: '100%',width:'600px', marginLeft:-10  }}>
        <h3 className="mb-4 fw-bold">Send us a message</h3>
        <form>
          <div className="d-flex gap-3 mb-3">
            {/* Left column with Name and Email */}
            <div style={{  gap: '1rem' }}>
              <div>
                <label htmlFor="name" className="form-label fw-semibold">Name</label>
                <input type="text" className="form-control" id="name" placeholder="Your name" required />
              </div>
              <div>
                <label htmlFor="email" className="form-label fw-semibold">Email</label>
                <input type="email" className="form-control" id="email" placeholder="Your email" required />
              </div>
            </div>

            {/* Right column with Message */}
            <div style={{ flex: 2 }}> {/* Increased flex for wider message area */}
              <label htmlFor="message" className="form-label fw-semibold">Message</label>
              <textarea className="form-control" id="message" rows="7" placeholder="Write your message" required style={{ height: '200px' }}></textarea>
            </div>
          </div>
          <button type="submit" className="btn btn-primary fw-bold" style={{ marginLeft: 'auto', borderRadius: '8px' }}>
            <i className="bi bi-send-fill"></i> Send Message
          </button>
        </form>
      </div>
    </div>
 

  


          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;
