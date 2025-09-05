import React, { useEffect, useState } from "react";
import "./Aboutus.css";
import Header from "./Header";
import axios from "axios";

export default function AboutUs() {
  const [aboutUsData, setAboutUsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch the "About Us" data from the backend API
    axios.get("http://localhost:3001/api/about-us")
      .then((response) => {
        setAboutUsData(response.data);  // Store the fetched data in state
        setLoading(false);  // Stop the loading spinner
      })
      .catch((error) => {
        console.error("Error fetching About Us data:", error);
        setLoading(false);  // Stop the loading spinner even on error
      });
  }, []);

  if (loading) {
    return <div>Loading...</div>;  // Show loading state while fetching data
  }

  // Categorize the data based on the category field
  const keyAspects = aboutUsData.filter(item => item.category === "Key Aspects");
  const experienceRwanda = aboutUsData.filter(item => item.category === "Experience Rwanda");
  const mainFeatures = aboutUsData.filter(item => item.category === "Main Features");
  const mission = aboutUsData.filter(item => item.category === "Mission");
  const vision = aboutUsData.filter(item => item.category === "Vision");

  return (
    <>
      <Header />
      <div className="container2">
        <div className="card-grid2">
          
          {/* Key Aspects Section */}
          <div className="card2 key-aspects-card">
            <div className="card-body2">
              <h4 className="fw-semibold mb-3">Key Aspects</h4>
              <ul className="list-unstyled">
                {keyAspects.map(item => (
                  <li key={item.id} className="mb-3">
                    <strong>{item.title}:</strong> {item.content}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Other Sections */}
          <div className="card-column">
            {/* Experience Rwanda Section */}
            <div className="card2">
              <div className="card-body2">
                <h4 className="fw-semibold mb-3">Experience Rwanda from the Comfort of Our Premium Fleet</h4>
                {experienceRwanda.map(item => (
                  <p key={item.id}>{item.content}</p>
                ))}
              </div>
            </div>

            {/* Main Features Section */}
            <div className="card2">
              <div className="card-body2">
                <h4 className="fw-semibold mb-3">Main Features</h4>
                {mainFeatures.map(item => (
                  <p key={item.id}>{item.content}</p>
                ))}
              </div>
            </div>

            {/* Mission Section */}
            <div className="card2">
              <div className="card-body2">
                <h4 className="fw-semibold mb-3">Our Mission</h4>
                {mission.map(item => (
                  <p key={item.id}>{item.content}</p>
                ))}
              </div>
            </div>

            {/* Vision Section */}
            <div className="card2">
              <div className="card-body2">
                <h4 className="fw-semibold mb-3">Our Vision</h4>
                {vision.map(item => (
                  <p key={item.id}>{item.content}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
