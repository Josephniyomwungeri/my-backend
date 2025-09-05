import React, { useState, useEffect } from 'react'; 
import './ManageProfile.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import AdminDashboard from './admindashboard';

const ManageProfile = () => {
  const [showModal, setShowModal] = useState(false);
  const [editSection, setEditSection] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    password: ''
    
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', variant: 'success' });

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

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ ...alert, show: false }), 3000);
  };

  const handleShow = (section) => {
    setEditSection(section);
    setShowModal(true);
  };

  const handleClose = () => setShowModal(false);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Failed to update profile');
      
      setShowModal(false);
      showAlert('Profile updated successfully', 'success');
    } catch (error) {
      showAlert('Failed to update profile', 'danger');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/admin/profile', {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete account');
      
      // Redirect to login or home page after deletion
      window.location.href = '/login';
    } catch (error) {
      showAlert('Failed to delete account', 'danger');
      setShowDeleteConfirm(false);
    }
  };

  return (
    <>
      <AdminDashboard />
      
      <div className="flex-grow-1 p-4">
        {alert.show && (
          <Alert variant={alert.variant} onClose={() => setAlert({...alert, show: false})} dismissible>
            {alert.message}
          </Alert>
        )}

        <div className="profile-cardp d-flex align-items-center p-3 shadow-sm rounded bg-white">
         
          <div  style={{marginLeft:40}}>
            <h5 className="mb-0">{formData.firstName} {formData.lastName}</h5>
            <p className="mb-0 text-muted">Admin</p>
            <p className="mb-0 text-muted">{formData.city}, {formData.country}</p>
          </div>
        </div>

        <div className="cardp mt-4 shadow-sm" style={{marginLeft:100}}>
          <div className="card-headerp d-flex justify-content-between align-items-center">
            <h6 className="mb-0">Personal Information</h6>
            <Button size="sm" onClick={() => handleShow('personal')} style={
              {backgroundColor:"#a5cf4c",borderColor:"#a5cf4c", fontWeight:"bold"}}>Edit</Button>
          </div>
          <div className="card-bodyp">
            <p><strong>First Name:</strong> {formData.firstName}</p>
            <p><strong>Last Name:</strong> {formData.lastName}</p>
            <p><strong>Date of Birth:</strong> {formData.dob}</p>
            <p><strong>Email Address:</strong> {formData.email}</p>
            <p><strong>Phone Number:</strong> {formData.phone}</p>
            <p><strong>Password:</strong> {formData.password}</p>
            
          </div>
        </div>

        <div className="cardp mt-4 shadow-sm" style={{marginLeft:100}} >
          <div className="card-headerp d-flex justify-content-between align-items-center">
            <h6 className="mb-0">Address</h6>
            <Button size="sm" onClick={() => handleShow('address')} style={
              {backgroundColor:"#a5cf4c",borderColor:"#a5cf4c", fontWeight:"bold"}}>Edit</Button>
          </div>
          <div className="card-bodyp">
            <p><strong>Country:</strong> {formData.country}</p>
            <p><strong>City:</strong> {formData.city}</p>
          </div>
        </div>

        <div className="cardp mt-4 shadow-sm" style={{marginLeft:100}}>
         
          <div className="card-bodyp">
            <Button 
              variant="danger"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete Account
            </Button>
          </div>
        </div>
      </div>

      <Modal show={showDeleteConfirm} onHide={() => setShowDeleteConfirm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Account Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete your account? This action cannot be undone.</p>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteAccount}>
              Delete Account
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton style={{ backgroundColor: "#f8f9fa" }}>
          <Modal.Title>
            Edit {editSection === "personal" ? "Personal Information" : "Address"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form id='formmodal'>
            {editSection === "personal" ? (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="text"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </Form.Group>
              </>
            ) : (
              <>
                <Form.Group className="mb-3">
                  <Form.Label>Country</Form.Label>
                  <Form.Control
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </Form.Group>
                
              </>
            )}

            <Form.Group className="mt-3 justify-content-end gap-1">
              <Button
                variant="success"
                onClick={handleSave}
                style={{ backgroundColor: "#8dc73f", borderColor: "#8dc73f" }}
              >
                Save Changes
              </Button>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
            </Form.Group>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ManageProfile;