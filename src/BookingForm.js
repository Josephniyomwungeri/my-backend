import React, { useState, useEffect } from "react"; 
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";

export default function BookingForm({ selectedCar, onClose }) {
  const today = new Date().toISOString().split("T")[0];
  const [identificationType, setIdentificationType] = useState("");
  const [identificationInputType, setIdentificationInputType] = useState("type");
  const [purpose, setPurpose] = useState("");
  const [channels, setChannels] = useState({ whatsapp: false, emailChannel: false });
  const [driverSupport, setDriverSupport] = useState("");
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
// Each item will be: { province: "Kigali City", brand: "Land Cruiser" }

  const [saveOption, setSaveOption] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [carPrice, setCarPrice] = useState(0);
  const [isChecked, setIsChecked] = useState(false);
  const [estimatedTotal, setEstimatedTotal] = useState(0);
  const [days, setDays] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success', 'error', or null
  const [statusMessage, setStatusMessage] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("");
const [selectedBrand, setSelectedBrand] = useState("");

  const [licensePermit, setLicensePermit] = useState("");
const [licenseLocation, setLicenseLocation] = useState("");
const [licenseExpiryDate, setLicenseExpiryDate] = useState(today);

  
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  const STORAGE_KEY = "bookingFormData";



  const [customPurpose, setCustomPurpose] = useState("");

  
  
  const [travelers, setTravelers] = useState("");


  // ✅ Load from localStorage on component mount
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

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
  
    const saved = JSON.parse(stored);
    // set states
  }, []);
  

   // Format current date-time as 'YYYY-MM-DDTHH:mm'
   const getNowLocal = () => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  };

  useEffect(() => {
    const now = getNowLocal();
    setDepartureDate(now);
    setReturnDate(now);
  }, []);

  const handleDepartureChange = e => {
    const selected = e.target.value;
    setDepartureDate(selected);
    if (returnDate < selected) {
      setReturnDate(selected);
    }
  };

  useEffect(() => {
    if (selectedCar && selectedCar.id) {
      // If you need to fetch more details about the car using its ID
      axios.get(`http://localhost:3001/api/cars/${selectedCar.id}`)
        .then(res => {
          // Set additional car details if needed
          const price = res.data.price ? parseInt(res.data.price.toString().replace(/[^0-9]/g, '')) : 0;
          setCarPrice(price);
        })
        .catch(err => {
          console.error('Failed to fetch car details:', err);
        });
    }
  }, [selectedCar, showDriverModal]);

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
  

    const handleChange = () => {
      setIsChecked(prevState => !prevState);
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



  const handleIdentificationTypeChange = (e) => {
    setIdentificationType(e.target.value);
    setIdentificationInputType("type");
  };

  const handleDriverSupportChange = (e) => {
    const val = e.target.value;
    setDriverSupport(val);
  
    if (val === "Need driver") {
      setShowDriverModal(true);
  
      // Clear license info when switching to Need driver
      setLicensePermit("");
      setLicenseLocation("");
      setLicenseExpiryDate(today);
    }
  
    if (val === "Self drive") {
      // Close driver modal if previously opened
      setShowDriverModal(false);
  
      // Clear selected drivers (province-brand pairs)
      setSelectedDrivers([]);
    }
  };
  
  

 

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
  

  const handleChannelChange = (e) => {
    const { name, checked } = e.target;
    setChannels(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
  
    const totalAmount = getCalculatedTotal(); // Ensure correct total
  
    const rentalData = {
      full_names: data.fullNames,
      phone: data.phone,
      email: data.email,
      driver_support: driverSupport,
      selected_provinces: selectedDrivers.map(d => `${d.province} (${d.brand})`).join(', '),
      identification_type: identificationType,
      identification_value:
        identificationInputType === 'type' ? data.identificationNumber : 'File uploaded',
      purpose: purpose,
  
      car_id: selectedCar.id,
      departure_date: departureDate,
      return_date: returnDate,
      days: days,
      car_price: selectedCar.price,
      total_amount: totalAmount,
      payment_method: paymentMethod,
      communication_channels: JSON.stringify(channels),
  
      license_permit: licensePermit,
      license_location: licenseLocation,
      license_expiry_date: licenseExpiryDate,
  
      created_at: new Date().toISOString()
    };
  
    try {
      // Save the rental transaction first
      const response = await axios.post('http://localhost:3001/api/rental-transactions', rentalData);
  
      // Try sending email (optional)
      if (rentalData.email) {
        try {
          await axios.post('http://localhost:3001/api/send-email', rentalData);
        } catch (emailError) {
          console.error("Booking saved, but failed to send email:", emailError);
          // Optional: notify user non-blocking way
          setStatusMessage("Booking successful, but email notification failed.");
        }
      }
  
      // Booking succeeded regardless of email
      setShowSuccessOverlay(true);
  
    } catch (err) {
      console.error('Failed to save rental transaction:', err);
      setSubmitStatus('error');
      setStatusMessage("Error submitting booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  

  const handleSubmitAnother = () => {
    setShowSuccessOverlay(false);
    // Reset form if needed
  };


  return (
  
       <div className="container" style={{width:600}}>
      {/* Success Overlay */}
      {showSuccessOverlay && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999,
          padding: "20px",
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "12px",
            padding: "40px",
            maxWidth: "500px",
            width: "100%",
            textAlign: "center",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
          }}>
            <h2 style={{ color: "#8dc73f", marginBottom: "20px" }}>Thank You!</h2>
            <p style={{ fontSize: "18px", marginBottom: "30px" }}>
              Your car rental request has been submitted successfully. We will contact you shortly to confirm your booking.
            </p>
            <div style={{ display: "flex", gap: "15px", justifyContent: "center" }}>
              <button
                onClick={onClose}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#8dc73f",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Close
              </button>
              <button
                onClick={handleSubmitAnother}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "transparent",
                  color: "#8dc73f",
                  border: "2px solid #8dc73f",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Submit Another Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Card for errors */}
      {submitStatus === 'error' && (
        <div className="alert alert-danger text-center" role="alert" style={{width:500}}>
          <div className="d-flex align-items-center justify-content-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="bi bi-exclamation-circle-fill me-2" viewBox="0 0 16 16">
              <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>
            </svg>
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3" >
        <h3>Booking Form</h3>
        <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
      </div>
    
       {selectedCar && (
    <div className="alert alert-info mb-4" style={{width:476}} >
      <h5>Title: {selectedCar.title} || Brand:{selectedCar.brand}</h5>
      <p>Car ID: {selectedCar.id}</p>
      <p>Price: {selectedCar.price.toLocaleString()} RWF/day</p>
    </div>
  )}
      
      <form
        onSubmit={handleSubmit}
        className="p-4 border rounded"
        style={{
          maxWidth: "500px",
          marginLeft: -13,

          borderColor: "#8dc73f",
          borderWidth: "2px",
          
        }}
      >
        <div className="row g-3">
          {/* Full Names */}
          <div className="col-md-6">
            <label htmlFor="fullNames" className="form-label">Full Names</label>
            <input type="text" className="form-control custom-border" name="fullNames" required />
          </div>

          {/* Phone Number */}
          <div className="col-md-6">
            <label htmlFor="phone" className="form-label">Phone Number</label>
            <input type="tel" className="form-control custom-border" name="phone" placeholder="+250 7XX XXX XXX" required />
          </div>

          {/* Email */}
          <div className="col-md-6">
            <label htmlFor="email" className="form-label">Email(Optional)</label>
            <input type="email" className="form-control custom-border" name="email"/>
          </div>

          {/* Driver Support */}
          <div className="col-md-6">
            <label className="form-label">Driver Support</label>
            <select className="form-select custom-border" name="driverSupport"
              value={driverSupport} onChange={handleDriverSupportChange} required style={{width:220}}>
             
              <option value="Need driver">Need driver</option>
              <option value="Self drive">Self drive</option>
            </select>
          </div>

          {/* Show License Fields if Self Drive is selected */}
{driverSupport === "Self drive" && (
  <>
    <div className="mt-3">
      <label htmlFor="licensePermit" className="form-label">License Permit</label>
      <input
        type="text"
        className="form-control custom-border"
        name="licensePermit"
        value={licensePermit}
        onChange={(e) => setLicensePermit(e.target.value)}
        required
      />
    </div>

    <div className="mt-3">
      <label htmlFor="licenseLocation" className="form-label">License Permit Given Location</label>
      <input
        type="text"
        className="form-control custom-border"
        name="licenseLocation"
        value={licenseLocation}
        onChange={(e) => setLicenseLocation(e.target.value)}
        required
      />
    </div>

    <div className="mt-3">
      <label htmlFor="licenseExpiryDate" className="form-label">License Expiry Date</label>
      <input
        type="date"
        className="form-control custom-border"
        name="licenseExpiryDate"
        value={licenseExpiryDate}
        onChange={(e) => setLicenseExpiryDate(e.target.value)}
        required
        min={today}
      />
    </div>
  </>
)}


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
        onChange={(e) => setSelectedProvince(e.target.value)}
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
        onChange={(e) => setSelectedBrand(e.target.value)}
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

          <div className="row g-3">
            {/* Identification */}
            <div className="col-md-6">
              <fieldset className="border p-3 rounded h-100 d-flex flex-column justify-content-between">
              

                <div>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="identificationType"
                      value="idcard"
                      onChange={handleIdentificationTypeChange}
                      
                    />
                    <label className="form-check-label">Identity Card(Optional)</label>
                  </div>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="identificationType"
                      value="passport"
                      onChange={handleIdentificationTypeChange}
                    />
                    <label className="form-check-label">Passport(Optional)</label>
                  </div>
                </div>

                {identificationType && (
                  <>
                    <div className="mt-3">
                      <div className="form-check form-check-inline">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="identificationInputType"
                          value="type"
                          checked={identificationInputType === "type"}
                          onChange={() => setIdentificationInputType("type")}
                        />
                        <label className="form-check-label">Type</label>
                      </div>
                      <div className="form-check form-check-inline">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="identificationInputType"
                          value="upload"
                          checked={identificationInputType === "upload"}
                          onChange={() => setIdentificationInputType("upload")}
                        />
                        <label className="form-check-label">Upload</label>
                      </div>
                    </div>
                    <div className="mt-3">
                      {identificationInputType === "type" ? (
                        <input
                          type="text"
                          className="form-control custom-border"
                          name="identificationNumber"
                          maxLength={16}
                        />
                      ) : (
                        <input
                          type="file"
                          className="form-control custom-border"
                          name="identificationFile"
                          accept=".jpg,.jpeg,.png,.pdf"
                          required
                        />
                      )}
                    </div>
                  </>
                )}
              </fieldset>
            </div>

            {/* Purpose */}
            <div className="col-md-6">
              <label className="form-label">Purpose</label>
              <input
                list="purposeOptions"
                name="purpose"
                className="form-control custom-border"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Select or type purpose"
                required
              />
              <datalist id="purposeOptions">
                <option value="Wedding" />
                <option value="Trip" />
                <option value="Business" />
                <option value="Other" />
              </datalist>
            </div>
          </div>

          {/* Dates and Payment on the same row */}
          <div className="row g-3">
          {/* Departure Date-time */}
      <div className="col-md-6">
        <label className="form-label">Departure Date & Time</label>
        <input
          type="datetime-local"
          className="form-control custom-border"
          value={departureDate}
          onChange={handleDepartureChange}
          required
          min={getNowLocal()}
        />
      </div>

      {/* Return Date-time */}
      <div className="col-md-6">
        <label className="form-label">Return Date & Time</label>
        <input
          type="datetime-local"
          className="form-control custom-border"
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
          required
          min={departureDate}
        />
      </div>
          </div>

      {/* Estimated Total */}
      {estimatedTotal > 0 && (
  <div className="col-md-12">
    <div className="alert alert-info">
      <strong>Estimated Total: {estimatedTotal.toLocaleString()} RWF</strong>
      <br />
      {selectedCar && (
        <span>
          Car: {selectedCar.price.toLocaleString()} RWF/day × {days} days = {(selectedCar.price * days).toLocaleString()} RWF
        </span>
      )}

      {/* Driver section */}
      <br />
      Driver:{" "}
      {driverSupport === "Need driver" && selectedDrivers.length > 0 ? (
        <>
          {selectedDrivers.map(({ province, brand }, index) => {
            const data = provinces.find(
              (p) => p.province === province && p.brand === brand
            );
            return (
              <div key={index}>
                {province} ({brand}) —{" "}
                {data ? parseInt(data.price_per_day).toLocaleString() : "0"} RWF/day × {days} days ={" "}
                {data ? (parseInt(data.price_per_day) * days).toLocaleString() : "0"} RWF
              </div>
            );
          })}
        </>
      ) : (
        <>No driver selected. Driver cost: 0 RWF</>
      )}

      <br />
      <strong>Total: {estimatedTotal.toLocaleString()} RWF</strong>
    </div>
  </div>
)}
{/* {selectedDrivers.length > 0 && (
  <div style={{ marginBottom: "20px", fontSize: "0.95rem" }}>
    <strong>Selected Drivers:</strong>
    <ul>
      {selectedDrivers.map(({ province, brand }, index) => (
        <li key={index}>{province} — {brand}</li>
      ))}
    </ul>
  </div>
)} */}




          {/* Payment and Channels */}
          <div className="row g-3 mt-3">
            {/* Mode of Payment */}
            <div className="col-md-6">
              <fieldset className="border p-3 rounded h-100 d-flex flex-column justify-content-between">
                <legend className="float-none w-auto px-2">Payment Via</legend>

                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="mobileMoney"
                    value="Mobile Money"
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    required
                  />
                  <label className="form-check-label" htmlFor="mobileMoney">
                    Mobile Money
                  </label>
                </div>

                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="bankAccount"
                    value="Bank Account"
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label className="form-check-label" htmlFor="bankAccount">
                    Bank Account
                  </label>
                </div>

                {paymentMethod === "Mobile Money" && (
                  <p className="mt-3 text-success">
                    Dial: <strong>*182*1*1*0791196394*Money*PIN#</strong>
                  </p>
                )}

                {paymentMethod === "Bank Account" && (
                  <p className="mt-3 text-success">
                    Account Number: <strong>123456789098987 Bank Name</strong>
                  </p>
                )}
              </fieldset>
            </div>

            {/* Channel */}
            <div className="col-md-6">
              <fieldset className="border p-3 rounded h-100">
                <legend className="float-none w-auto px-2">Send Via</legend>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="whatsapp"
                    checked={channels.whatsapp}
                    onChange={handleChannelChange}
                  />
                  <label className="form-check-label">WhatsApp</label>
                </div><br></br>
                <div className="form-check form-check-inline">
         {/* Email channel checkbox */}
<input
 className="form-check-input"
  type="checkbox"
  name="emailChannel"
  checked={channels.emailChannel}
  onChange={handleChannelChange}
/>

                  <label className="form-check-label">Email</label>
                </div>
              </fieldset>
            </div>
          </div>
          <div>
  <p style={{ textAlign: "justify" }}>
    You have the right to return the car you rented when it is due. If you do not do so, please contact us on (+250) 788 891 625 / (+250) 788 212 648 and we will be able to renew or renew your rental agreement.
  </p>
</div>

          <div className="form-check">
      <input
        type="checkbox"
        className="form-check-input"
        id="fgsUpdates"
        checked={isChecked}
        onChange={handleChange}
      />
      <label className="form-check-label" htmlFor="fgsUpdates">
        Do you wish to receive any FGS Car Rental Services updates?
      </label>
    </div>
          <div className="col-12 text-center">
            <button 
              type="submit" 
              className="btn px-5" 
              style={{ backgroundColor: "#8dc73f", color: "white", border: "none" }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Book'}
            </button>
          </div>
        </div>
      </form>

      {/* Styling */}
      <style>{`
        .form-check-input {
          border: 2px solid #8dc73f !important;
        }
       
        .custom-border {
          border: 2px solid #8dc73f !important;
          color: #8dc73f;
        }
        input:focus, select:focus, textarea:focus {
          border-color: #8dc73f !important;
          box-shadow: 0 0 0 0.2rem rgba(141, 199, 63, 0.25) !important;
        }
        .form-check-input:checked {
          background-color: #8dc73f;
          border-color: #8dc73f;
        }
        .form-check-input:focus {
          box-shadow: 0 0 0 0.2rem rgba(141, 199, 63, 0.25);
          border-color: #8dc73f;
        }
      `}</style>
    </div>
  );
}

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
