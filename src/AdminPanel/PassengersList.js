import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './PassengersList.css';
import { BsSearch, BsPerson, BsLightbulb, BsCalendar, BsDownload, BsPlus } from 'react-icons/bs';
import AdminDashboard from './admindashboard';
import { Tooltip, OverlayTrigger } from 'react-bootstrap';

const statusBadge = {
  Active: 'success',
  Inactive: 'secondary',
  Banned: 'danger',
  Pending: 'dark',
  Suspended: 'warning',
};

const roles = ['All', 'Admin', 'Passenger'];
const statuses = ['All', 'Active', 'Inactive', 'Banned', 'Pending', 'Suspended'];

function parseJoinedDate(joinedStr) {
  return new Date(joinedStr);
}

function PassengerListPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const rowsPerPage = 3;
  const [showAddPassengerModal, setShowAddPassengerModal] = useState(false);
  const [showEditPassengerModal, setShowEditPassengerModal] = useState(false);
  const [selectedPassenger, setSelectedPassenger] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const fetchPassengers = () => {
    fetch("http://localhost:3001/api/passengers")
      .then((res) => res.json())
      .then((data) => {
        // Ensure passengers is always an array
        if (Array.isArray(data)) {
          setPassengers(data);
        } else if (data && data.passengers && Array.isArray(data.passengers)) {
          setPassengers(data.passengers);
        } else {
          setPassengers([]); // fallback
        }
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setPassengers([]); // prevent crash
      });
  };
  

  useEffect(() => {
    fetchPassengers();
  }, []);

  const handleDeletePassenger = (id) => {
    if (window.confirm('Are you sure you want to delete this passenger?')) {
      fetch(`http://localhost:3001/api/passengers/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setPassengers(prev => prev.filter(p => p.id !== id));
        })
        .catch(err => console.error('Delete error:', err));
    }
  };

  const filteredPassengers = passengers.filter((passenger) => {
    const joinedDate = parseJoinedDate(passenger.joined);
    const fromDateCheck = dateFrom ? joinedDate >= new Date(dateFrom) : true;
    const toDateCheck = dateTo ? joinedDate <= new Date(dateTo) : true;

    return (
      passenger.name.toLowerCase().includes(search.toLowerCase()) &&
      (roleFilter === 'All' || passenger.role === roleFilter) &&
      (statusFilter === 'All' || passenger.status === statusFilter) &&
      fromDateCheck &&
      toDateCheck
    );
  });

  const paginatedPassengers = filteredPassengers.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.ceil(filteredPassengers.length / rowsPerPage);

  const handleExport = () => {
    const headers = ['Name', 'Email', 'Username', 'Status', 'Role', 'Joined', 'Last Active'];
    const csvRows = [
      headers.join(','),
      ...filteredPassengers.map((p) =>
        [p.name, p.email, p.username, p.status, p.role, p.joined, p.lastActive].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'passengers.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // =================
  // EDIT PASSENGER MODAL
  // =================
  function EditPassengerModal({ show, onClose, passenger }) {
    const [formData, setFormData] = useState(passenger || {});

    useEffect(() => {
      setFormData(passenger || {});
    }, [passenger]);

    if (!show || !passenger) return null;

    const handleChange = (e) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
      fetch(`http://localhost:3001/api/passengers/${passenger.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
        .then(res => res.json())
        .then(() => {
          fetchPassengers();
          onClose();
        })
        .catch(err => console.error('Update error:', err));
    };

    return (
      <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Edit Passenger</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" value={formData.email || ''} onChange={handleChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input type="text" name="username" value={formData.username || ''} onChange={handleChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select name="role" className="form-select" value={formData.role || ''} onChange={handleChange}>
                    <option>Admin</option>
                    <option>Passenger</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select name="status" className="form-select" value={formData.status || ''} onChange={handleChange}>
                    {statuses.slice(1).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleSave}>Save Changes</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =================
  // ADD PASSENGER MODAL
  // =================
  function AddPassengerModal({ show, onClose }) {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      username: '',
      role: 'Passenger',
      status: 'Active',
      joined: new Date().toISOString().split('T')[0],
      lastActive: new Date().toISOString().split('T')[0],
    });

    if (!show) return null;

    const handleChange = (e) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
      fetch('http://localhost:3001/api/passengers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
        .then(res => res.json())
        .then(newPassenger => {
          setPassengers(prev => [...prev, newPassenger]);
          onClose();
        })
        .catch(err => console.error('Add error:', err));
    };

    return (
      <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Add New Passenger</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input type="text" name="username" value={formData.username} onChange={handleChange} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                    <option>Admin</option>
                    <option>Passenger</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select name="status" className="form-select" value={formData.status} onChange={handleChange}>
                    {statuses.slice(1).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
              <button type="button" className="btn btn-primary" onClick={handleSave}>Save Passenger</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <AdminDashboard />
      <div className="container" id="userlistcontainer">
        <h2 className="mb-3">Passengers Management</h2>
        <p>Manage all passengers in one place. Control access, assign roles, and monitor activity across your platform.</p>

        {/* Filters */}
        <div className="d-flex gap-2 mb-4 align-items-center">
          {/* Search */}
          <div className="input-group rounded-pill border border-light-subtle shadow-sm" style={{ maxWidth: 250 }}>
            <input
              type="text"
              className="form-control border-0"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Role Filter */}
          <div className="input-group rounded-pill border border-light-subtle shadow-sm" style={{ maxWidth: 150 }}>
            <span className="input-group-text bg-white border-0"><BsPerson /></span>
            <select className="form-select border-0" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              {roles.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>

          {/* Status Filter */}
          <div className="input-group rounded-pill border border-light-subtle shadow-sm" style={{ maxWidth: 170 }}>
            <span className="input-group-text bg-white border-0"><BsLightbulb /></span>
            <select className="form-select border-0" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          {/* Date Filter */}
          <div className="input-group rounded-pill border border-light-subtle shadow-sm" style={{ maxWidth: 150 }}>
            <span className="input-group-text bg-white border-0"><BsCalendar /></span>
            <input type="date" className="form-control border-0 rounded-pill" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>

          {/* Buttons */}
          <div className="ms-auto d-flex gap-2">
            <button className="btn btn-outline-secondary rounded-pill px-3" onClick={handleExport}>
              <BsDownload className="me-1" />
              Export
            </button>
            <button className="btn rounded-pill px-3" style={{ backgroundColor: "#a5cf4c", color: "white" }} onClick={() => setShowAddPassengerModal(true)}>
              <BsPlus className="me-1" />
              Add Passenger
            </button>
          </div>
        </div>

        {/* Table */}
        <table className="table table-hover align-middle">
          <thead id="th">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Username</th>
              <th>Status</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Last Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPassengers.map((p, idx) => (
              <tr key={idx}>
                <td>{p.name}</td>
                <td>{p.email}</td>
                <td>{p.username}</td>
                <td><span className={`badge bg-${statusBadge[p.status]}`}>{p.status}</span></td>
                <td>{p.role}</td>
                <td>{p.joined.split("T")[0]}</td>
                <td>{p.lastActive.split("T")[0]}</td>
                <td>
                
<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-edit-${p.id}`}>Edit Passenger</Tooltip>}
>
  <button
    className="btn btn-sm btn-outline-secondary me-2"
    onClick={() => {
      setSelectedPassenger(p);
      setShowEditPassengerModal(true);
    }}
  >
    ✏️
  </button>
</OverlayTrigger>

<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-delete-${p.id}`}>Delete Passenger</Tooltip>}
>
  <button
    className="btn btn-sm btn-outline-danger"
    onClick={() => handleDeletePassenger(p.id)}
  >
    🗑️
  </button>
</OverlayTrigger>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <nav className="d-flex justify-content-between align-items-center">
          <span>Showing {paginatedPassengers.length} of {filteredPassengers.length} passengers</span>
          <ul className="pagination mb-0">
            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}><button className="page-link" onClick={() => setPage(1)}>«</button></li>
            {[...Array(totalPages)].map((_, i) => (
              <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
              </li>
            ))}
            <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}><button className="page-link" onClick={() => setPage(totalPages)}>»</button></li>
          </ul>
        </nav>

        <AddPassengerModal show={showAddPassengerModal} onClose={() => setShowAddPassengerModal(false)} />
        <EditPassengerModal show={showEditPassengerModal} onClose={() => setShowEditPassengerModal(false)} passenger={selectedPassenger} />
      </div>
    </>
  );
}

export default PassengerListPage;
