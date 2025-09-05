import React, { useState, useEffect } from "react"; 
import {
  FaHeadset, // Driver Support
  FaIdCard, // Driver Details
  FaInfoCircle, // About Us
  FaMapMarkedAlt, // Tour Guide
  FaEdit,
  FaTrash,
  FaPlus,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import AdminDashboard from "./admindashboard";

const services = [
  { icon: <FaHeadset />, label: "Driver Support" },
  { icon: <FaIdCard />, label: "Driver Details" },
  { icon: <FaInfoCircle />, label: "About Us" },
  { icon: <FaMapMarkedAlt />, label: "Tour Guide" },
];

const OtherServices = () => {
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [driverDetails, setDriverDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Modal states
  const [isAddUpdateModalOpen, setIsAddUpdateModalOpen] = useState(false);
  const [editDriver, setEditDriver] = useState(null); 
  const [formData, setFormData] = useState({ province: "", price_per_day: "" });
  
  const [isDriverSupportModalOpen, setIsDriverSupportModalOpen] = useState(false);
  const [driverSupportList, setDriverSupportList] = useState([]);
  const [editSupport, setEditSupport] = useState(null);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [supportFormData, setSupportFormData] = useState({
    full_name: '',
    phone: '',
    pickup_location: '',
    destination: '',
    pickup_time: '',
    return_time: '',
    purpose: '',
    selected_provinces: '',
    total_price: '',
  });

  // Confirmation modal states
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [currentRequestId, setCurrentRequestId] = useState(null);
  const [responseMessage, setResponseMessage] = useState("");

  // Fetch driver details from backend API
  useEffect(() => {
    if (isDriverModalOpen) {
      fetchDriverDetails();
    }
  }, [isDriverModalOpen]);

  const fetchDriverDetails = () => {
    setLoading(true);
    setError(null);
    fetch("http://localhost:3001/api/driver-details") 
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => {
        setDriverDetails(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  const fetchDriverSupport = () => {
    fetch("http://localhost:3001/api/driver-support")
      .then((res) => res.json())
      .then((data) => setDriverSupportList(data))
      .catch((err) => alert("Failed to load driver support data"));
  };

  const handleCardClick = (label) => {
    if (label === "Driver Details") {
      setIsDriverModalOpen(true);
    } else if (label === "Driver Support") {
      setIsDriverSupportModalOpen(true);
      fetchDriverSupport();
    }
  };

  const openAddModal = () => {
    setEditDriver(null);
    setFormData({ province: "", price_per_day: "" });
    setIsAddUpdateModalOpen(true);
  };

  const openUpdateModal = (driver) => {
    setEditDriver(driver);
    setFormData({
      province: driver.province,
      price_per_day: driver.price_per_day,
    });
    setIsAddUpdateModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this driver detail?")) {
      fetch(`http://localhost:3001/api/driver-details/${id}`, {
        method: "DELETE",
      })
        .then((res) => {
          if (!res.ok) throw new Error("Failed to delete");
          fetchDriverDetails(); 
        })
        .catch((err) => alert(err.message));
    }
  };

  const openAddSupportModal = () => {
    setEditSupport(null);
    setSupportFormData({
      full_name: '',
      phone: '',
      pickup_location: '',
      destination: '',
      pickup_time: '',
      return_time: '',
      purpose: '',
      selected_provinces: '',
      total_price: '',
    });
    setIsSupportModalOpen(true);
  };

  const openEditSupportModal = (support) => {
    setEditSupport(support);
    const formatted = {
      ...support,
      selected_provinces: Array.isArray(support.selected_provinces)
        ? support.selected_provinces.join(', ')
        : JSON.parse(support.selected_provinces).join(', ')
    };
    setSupportFormData(formatted);
    setIsSupportModalOpen(true);
  };

  const deleteSupport = (id) => {
    if (window.confirm("Are you sure you want to delete this request?")) {
      fetch(`http://localhost:3001/api/driver-support/${id}`, {
        method: "DELETE",
      })
        .then(() => fetchDriverSupport())
        .catch((err) => alert("Delete failed"));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const url = editDriver
      ? `http://localhost:3001/api/driver-details/${editDriver.id}`
      : "http://localhost:3001/api/driver-details";
    const method = editDriver ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to save");
        return res.json();
      })
      .then(() => {
        setIsAddUpdateModalOpen(false);
        fetchDriverDetails();
      })
      .catch((err) => alert(err.message));
  };

  const handleSupportChange = (e) => {
    const { name, value } = e.target;
    setSupportFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    const method = editSupport ? "PUT" : "POST";
    const url = editSupport
      ? `http://localhost:3001/api/driver-support/${editSupport.id}`
      : "http://localhost:3001/api/driver-support";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(supportFormData),
    })
      .then((res) => res.json())
      .then(() => {
        setIsSupportModalOpen(false);
        fetchDriverSupport();
      })
      .catch((err) => alert("Save failed"));
  };

  const handleConfirmRequest = (id) => {
    setCurrentRequestId(id);
    setIsConfirmModalOpen(true);
  };

  const handleResponseSubmit = () => {
    fetch(`http://localhost:3001/api/driver-support/${currentRequestId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ responseMessage }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update");
        return res.json();
      })
      .then(() => {
        setIsConfirmModalOpen(false);
        setResponseMessage("");
        fetchDriverSupport();
      })
      .catch((err) => alert(err.message));
  };

  return (
    <>
      <AdminDashboard />
      <div className="container">
        <h1 className="title" style={{ marginLeft: 200 }}>
          OTHER SERVICES
        </h1>

        <div className="cards-wrapper">
          {services.map(({ icon, label }, i) => {
            const cardContent = (
              <div
                className="card"
                tabIndex={0}
                aria-label={label}
                onClick={() => handleCardClick(label)}
                style={{ cursor: label === "Driver Details" ? "pointer" : "default" }}
              >
                <div className="icon">{icon}</div>
                <div className="label">{label}</div>
              </div>
            );

            return (
              <div key={i}>{cardContent}</div>
            );
          })}
        </div>
      </div>

      {/* Driver Details Modal */}
      {isDriverModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-content">
            <h2 id="modal-title">Driver Details</h2>
            <button
              className="close-btn"
              onClick={() => setIsDriverModalOpen(false)}
              aria-label="Close Modal"
            >
              &times;
            </button>

            <button className="add-btn" onClick={openAddModal} aria-label="Add Driver Detail">
              <FaPlus /> Add Driver Detail
            </button>

            {loading && <p>Loading...</p>}
            {error && <p style={{ color: "red" }}>Error: {error}</p>}

            {!loading && !error && (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Province</th>
                    <th>Price Per Day</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {driverDetails.map(({ id, province, price_per_day }) => (
                    <tr key={id}>
                      <td>{id}</td>
                      <td>{province}</td>
                      <td>{price_per_day}</td>
                      <td>
                        <button
                          className="icon-btn"
                          onClick={() => openUpdateModal({ id, province, price_per_day })}
                          aria-label="Update Driver Detail"
                          title="Update"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => handleDelete(id)}
                          aria-label="Delete Driver Detail"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Driver Support Modal */}
      {isDriverSupportModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '90%', maxWidth: '1200px', margin: '0 auto' }}>
            <h2>Driver Support</h2>
            <button
              className="close-btn"
              onClick={() => setIsDriverSupportModalOpen(false)}
            >
              &times;
            </button>

            <button className="add-btn" onClick={openAddSupportModal}>
              <FaPlus /> Add Support Request
            </button>

            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Pickup</th>
                  <th>Destination</th>
                  <th>Pickup Time</th>
                  <th>Return Time</th>
                  <th>Purpose</th>
                  <th>Provinces</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {driverSupportList.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.full_name}</td>
                    <td>{item.phone}</td>
                    <td>{item.pickup_location}</td>
                    <td>{item.destination}</td>
                    <td>{item.pickup_time?.split("T")[0]}</td>
                    <td>{item.return_time?.split("T")[0]}</td>
                    <td>{item.purpose}</td>
                    <td>{item.selected_provinces}</td>
                    <td>{item.total_price}</td>
                    <td>
                      <button
                        className="icon-btn"
                        onClick={() => openEditSupportModal(item)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="icon-btn"
                        onClick={() => deleteSupport(item.id)}
                      >
                        <FaTrash />
                      </button>
                      <button
                        className="icon-btn"
                        onClick={() => handleConfirmRequest(item.id)}
                      >
                        Confirm Request
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {isSupportModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{editSupport ? "Update" : "Add"} Support Request</h2>
            <button className="close-btn" onClick={() => setIsSupportModalOpen(false)}>
              &times;
            </button>
            <form onSubmit={handleSupportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <label htmlFor="full_name">Full Name:</label>
                  <input
                    type="text"
                    name="full_name"
                    value={supportFormData.full_name}
                    onChange={handleSupportChange}
                    required
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <label htmlFor="phone">Phone:</label>
                  <input
                    type="text"
                    name="phone"
                    value={supportFormData.phone}
                    onChange={handleSupportChange}
                    required
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label htmlFor="pickup_location">Pickup Location:</label>
                <input
                  type="text"
                  name="pickup_location"
                  value={supportFormData.pickup_location}
                  onChange={handleSupportChange}
                  required
                  style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label htmlFor="destination">Destination:</label>
                <input
                  type="text"
                  name="destination"
                  value={supportFormData.destination}
                  onChange={handleSupportChange}
                  required
                  style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <label htmlFor="pickup_time">Pickup Time:</label>
                  <input
                    type="date"
                    name="pickup_time"
                    value={supportFormData.pickup_time}
                    onChange={handleSupportChange}
                    required
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <label htmlFor="return_time">Return Time:</label>
                  <input
                    type="date"
                    name="return_time"
                    value={supportFormData.return_time}
                    onChange={handleSupportChange}
                    required
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label htmlFor="purpose">Purpose:</label>
                <input
                  type="text"
                  name="purpose"
                  value={supportFormData.purpose}
                  onChange={handleSupportChange}
                  required
                  style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label htmlFor="selected_provinces">Selected Provinces:</label>
                <input
                  type="text"
                  name="selected_provinces"
                  value={supportFormData.selected_provinces}
                  onChange={handleSupportChange}
                  required
                  style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label htmlFor="total_price">Total Price:</label>
                <input
                  type="number"
                  name="total_price"
                  value={supportFormData.total_price}
                  onChange={handleSupportChange}
                  required
                  style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#046333',
                    color: 'white',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '16px',
                    cursor: 'pointer',
                  }}
                >
                  {editSupport ? "Update" : "Add"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSupportModalOpen(false)}
                  style={{
                    backgroundColor: '#ccc',
                    color: '#333',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '5px',
                    fontSize: '16px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Confirm Request</h2>
            <button className="close-btn" onClick={() => setIsConfirmModalOpen(false)}>
              &times;
            </button>
            <textarea 
              placeholder="Enter response message"
              value={responseMessage}
              onChange={(e) => setResponseMessage(e.target.value)}
              style={{ width: '100%', height: '100px', marginBottom: '20px' }}
            />
            <button onClick={handleResponseSubmit} style={{ marginRight: '10px' }}>
              Submit
            </button>
            <button onClick={() => setIsConfirmModalOpen(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* CSS in JS styling */}
      <style jsx>{`
        .container {
          margin-top: -500px;
          padding: 20px 15px 60px;
          background-color: #efececff;
          min-height: 100vh;
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          box-sizing: border-box;
        }
        .title {
          text-align: center;
          color: #046333;
          margin-bottom: 40px;
          font-weight: bold;
          font-size: 32px;
        }
        .cards-wrapper {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 20px;
          max-width: 1200px;
          margin-left: 170px;
        }
        .card-link {
          text-decoration: none;
          flex: 1 1 calc(20% - 20px);
          max-width: 220px;
        }
        .card-link:focus,
        .card-link:hover {
          outline: none;
          transform: scale(1.1);
          transition: transform 0.3s ease;
        }
        .card {
          position: relative;
          background-color: #8dc73f;
          clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 7px 14px rgba(4, 99, 51, 0.45);
          color: white;
          text-align: center;
          padding: 20px;
          user-select: none;
          aspect-ratio: 1 / 1.15;
          min-width: 200px;
          transition: transform 0.3s ease;
        }
        .card:hover {
          transform: scale(1.1);
          cursor: pointer;
        }
        .icon {
          font-size: 60px;
          margin-bottom: 16px;
          color: #046333;
        }
        .label {
          font-size: 17px;
          font-weight: 600;
          color: #046333;
          user-select: none;
          line-height: 1.2;
        }
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
        }
        .modal-content {
          background: white;
          padding: 20px 30px;
          border-radius: 8px;
          width: 90%;
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
        }
        .close-btn {
          position: absolute;
          top: 10px;
          right: 15px;
          background: transparent;
          border: none;
          font-size: 28px;
          cursor: pointer;
          color: #046333;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th,
        td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: center;
          color: #046333;
        }
        th {
          background-color: #8dc73f;
          color: white;
        }
        .add-btn {
          background-color: #046333;
          color: white;
          padding: 8px 14px;
          font-size: 16px;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .add-btn:hover {
          background-color: #03491e;
        }
        .icon-btn {
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 18px;
          margin: 0 5px;
          color: #046333;
          position: relative;
        }
        .icon-btn:hover {
          color: #8dc73f;
        }
        .form label {
          display: block;
          margin: 12px 0 6px;
          font-weight: 600;
          color: #046333;
        }
        .form input {
          width: 100%;
          padding: 8px;
          box-sizing: border-box;
          font-size: 16px;
          border-radius: 4px;
          border: 1px solid #ccc;
        }
        .form-buttons {
          margin-top: 20px;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
        .submit-btn {
          background-color: #046333;
          color: white;
          padding: 10px 18px;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 600;
          font-size: 16px;
        }
        .submit-btn:hover {
          background-color: #03491e;
        }
        .cancel-btn {
          background-color: #ccc;
          color: #333;
          padding: 10px 18px;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 600;
          font-size: 16px;
        }
        .cancel-btn:hover {
          background-color: #aaa;
        }
      `}</style>
    </>
  );
};

export default OtherServices;
