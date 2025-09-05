import React,{ useState,useEffect, useRef } from "react";
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaSearch,FaFire, FaMapMarkerAlt,  FaUserFriends,FaUsers, FaDoorOpen, FaGasPump, FaRegClock,FaTags, FaRegNewspaper, FaHandshake, FaCalendarAlt, FaHistory } from "react-icons/fa";
import "./Home.css"; // Your CSS file
import { Link, useNavigate } from "react-router-dom";
import AuthForm from "./AuthForm"; // adjust path as needed
import { Modal } from "react-bootstrap"; // make sure react-bootstrap is installed
import Header from "./Header";
import {  FaExchangeAlt, FaUser, FaCar,FaEye,FaCogs } from "react-icons/fa";
import {  Button, Form, Row, Col, Carousel } from 'react-bootstrap';
import BookingForm from "./BookingForm";
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';  // Import Bootstrap JS
import LanguageSelector from './components/LanguageSelector';
import { useLanguage } from './context/LanguageContext';  // import hook here
import translations from './i18n/translations';
import TypingText from './TypingText'; // Adjust the path as needed
import LocationText from "./TypingText";
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";






const Home = () => {


  
  

  const [showTooltip, setShowTooltip] = useState(false);
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [textOpacity, setTextOpacity] = useState(1);
  const [seatOptions, setSeatOptions] = useState([]);
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [carList, setCarList] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentIndexes, setCurrentIndexes] = useState([]);
 
  const [purpose, setPurpose] = useState("");
  const [customPurpose, setCustomPurpose] = useState("");
  const [to, setTo] = useState("");
  const [driverSupport, setDriverSupport] = useState("");
  const [estimatedTotal, setEstimatedTotal] = useState(0);
  const [days, setDays] = useState(0);
  
  const STORAGE_KEY = "bookingFormData";

  const [travelers, setTravelers] = useState(1);
  
  const formatDate = (date) => {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); // Adjust for timezone
    return d.toISOString().slice(0, 16); // Format to 'YYYY-MM-DDTHH:mm'
  };

  useEffect(() => {
    const today = formatDate(new Date());
    setDepartureDate(today);
    setReturnDate(today); // Set return date to today initially
  }, []);


  
  const saveToLocalStorage = (key, value) => {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    const updated = { ...existing, [key]: value };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };
  
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      if (saved.purpose) setPurpose(saved.purpose);
      if (saved.customPurpose) setCustomPurpose(saved.customPurpose);
      if (saved.driverSupport) setDriverSupport(saved.driverSupport);
      if (saved.selectedProvince) setSelectedProvince(saved.selectedProvince);
      if (saved.selectedBrand) setSelectedBrand(saved.selectedBrand);
      if (saved.departureDate) setDepartureDate(saved.departureDate);
      if (saved.returnDate) setReturnDate(saved.returnDate);
      if (saved.travelers) setTravelers(Number(saved.travelers));
    }
  }, []);
  

  const handleDepartDateChange = (e) => {
    const value = e.target.value;
    setDepartureDate(value);
    saveToLocalStorage("departureDate", value);
  };
  
  

  const handleReturnDateChange = (e) => {
    const value = e.target.value;
    setReturnDate(value);
    saveToLocalStorage("returnDate", value);
  };
  
   

  const images = {
    mice: "/landCruser.jpg",
    rental: "/toyota-landcruser.jpg",
    sales: "/mitsubish pajero sprot.jpg",
    tours: "/tour.jpg",
    hotels: "/hotel.jpg"
  };
  

  const serviceKeys = ['mice', 'rental', 'sales', 'tours', 'hotels'];
  
  
    const settings = {
      dots: true,
      infinite: true,
      speed: 700,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
    };
  
  
  const { language } = useLanguage(); // from your context
 
 
  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const response = await axios.get("http://localhost:3001/api/displayed/advertisements");
        setSlides(response.data);
      } catch (error) {
        console.error("Failed to fetch advertisements:", error);
      }
    };

    fetchSlides();
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;

    const interval = setInterval(() => {
      // Start fade out text
      setTextOpacity(0);

      setTimeout(() => {
        // Change slide after fade out
        setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
        // Fade in text
        setTextOpacity(1);
      }, 500); // fade out duration (ms)

    }, 3000); // total time per slide

    return () => clearInterval(interval);
  }, [slides]);

  const textFadeStyle = {
    opacity: textOpacity,
    transition: "opacity 0.5s ease-in-out",
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const allData = {
      purpose,
      customPurpose,
      driverSupport,
      selectedProvince,
      selectedBrand,
      departureDate,
      returnDate,
      travelers,
    };
  
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
    // Redirect with query param passengers=travelers
    navigate(`/car-for-rental?seats=${travelers}`);
  };


   // Initialize Bootstrap tooltips after component mounts
   useEffect(() => {
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
      new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Clean up tooltips on unmount
    return () => {
      tooltipTriggerList.forEach(tooltipTriggerEl => {
        const tooltip = bootstrap.Tooltip.getInstance(tooltipTriggerEl);
        if (tooltip) {
          tooltip.dispose();
        }
      });
    };
  }, []);
  
  
  const [newsList, setNewsList] = useState([]);
  const [activeItem, setActiveItem] = useState(null);
  const [updateIndexes, setUpdateIndexes] = useState({
    past: 0,
    upcoming: 0,
    partners: 0,
    general: 0
  });
  const [paused, setPaused] = useState({
    past: false,
    upcoming: false,
    partners: false,
    general: false
  });

  useEffect(() => {
    fetch('http://localhost:3001/cars')
      .then(res => res.json())
      .then(data => {
        const uniqueSeats = [...new Set(data.map(car => car.seats))];
        const sortedSeats = uniqueSeats.sort((a, b) => a - b);
        setSeatOptions(sortedSeats);
      })
      .catch(err => console.error("Failed to fetch seats:", err));
  }, []);
  

  // Fetch news data from the API
  useEffect(() => {
    axios.get('http://localhost:3001/api/news')
      .then((response) => {
        setNewsList(response.data);
      })
      .catch((error) => {
        console.error('Error fetching news:', error);
      });
  }, []);

  // Categorize news data based on category
  const categorizedNews = {
    pastExperience: newsList.filter((news) => news.category === 'past_experience'),
    upcomingEvents: newsList.filter((news) => news.category === 'upcoming_event'),
    partners: newsList.filter((news) => news.category === 'partner'),
    generalNews: newsList.filter((news) => news.category === 'general_news')
  };

  // Auto-transition logic for the cards
  useEffect(() => {
    const interval = setInterval(() => {
      setUpdateIndexes((prev) => ({
        past: paused.past ? prev.past : (prev.past + 1) % categorizedNews.pastExperience.length,
        upcoming: paused.upcoming ? prev.upcoming : (prev.upcoming + 1) % categorizedNews.upcomingEvents.length,
        partners: paused.partners ? prev.partners : (prev.partners + 1) % categorizedNews.partners.length,
        general: paused.general ? prev.general : (prev.general + 1) % categorizedNews.generalNews.length
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [paused, categorizedNews]);


  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [selectedProvinces, setSelectedProvinces] = useState([]);
  const [saveOption, setSaveOption] = useState(false);


  const [provinces, setProvinces] = useState([]);

  useEffect(() => {
    if (showDriverModal) {
      axios.get('http://localhost:3001/api/driver-details')
        .then(res => {
          setProvinces(res.data);
        })
        .catch(err => {
          console.error('Failed to fetch driver details:', err);
        });
    }
  }, [showDriverModal]);


  const handleDriverSupportChange = (e) => {
    const value = e.target.value;
    setDriverSupport(value);
    saveToLocalStorage("driverSupport", value);
    if (value === "Need driver") {
      setShowDriverModal(true);
    }
  };
  
  
  

  const handleRent = (car) => {
    setSelectedCar(car);
    setShowModal(true);
  };
 
  const handleRentNow = (car) => {
    setSelectedCarForBooking(car);
    setShowBookingModal(true);
    handleClose(); // Close the car details modal
  };
  

  const handleClose = () => {
    setShowModal(false);
    setSelectedCar(null);
  };
    

  const toggleProvince = (label) => {
    setSelectedProvinces((prev) =>
      prev.includes(label) ? prev.filter((p) => p !== label) : [...prev, label]
    );
  };



  const getCalculatedTotal = () => {
    if (!selectedCar || !departureDate || !returnDate) return 0;
  
    const start = new Date(departureDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    setDays(diffDays);
  
    const carCost = selectedCar.price * diffDays;
  
    let driverCost = 0;
    if (driverSupport === "Need driver" && selectedDrivers.length > 0) {
      driverCost = selectedDrivers.reduce((total, { province, brand }) => {
        const match = provinces.find(
          (p) => p.province === province && p.brand === brand
        );
        return total + (match ? parseInt(match.price_per_day) * diffDays : 0);
      }, 0);
    }
  
    return carCost + driverCost;
  };
  

// For UI display
useEffect(() => {
const total = getCalculatedTotal();
setEstimatedTotal(total);
}, [selectedCar, driverSupport, selectedDrivers, departureDate, returnDate]);

  const handleModalClose = () => setShowDriverModal(false);
  const handleModalContinue = () => {
    if (selectedProvince && selectedBrand) {
      const alreadySelected = selectedDrivers.find(
        (d) => d.province === selectedProvince && d.brand === selectedBrand
      );
      if (!alreadySelected) {
        setSelectedDrivers([...selectedDrivers, { province: selectedProvince, brand: selectedBrand }]);
      }
      handleModalClose();
      setSelectedProvince(""); // Reset dropdown
      setSelectedBrand("");
    }
  };
  
    

  
  const [carTypes, setCarTypes] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3001/api/cars')
      .then(res => setCarTypes(res.data))
      .catch(err => console.error(err));
  }, []);


  
  
    const navigate = useNavigate();
  
    const handleCardClick = (brand) => {
      navigate(`/car-for-rental?brand=${encodeURIComponent(brand)}`);
    };
    

  



useEffect(() => {
  // Fetch featured cars from backend API
  const fetchCars = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/featured_cars');
      setCarList(response.data);
      setCurrentIndexes(response.data.map(() => 0)); // Initialize indexes to 0
      setPaused({ past: false, upcoming: false, partners: false }); // Adjust keys as needed
    } catch (error) {
      console.error('Failed to fetch featured cars:', error);
    }
  };
  fetchCars();
}, []);


useEffect(() => {
  const interval = setInterval(() => {
    setCurrentIndexes((prev) =>
      prev.map((idx, i) =>
        paused[i] ? idx : (idx + 1) % (carList[i]?.images?.length || 1)
      )
    );
  }, 10000);

  return () => clearInterval(interval);
}, [paused, carList]);

const handleMouseEnter = (index) => {
  setPaused((prev) => ({ ...prev, [index]: true }));
  setShowTooltip(true);  // Show tooltip when hovering
};

const handleMouseLeave = (index) => {
  setPaused((prev) => ({ ...prev, [index]: false }));
  setShowTooltip(false);  // Show tooltip when hovering


};



  



  const swapLocations = (e) => {
    e.preventDefault();
    // Example swap logic between purpose and to (adjust if needed)
    const temp = purpose;
    setPurpose(to);
    setTo(temp);
    setPurpose(driverSupport);
    setDriverSupport(temp);
  };

  // Flag to show if user selected 'Other'
  const isOther = purpose === "Other";

  
       
        
  
  
        const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
        
        const latestUpdateRef = useRef(null); // 👈 Ref for the news section
        const aboutus = useRef(null); // 👈 Ref for the aboutus section
       
  const scrollToNews = () => {
    latestUpdateRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  const scrollToaboutus = () => {
    aboutus.current?.scrollIntoView({ behavior: "smooth" });
  };
  const bookingRef = useRef(null);

  useEffect(() => {
    function onScrollToBooking() {
      if (bookingRef.current) {
        bookingRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // Listen for event from Header if already on home page
    window.addEventListener("scrollToBooking", onScrollToBooking);

    // Check sessionStorage flag after navigation
    if (sessionStorage.getItem("scrollToBooking") === "true") {
      onScrollToBooking();
      sessionStorage.removeItem("scrollToBooking");
    }

    return () => window.removeEventListener("scrollToBooking", onScrollToBooking);
  }, []);


  const [passengerCount, setPassengerCount] = useState(1);

  const handleLatestUpdateClick = () => {
  
  };

  const t = translations[language] || translations.en; // fallback to English if language is missing
  const { ts } = useLanguage();

 



  


  return (

  
      <>
<Header/>

{slides.length > 0 && (
  <div className="slideshow-container position-relative" id="slide">
    {slides[currentSlide].mediaType === "video" ? (
      <video autoPlay muted loop playsInline className="slide-video-bg">
        <source src={slides[currentSlide].mediaSrc} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    ) : (
      <img
        src={slides[currentSlide].mediaSrc}
        className="slide-video-bg"
        alt={slides[currentSlide].title || t.slideshow.defaultTitle}
      />
    )}

    <div
      className="slide-text-overlay text-white px-4 text-center position-absolute top-50 start-50 translate-middle"
      style={{
        zIndex: 1,
        padding: "20px",
        borderRadius: "12px",
        maxWidth: "90%",
        ...textFadeStyle,
      }}
    >
      <h1 className="display-5 fw-bold mb-3">
        {slides[currentSlide].title || t.slideshow.defaultTitle}
      </h1>
      <p className="lead mb-4" id="lead">
        {slides[currentSlide].subtitle || t.slideshow.defaultSubtitle}
      </p>
      <button
        className="btn btn-lg rounded-pill"
        style={{
          color: "#8dc73f",
          fontSize: 24,
          fontWeight: "bold",
          border: "none",
        }}
      >
        {t.slideshow.buttonText}
        
      </button> <br></br>
      <div >
    <LocationText />
  </div>
    </div>
  </div>
)}


{/* ──── Booking Card ──── */}
<div
  className="flight-search-bg"
  style={{ backgroundImage: "url('/highway.jpg')", marginTop: 10 }}
  ref={bookingRef}
>
  <div className="flight-search-wrapper">
    <h2 className="booking-heading" style={{ fontSize: 60, color: "#8dc73f" }}>
      <FaCar className="me-2" /> {t.booking.heading}
    </h2>
    <form onSubmit={handleSubmit}>
      <div className="flight-search-row">
        {/* Purpose */}
        <div className="field-group">
          <label htmlFor="purpose" id="label1">{t.bookingForm.purposeLabel}</label>
          {purpose === "Other" ? (
            <input
              type="text"
              id="customPurpose"
              value={customPurpose}
              onChange={(e) => {
                setCustomPurpose(e.target.value);
                saveToLocalStorage("customPurpose", e.target.value);
              }}
              
              
              placeholder={t.booking.purposeOptions.otherPlaceholder}
              required
            />
          ) : (
            <select
              id="purpose"
              value={purpose}
              onChange={(e) => {
                const value = e.target.value;
                setPurpose(value);
                saveToLocalStorage("purpose", value);
                if (value !== "Other") setCustomPurpose("");
              }}
              
              required
            >
             <option value="Wedding">{t.bookingForm.purposeOptions.wedding}</option>
<option value="Trip">{t.bookingForm.purposeOptions.trip}</option>
<option value="Business">{t.bookingForm.purposeOptions.business}</option>
<option value="Other">{t.bookingForm.purposeOptions.other}</option>

            </select>
          )}
        </div>

        {/* Driver Support */}
        <div className="field-group">
          <label htmlFor="driverSupport" id="label1">{t.bookingForm.driverSupportLabel}</label>
          <select
            id="driverSupport"
            value={driverSupport}
            onChange={handleDriverSupportChange}
            required
          >
            <option value="Self drive">{t.bookingForm.driverSupportOptions.selfDrive}</option>
            <option value="Need driver">{t.bookingForm.driverSupportOptions.needDriver}</option>
            
          </select>
        </div>

           
         {/* Driver Modal */}
{showDriverModal && (
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="driverModalTitle"
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.6)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
      padding: "20px",
    }}
    onClick={handleModalClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        backgroundColor: "#fff",
        borderRadius: "12px",
        padding: "30px 28px",
        width: "360px",
        maxWidth: "100%",
        boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        color: "#333",
      }}
    >
      <h2
        id="driverModalTitle"
        style={{
          marginTop: 0,
          marginBottom: "20px",
          color: "#2c3e50",
          fontWeight: "700",
          fontSize: "1.6rem",
          textAlign: "center",
        }}
      >
        Driver Details
      </h2>

      {/* Province Selection */}
      <label style={{ fontWeight: 600, marginBottom: 8, display: "block" }}>
        Select Province
      </label>
      <select
        value={selectedProvince}
        onChange={(e) => {
          setSelectedProvince(e.target.value);
          saveToLocalStorage("selectedProvince", e.target.value);
        }}
        
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "6px",
          marginBottom: "20px",
          fontSize: "1rem",
        }}
      >
        <option value="">-- Choose Province --</option>
        {[...new Set(provinces.map((item) => item.province))].map((province) => (
          <option key={province} value={province}>
            {province}
          </option>
        ))}
      </select>

      {/* Brand Selection */}
      <label style={{ fontWeight: 600, marginBottom: 8, display: "block" }}>
        Select Brand
      </label>
      <select
        value={selectedBrand}
        onChange={(e) => {
          setSelectedBrand(e.target.value);
          saveToLocalStorage("selectedBrand", e.target.value);
        }}
        
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "6px",
          marginBottom: "20px",
          fontSize: "1rem",
        }}
      >
        <option value="">-- Choose Brand --</option>
        {[...new Set(provinces.map((item) => item.brand))].map((brand) => (
          <option key={brand} value={brand}>
            {brand}
          </option>
        ))}
      </select>

      {/* Show Price Per Day */}
      {selectedProvince && selectedBrand && (
        <div
          style={{
            marginBottom: "24px",
            padding: "12px",
            backgroundColor: "#f0f8ff",
            borderRadius: "6px",
            fontWeight: 600,
            fontSize: "1rem",
            textAlign: "center",
          }}
        >
          Price Per Day:{" "}
          {(() => {
            const match = provinces.find(
              (item) =>
                item.province === selectedProvince && item.brand === selectedBrand
            );
            return match ? `${parseInt(match.price_per_day).toLocaleString()} RWF` : "Not available";
          })()}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
        <button onClick={handleModalClose} style={modalBtnStyle("#bdc3c7", "#95a5a6", "#2c3e50")}>
          Cancel
        </button>
        <button onClick={handleModalContinue} style={modalBtnStyle("#8dc73f", "#A6E652FF", "white")}>
          Continue
        </button>
      </div>
    </div>
  </div>
)}
 {/* Departure Date */}
 <div className="field-group">
        <label htmlFor="departureDate" id="label1">{t.bookingForm.departureLabel}</label>
        <input
          id="departureDate"
          type="datetime-local"
          value={departureDate}
          min={formatDate(new Date())}
          onChange={handleDepartDateChange}
          required
        />
      </div>

      {/* Return Date */}
      <div className="field-group">
        <label htmlFor="returnDate" id="label1">{t.bookingForm.returnLabel}</label>
        <input
          id="returnDate"
          type="datetime-local"
          value={returnDate}
          min={departureDate}
          onChange={handleReturnDateChange}
          required
        />
      </div>


        {/* No of Seats */}
        <div className="field-group">
          <label htmlFor="travelers" id="label1">{t.bookingForm.seatsLabel}</label>
          <select
            id="travelers"
            value={travelers}
            onChange={(e) => {
              const value = Number(e.target.value);
              setTravelers(value);
              saveToLocalStorage("travelers", value);
            }}
            
            required
          >
            <option value="" disabled>
              {t.bookingForm.selectSeatsPlaceholder}
            </option>
            {seatOptions.map((seat) => (
              <option key={seat} value={seat}>
                {seat} {seat === 1 ? t.bookingForm.purposeOptions.seat ?? "seat" : t.bookingForm.purposeOptions.seats ?? "seats"}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field-group center">
        <button type="submit" className="search-btn">
          {t.bookingForm.searchButton}
        </button>
      </div>

      {/* Your existing styles remain unchanged */}
      <style>{`
        .flight-search-row {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          flex-wrap: nowrap;
          gap: 20px;
          align-items: flex-end;
          padding: 30px;
          background-color: rgba(255, 255, 255, 0.3);
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          overflow-x: auto;
          font-family: Arial, Helvetica, sans-serif;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 160px;
          flex: 1;
        }

        #label1 {
          font-size: 16px;
          font-weight: 600;
          background-color: #FAB404FF;
          color: #fff;
          padding: 6px 10px;
          border-radius: 5px;
          text-align: left;
          white-space: nowrap;
        }

        input[type="text"],
        input[type="datetime-local"],
        input[type="number"],
        select {
          font-size: 16px;
          padding: 10px 14px;
          border: 1.5px solid #ccc;
          border-radius: 6px;
          background-color: #f9f9f9;
          transition: border-color 0.2s;
        }

        input:focus,
        select:focus {
          border-color: #8dc73f;
          outline: none;
        }

        .search-btn {
          font-size: 16px;
          padding: 12px 24px;
          background-color: #28a745;
          border: none;
          border-radius: 8px;
          color: white;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(40,167,69,0.4);
          transition: background-color 0.3s;
        }

        .search-btn:hover {
          background-color: #8dc73f;
        }

        .center {
          align-items: flex-end;
        }

        /* Responsive: stack vertically on small screens */
        @media (max-width: 768px) {
          .flight-search-row {
            flex-direction: column;
            align-items: stretch;
            gap: 20px;
          }

          .field-group {
            flex: none;
            width: 100%;
          }

          input,
          select,
          .search-btn {
            width: 100%;
          }
        }
      `}</style>
    </form>
  </div>
</div>
<div className="container my-5">
  <h2 className="fw-bold mb-4 text-center" style={{ backgroundColor: "#8dc73f", color:"white" }}>
    {t.featuredCars.heading}
  </h2>
  <div className="row">
    {carList.map((car, index) => (
      <div
        className="col-md-4 mb-4"
        key={car.id}
        onMouseEnter={() => handleMouseEnter(index)}
        onMouseLeave={() => handleMouseLeave(index)}
      >
        <div className="card h-100" style={{ borderColor: "#8dc73f" }}>
          <div className="position-relative">
            <img
              src={car.images[currentIndexes[index]]}
              alt={`${car.title} preview`}
              className="card-img-top"
              style={{ height: "250px", objectFit: "cover" }}
            />
            <span
              className="badge bg-white position-absolute top-0 end-0 m-2 px-3 py-2 fw-bold"
              style={{ color: "#8dc73f" }}
            >
              RWF {car.price}/Day
            </span>
          </div>
          <div className="card-body">
            <div className="mb-2" style={{ color: "#f5c518" }}>
              {"★".repeat(5)}
            </div>
            <h5 className="card-title fw-bold">{car.title}</h5>
            <p className="card-text text-muted" style={{ fontSize: "0.9rem" }}>
              {t.featuredCars.description}
            </p>
            <hr />
            <ul className="list-unstyled mb-3" style={{ fontSize: "0.9rem" }}>
              <li>
                <FaUsers className="me-2" /> {t.featuredCars.seatCapacity}: {car.seats} {t.featuredCars.people}
              </li>
              <li>
                <FaCogs className="me-2" /> {t.featuredCars.transmission}: {car.transmission}
              </li>
              <li>
                <FaGasPump className="me-2" /> {t.featuredCars.fuelTank}: {car.fuel} {t.featuredCars.liters}
              </li>
              <li>
                <FaGasPump className="me-2" /> {t.featuredCars.fuelType}: {car.fueltype}
              </li>
              <li>
                <FaTags className="me-2" /> {t.featuredCars.pricePerDay}: {car.price} RWF
              </li>
            </ul>
            <button className="btn w-100" onClick={() => handleRent(car)} id="viewforrent">
              {t.featuredCars.viewForRent}
            </button>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>

{/* Modal */}
{selectedCar && (
  <Modal show={showModal} onHide={handleClose} size="lg" centered>
    <Modal.Header closeButton>
      <Modal.Title>{selectedCar.title}</Modal.Title>
    </Modal.Header>
    <Modal.Body>
      {/* Image Carousel */}
      <Carousel interval={2000}>
        {selectedCar.images.map((img, idx) => (
          <Carousel.Item key={idx}>
            <img
              className="d-block w-100"
              src={img}
              alt={`${selectedCar.title} ${idx + 1}`}
              style={{ maxHeight: "400px", objectFit: "cover" }}
            />
          </Carousel.Item>
        ))}
      </Carousel>
      {/* Description */}
      <div className="mt-4" style={{ fontSize: "1rem" }}>
        <p>
          <FaTags className="me-2" /> {t.featuredCars.modal.price}: {selectedCar.price} RWF/day
        </p>
        <p>
          <FaUsers className="me-2" /> {t.featuredCars.modal.seats}: {selectedCar.seats}
        </p>
        <p>
          <FaCogs className="me-2" /> {t.featuredCars.modal.transmission}: {selectedCar.transmission}
        </p>
        <p>
          <FaGasPump className="me-2" /> {t.featuredCars.modal.fuelTank}: {selectedCar.fuel} {t.featuredCars.liters}
        </p>
        <p>
          <FaGasPump className="me-2" /> {t.featuredCars.modal.fuelType}: {selectedCar.fueltype}
        </p>
        <p>{t.featuredCars.modal.additionalDetails}</p>
      </div>
    </Modal.Body>
    <Modal.Footer>
      <Button id="viewforrent" onClick={() => handleRentNow(selectedCar)}>
        {t.featuredCars.modal.rentNow}
      </Button>
      <Button variant="secondary" onClick={handleClose}>
        {t.featuredCars.modal.close}
      </Button>
    </Modal.Footer>
  </Modal>
)}

   {/* Booking Modal */}
      {showBookingModal && (
        <Modal
          show={showBookingModal}
          onHide={() => setShowBookingModal(false)}
          
          centered
        >
          <Modal.Body style={{ padding: 0 }}>
            <BookingForm 
              selectedCar={selectedCarForBooking} 
              onClose={() => setShowBookingModal(false)} 
            />
          </Modal.Body>
        </Modal>
      )}



<h2
  className="fw-bold mt-3 text-center"
  style={{ backgroundColor: "#8dc73f", padding: "10px 0", color:"white" }}
>
  {t.exploreCarBrandTitle}
</h2>

<div
  className="car-types-background"
  style={{
    backgroundImage: `url('/highway.jpg')`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center center",
    backgroundSize: "cover",
    padding: "40px 0",
  }}
>
  <div className="container98">
    <div className="car-type-marquee">
      <div className="marquee-track d-flex gap-3 flex-nowrap overflow-auto">
        {[...carTypes, ...carTypes].map((car, idx) => (
          <div
            key={idx}
            onClick={() => handleCardClick(car.type)}
             className="car-type-card text-center rounded p-3 flex-shrink-0 custom-border-green"

            style={{
              cursor: "pointer",
              width: "280px",
              minWidth: "280px",
              userSelect: "none",
              
            }}
            aria-label={`${t.carTypeCardLabel} ${car.type}`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCardClick(car.type);
            }}
          >
            <img
              src={car.image}
              alt={car.type}
              style={{
                height: "180px",
                width: "100%",
                objectFit: "contain",
                marginBottom: "10px",
              }}
            />
            <div id="car-description" style={{ fontSize: "1rem" }}>
              {car.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
</div>

<style>
  {`
    .car-types-background {
      background-attachment: fixed;
    }
    .marquee-track::-webkit-scrollbar {
      display: none; /* hide horizontal scrollbar */
    }
    .marquee-track {
      -ms-overflow-style: none;  /* IE and Edge */
      scrollbar-width: none;  /* Firefox */
    }

    @media (max-width: 992px) { /* Tablet */
      .car-type-card {
        width: 220px !important;
        min-width: 220px !important;
      }
      .car-type-card img {
        height: 140px !important;
      }
    }

    @media (max-width: 576px) { /* Mobile */
      .car-type-card {
        width: 160px !important;
        min-width: 160px !important;
      }
      .car-type-card img {
        height: 100px !important;
      }
    }
  `}
</style>
<><h2 style={{ textAlign: "center", marginTop: 20, backgroundColor: "#8dc73f", color:"white" }}>
  {t?. uniquenessTitle|| "Our Uniqueness"}
</h2>

<div className="container my-5">
  <div className="row align-items-start justify-content-center">
    {/* LEFT: Cards */}
    <div className="col-md-6 d-flex flex-column gap-4">
      {/* Card 1 */}
      <div className="d-flex shadow-sm p-4 bg-white rounded card-small">
        <div className="icon-box">
          <i className="fa-solid fa-location-dot fa-2x"></i>
        </div>
        <div>
          <h5 className="fw-bold mb-2">
            {t?.cards?.card1?.title || "Free Pick Up & Drop"}
          </h5>
          <p className="text-muted mb-0">
            {t?.cards?.card1?.description ||
              "Your convenience matters. Complimentary pick-up and drop-off service for any vehicle, a stress-free experience."}
          </p>
        </div>
      </div>

      {/* Card 2 */}
      <div className="d-flex shadow-sm p-4 bg-white rounded card-small">
        <div className="icon-box icon-box-smaller">
          <i className="fa-solid fa-car fa-2x"></i>
        </div>
        <div>
          <h5 className="fw-bold mb-2">
            {t?.cards?.card2?.title || "Tour Guide Services"}
          </h5>
          <p className="text-muted mb-0">
            {t?.cards?.card2?.description ||
              "Explore the beauty & nature of Rwanda of a thousand hills & abroad."}
          </p>
        </div>
      </div>

      {/* Card 3 */}
      <div className="shadow-sm p-4 bg-white rounded card-full-width">
        <div className="d-flex align-items-center mb-4">
          <div className="icon-box icon-box-smallest">
            <i className="fa-solid fa-users fa-2x"></i>
          </div>
          <div>
            <h5 className="fw-bold mb-2">
              {t?.cards?.card3?.title || "24/7 Road Assistant"}
            </h5>
            <p className="text-muted mb-0">
              {t?.cards?.card3?.description ||
                "No matter the time or place, our 24/7 roadside assistance- ensures you're never stranded. Drive confidently with support."}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div className="col-md-6">
      <div className="slider-container">
        <Slider {...settings}>
        {serviceKeys.map((key, idx) => {
  const service = ts.services[key]; // ✅ Clean, object-style access

            return (
              <div key={idx} className="big-image-card">
                <div className="card-content">
                  <h2>{service.title}</h2>
                  <p style={{ textAlign: "justify", marginBottom: "0.5rem" }}>
                    {service.description}
                  </p>
                </div>

                <div>
                  {service.details.map((line, j) => (
                    <div
                      key={j}
                      style={{
                        textAlign: "justify",
                        marginBottom: "0.5rem",
                        marginTop: -2
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>

                <div
                  className="image-wrapper"
                  style={{ textAlign: "center", marginTop: "20px" }}
                >
                  <img
                    src={images[key]}
                    alt={service.title}
                    style={{
                      maxWidth: "100%",
                      height: "auto",
                      borderRadius: "8px",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)"
                    }}
                  />
                </div>
              </div>
            );
          })}
        </Slider>
      </div>
    </div>
  </div>
</div>


<style jsx>{`
  .icon-box {
    width: 80px;
    height: 80px;
    background: #e6f2f0;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-right: 20px;
  }

  .icon-box-smaller {
    width: 80px;
    height: 80px;
  }

  .icon-box-smallest {
    width: 60px;
    height: 60px;
  }

  .slider-container {
    width: 100%;
    max-width: 100%;
    padding: 10px;
    
  }

  /* Fix: Ensure each slick-slide stretches fully */
  .slider-container .slick-slide > div {
    height: 600px;
    
  }

  .big-image-card {
    height: 100%;
    width: 100%;
    
    border-radius: 10px;
    background: #ffffff;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    text-align: center;
  }

  .card-img {
    width: 100%;
    max-height: 280px;
    object-fit: contain;
    border-radius: 8px;
    margin-top:20px;
  }

  .card-content {
    background: #8dc73f;
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    width: 100%;
    
  }

  .card-content h2 {
    font-size: 22px;
    margin-bottom: 10px;
  }

  .card-content p {
    font-size: 16px;
    margin: 0;
    
  }


  .card-small {
    background-color: #ffffff;
    border-radius: 10px;
    border: 1px solid #eaeaea;
  }

  .card-full-width {
    background-color: #ffffff;
    border-radius: 10px;
    border: 1px solid #eaeaea;
  }

  @media (max-width: 991px) {
    .slider-container {
      margin-top: 40px;
    }

    .card-content h2 {
      font-size: 20px;
    }

    .card-content p {
      font-size: 14px;
    }
  }

  @media (max-width: 576px) {
    .icon-box,
    .icon-box-smaller {
      width: 60px;
      height: 60px;
    }

    .icon-box-smallest {
      width: 50px;
      height: 50px;
    }

    .card-content {
      padding: 12px;
    }
  }
`}</style>


</>


<div className="container my-5">
  <div className="text-center mb-4">
    <h2 className="fw-bold mt-3" style={{ backgroundColor: "#8dc73f" , color:"white"}}>
      {t.latestUpdates.heading || "Latest Updates"}
    </h2>
  </div>
  <div className="row">

    {/* Past Experience */}
    <div className="col-md-3 mb-4">
      <div
        className="card h-100"
        onMouseEnter={() => handleMouseEnter('past')}
        onMouseLeave={() => handleMouseLeave('past')}
        onClick={() => setActiveItem(categorizedNews.pastExperience[updateIndexes.past])}
        data-bs-toggle="tooltip"
        data-bs-placement="top"
        title="Click to view more details"
      >
        <div className="card-body h-100">
          <h5><FaHistory style={{ marginRight: "8px" }} />{t.latestUpdates.pastExperience}</h5>
          <div key={updateIndexes.past} className="split-transition">
            <img src={categorizedNews.pastExperience[updateIndexes.past]?.image} alt="" className="img-fluid rounded mb-2" />
            <p>{categorizedNews.pastExperience[updateIndexes.past]?.title}</p>
          </div>
        </div>
      </div>
    </div>

    {/* Upcoming Event */}
    <div className="col-md-3 mb-4">
      <div
        className="card h-100"
        onMouseEnter={() => handleMouseEnter('upcoming')}
        onMouseLeave={() => handleMouseLeave('upcoming')}
        onClick={() => setActiveItem(categorizedNews.upcomingEvents[updateIndexes.upcoming])}
        data-bs-toggle="tooltip"
        data-bs-placement="top"
        title="Click to view more details"
      >
        <div className="card-body h-100">
          <h5><FaCalendarAlt style={{ marginRight: "8px" }} />{t.latestUpdates.upcomingEvent}</h5>
          <div key={updateIndexes.upcoming} className="split-transition">
            <img src={categorizedNews.upcomingEvents[updateIndexes.upcoming]?.image} alt="" className="img-fluid rounded mb-2" />
            <p>{categorizedNews.upcomingEvents[updateIndexes.upcoming]?.title}</p>
          </div>
        </div>
      </div>
    </div>

    {/* Partners */}
    <div className="col-md-3 mb-4">
      <div
        className="card h-100"
        onMouseEnter={() => handleMouseEnter('partners')}
        onMouseLeave={() => handleMouseLeave('partners')}
        onClick={() => setActiveItem(categorizedNews.partners[updateIndexes.partners])}
        data-bs-toggle="tooltip"
        data-bs-placement="top"
        title="Click to view more details"
      >
        <div className="card-body h-100">
          <h5><FaHandshake style={{ marginRight: "8px" }} />{t.latestUpdates.partners}</h5>
          <div key={updateIndexes.partners} className="split-transition">
            <img src={categorizedNews.partners[updateIndexes.partners]?.image} alt="" className="img-fluid rounded mb-2" />
            <p>{categorizedNews.partners[updateIndexes.partners]?.name}</p>
          </div>
        </div>
      </div>
    </div>

    {/* General News */}
    <div className="col-md-3 mb-4">
      <div
        className="card h-100"
        onMouseEnter={() => handleMouseEnter('general')}
        onMouseLeave={() => handleMouseLeave('general')}
        onClick={() => setActiveItem(categorizedNews.generalNews[updateIndexes.general])}
        data-bs-toggle="tooltip"
        data-bs-placement="top"
        title="Click to view more details"
      >
        <div className="card-body h-100">
          <h5>
            <FaFire className="burning-fire" style={{ marginLeft: "8px" }} />
            {t.latestUpdates.trendingNews}
          </h5>
          <div key={updateIndexes.general} className="split-transition">
            <img src={categorizedNews.generalNews[updateIndexes.general]?.image} alt="" className="img-fluid rounded mb-2" />
            <p>{categorizedNews.generalNews[updateIndexes.general]?.title}</p>
          </div>
        </div>
      </div>
    </div>
  </div>

  {/* Modal */}
  {activeItem && (
    <Modal show onHide={() => setActiveItem(null)} centered>
      <Modal.Header closeButton>
        <Modal.Title>{activeItem.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <img src={activeItem.image} alt={activeItem.title} className="img-fluid mb-3 rounded" />
        <p>{activeItem.content}</p>
        {activeItem.link && (
          <a href={activeItem.link} target="_blank" rel="noopener noreferrer">
            {t.latestUpdates.modalLink}
          </a>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={() => setActiveItem(null)}>
          {t.latestUpdates.modalClose}
        </Button>
      </Modal.Footer>
    </Modal>
  )}

  <Link to="/news" id="latestUpdateBtn" style={{textAlign:"center"}} className="btn px-4">
    {t.latestUpdates.loadMore}
  </Link>
</div>

</>
  );
};

export default Home;
// Reusable button styles
const modalBtnStyle = (bg, hoverBg, color) => ({
  flex: 1,
  backgroundColor: bg,
  color,
  border: "none",
  padding: "12px 0",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "700",
  fontSize: "1rem",
  transition: "background-color 0.3s ease",
  onMouseEnter: (e) => (e.currentTarget.style.backgroundColor = hoverBg),
  onMouseLeave: (e) => (e.currentTarget.style.backgroundColor = bg),
});