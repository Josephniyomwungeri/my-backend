// SearchModal.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSearch = () => {
    const searchTerm = query.toLowerCase().trim();

    const carKeywords = ["car", "rent","rental", "sedan", "suv", "hatchback", "jeep", "2-seater", "4-seater","land cruser","mitsubishi","bmw",   "nisan"];
    const newsKeywords = ["news", "update", "breaking", "announcement"];
    const aboutKeywords = ["about", "company", "team", "info"];
    const contactKeywords = ["contact", "phone", "email", "social", "facebook", "instagram", "twitter", "linkedin"];

    const matchKeywords = (keywords) => keywords.some((keyword) => searchTerm.includes(keyword));

    if (matchKeywords(carKeywords)) {
      navigate("/car-for-rental");
    } else if (matchKeywords(newsKeywords)) {
      navigate("/news");
    } else if (matchKeywords(aboutKeywords)) {
      navigate("/aboutus");
    } else if (matchKeywords(contactKeywords)) {
      navigate("/contact");
    } else {
      navigate("/");
    }

    onClose();
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "relative", // needed for close button
          backgroundColor: "white",
          padding: "2rem",
          borderRadius: "10px",
          width: "600px",
          height: "300px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "transparent",
            border: "none",
            fontSize: "25px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          ×
        </button>

        <center><h3>Search</h3></center>
        <input
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{ width: "100%", height: "70px", marginTop: "50px", fontSize:25 }}
        />
        <center>
          <button
            onClick={handleSearch}
            style={{
              marginTop: "20px",
              width: "100px",
              backgroundColor: "#8dc73f",
              borderColor: "#8dc73f",
              color: "white",
              fontWeight: "bold",
              fontSize: 25,
            }}
          >
            Search
          </button>
        </center>
      </div>
    </div>
  );
};

export default SearchModal;
