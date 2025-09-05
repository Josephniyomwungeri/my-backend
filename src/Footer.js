import React,{useState} from "react";
import {
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaArrowUp,
  FaYoutube,
  FaTiktok,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,FaInstagram
} from "react-icons/fa";
import { FaRobot } from "react-icons/fa"; // Robot icon
import "./Footer.css";
import { useLanguage } from './context/LanguageContext'; // ✅ language context
import { Icon } from '@iconify/react';

function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const { t } = useLanguage(); // ✅ translation function
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { from: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);

    // Basic chatbot logic
    const lower = input.toLowerCase();
    let reply = "I'm not sure how to help with that. Try asking about rentals, prices, or contact info.";
    
    // Greetings
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      reply = "Hello! 👋 How can I help you today?";
    }
    
    // Pricing
    else if (
      lower.includes("price") ||
      lower.includes("cost") ||
      lower.includes("how much") ||
      lower.includes("fee")
    ) {
      reply = "You can view our pricing at https://fgs.rw/pricing. Let me know what type of service you're interested in!";
    }
    
    // Car rental
    else if (
      lower.includes("rent") ||
      lower.includes("car") ||
      lower.includes("vehicle") ||
      lower.includes("book")
    ) {
      reply = "Yes, we offer affordable car rentals! 🚗 Visit https://fgs.rw/car-for-rental to see available cars or type 'contact' to speak with us.";
    }
    
    // Contact
    else if (
      lower.includes("contact") ||
      lower.includes("phone") ||
      lower.includes("email") ||
      lower.includes("call")
    ) {
      reply = "📞 You can call us at (+250) 788 891 625 or 📧 email us at info@fgs.rw. We're happy to help!";
    }
    
    // Location
    else if (lower.includes("location") || lower.includes("address") || lower.includes("where")) {
      reply = "We're located at KN 3, Kigali, Rwanda. 🗺️";
    }
    
    // Support / help
    else if (
      lower.includes("help") ||
      lower.includes("assist") ||
      lower.includes("support")
    ) {
      reply = "Sure! I'm here to help. You can ask about pricing, booking a car, or how to contact us.";
    }
    
    // About
    else if (
      lower.includes("about") ||
      lower.includes("fgs") ||
      lower.includes("company")
    ) {
      reply = "FGS is a trusted car rental service in Rwanda. Learn more at https://fgs.rw/aboutus.";
    }
    
    // Default fallback
    else {
      reply = "I'm not sure how to help with that. Try asking about rentals, pricing, or contact info.";
    }
    
    

    const botMsg = { from: "bot", text: reply };

    setTimeout(() => {
      setMessages((prev) => [...prev, botMsg]);
    }, 500);

    setInput("");
  };


  return (
    <footer className="footer">
      <div className="footer-content">

        {/* Logo Section */}
        <div className="footer-section">
          <h3>{t('poweredBy')}</h3>
          <img
            src="FGSWHITE.png"
            alt={t('logoAlt')}
            className="footer-logo"
            style={{ width: 200, height: 150 }}
          />
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h3>{t('quickLinks')}</h3>
          <ul>
            <li><a href="#">{t('ourTeam')}</a></li>
            <li><a href="pricing">{t('pricing')}</a></li>
            <li><a href="car-for-rental">{t('gallery')}</a></li>
            <li><a href="#">{t('faqs')}</a></li>
            <li><a href="#">{t('securityPolicy')}</a></li>
          </ul>
        </div>

        {/* About Us */}
        <div className="footer-section">
          <h3>{t('aboutUs')}</h3>
          <ul>
            <li><a href="aboutus">{t('ourHistory')}</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="footer-section">
          <h3>{t('contactInfo')}</h3>

          <p style={{ color: "white" }}>
            <FaMapMarkerAlt style={{ marginRight: "8px" }} />
            KN 3 (Kigali, Rwanda)
          </p>

          <p style={{ color: "white" }}>
            <FaPhoneAlt style={{ marginRight: "8px" }} />
            {t('phone')}:(+250) 788 891 625 / (+250) 788 212 648 / (+250) 788 959 538
          </p>

          <p style={{ color: "white" }}>
            <FaEnvelope style={{ marginRight: "8px" }} />
            <a
              href="mailto:info@fgs.rw"
              style={{ color: "white", textDecoration: "none" }}
            >
              info@fgs.rw
            </a>
          </p>
        </div>
      </div>

      {/* Bottom Credits */}
      <div className="footer-bottom" id="footer-bottom">
        <span className="developer-credit" style={{ marginLeft: 80 }}>
          © 2025 FGS Rental Car Services. {t('Rights Reserved')} | {t('Developed By')}{" "}
          <a
            href="https://www.santechrwanda.com/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <strong>SanTech Ltd</strong>
          </a>
        </span>
      </div>

      {/* Social Icons
      <div className="social-footer">
       
        {/* Scroll to Top */}
        {/* <button onClick={scrollToTop} className="scroll-to-top" aria-label="Scroll to top">
          <FaArrowUp />
        </button>
      </div> */}
       {/* Chatbot Button */}

       <div style={{ position: 'fixed', bottom: '70px', left: '25px', textAlign: 'center', zIndex: 999 }}>

  <a
    href="https://wa.me/250791196394"
    className="wame"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
  >
    <FaWhatsapp className="icon9" />
  </a>
</div>
<div style={{ position: 'fixed', bottom: '70px', right: '25px', textAlign: 'center', zIndex: 999 }}>
<div className="fire-text">{t('chatWithUs')}</div>


  <button
    className="chatbot-toggle"
    onClick={() => setShowChat(!showChat)}
    aria-label="Chatbot"
  >
    <FaRobot className="icon6" />
  </button>
</div>



        {/* Chatbot Window */}
      {showChat && (
        <div className="chatbot-box">
          <div className="chatbot-header">FGS Chatbot</div>
          <button className="chatbot-close-btn" onClick={() => setShowChat(false)} aria-label="Close Chatbot">
    ×
  </button>
          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.from}`}>
                {msg.text}
              </div>
            ))}
          </div>
          <div className="chatbot-input">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button onClick={handleSend}>Send</button>
          </div>
        </div>
      )}

     
    </footer>
  );
}

export default Footer;
