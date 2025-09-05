import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import PassengerDashboard from './PassengerDashboard';
import { useNavigate } from 'react-router-dom';
import './PassengerProfile.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const ManagePassengerProfile = () => {
  const [showModal, setShowModal] = useState(false);
  const [editSection, setEditSection] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: ''
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: 'success' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const navigate = useNavigate();

  const authHeader = {
    Authorization: `Bearer ${localStorage.getItem('passengerToken')}`
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/passengers/profile', {
          headers: authHeader
        });
        if (!res.ok) throw new Error('Failed to fetch profile');
        const data = await res.json();
        setFormData(prev => ({ ...prev, ...data, password: '' }));
      } catch {
        showAlert('Failed to load profile data', 'danger');
      }
    };
    fetchProfile();
  }, []);

  const showAlert = (msg, variant) => {
    setAlert({ show: true, message: msg, variant });
    setTimeout(() => setAlert(a => ({ ...a, show: false })), 3000);
  };

  const handleShow = () => { setEditSection(''); setShowModal(true); };
  const handleClose = () => setShowModal(false);

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/passengers/profile', {
        method: 'PUT',
        headers: { ...authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Update failed');
      setShowModal(false);
      showAlert('Profile updated successfully', 'success');
    } catch {
      showAlert('Failed to update profile', 'danger');
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch('/api/passengers/profile', {
        method: 'DELETE',
        headers: authHeader
      });
      if (!res.ok) throw new Error('Deletion failed');
      localStorage.removeItem('passengerToken');
      localStorage.removeItem('passengerName');
      navigate('/');
    } catch {
      showAlert('Failed to delete account', 'danger');
    }
  };

  return (
    <>
      <PassengerDashboard />
      <div className="flex-grow-1 p-4" id='passengerprofile'>
        {alert.show && (
          <Alert variant={alert.variant} dismissible onClose={() => setAlert(a => ({ ...a, show: false }))}>
            {alert.message}
          </Alert>
        )}

       

        <div className="passenger-card  shadow-sm" style={{ marginLeft: -20 }}>
          <div className="passenger-card-header d-flex justify-content-between align-items-center">
            <h6 className="mb-0">Account Details</h6>
            <Button
              size="sm"
              onClick={() => { setEditSection('account'); setShowModal(true); }}
              style={{ backgroundColor:"#a5cf4c", borderColor:"#a5cf4c", fontWeight:"bold" }}
            >
              Edit
            </Button>
          </div>
          <div className="passenger-card-body">
            <p><strong>Name:</strong> {formData.name}</p>
            <p><strong>Email:</strong> {formData.email}</p>
            <p><strong>Username:</strong> {formData.username}</p>
          </div>
        </div>

        <div className="passenger-card  shadow-sm" style={{ marginLeft: -20 }}>
          <div className="card-bodyp">
            <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
              Delete Account
            </Button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteConfirm} onHide={() => setShowDeleteConfirm(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Account Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>This action cannot be undone. Are you sure?</p>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete Account</Button>
          </div>
        </Modal.Body>
      </Modal>

      {/* Edit Modal */}
      <Modal show={showModal} onHide={handleClose} centered>
        <Modal.Header closeButton style={{ backgroundColor: "#f8f9fa" }}>
          <Modal.Title>Edit Account Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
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
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password (optional)</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button variant="success" onClick={handleSave} style={{ backgroundColor: "#8dc73f", borderColor: "#8dc73f" }}>
                Save Changes
              </Button>
              <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ManagePassengerProfile;
