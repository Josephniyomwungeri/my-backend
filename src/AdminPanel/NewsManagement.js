import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Pagination, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import { FaCalendarAlt } from "react-icons/fa";
import AdminDashboard from './admindashboard';
import "./NewsManagement.css";

const NewsManagement = () => {
  const [newsList, setNewsList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const itemsPerPage = 3;

  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [formData, setFormData] = useState({ 
    title: "", 
    image: "", 
    content: "", 
    date: "", 
    category: "general_news",
    is_featured: false,
    link: "" 
  });
  const [editId, setEditId] = useState(null);
  const [activeItem, setActiveItem] = useState(null);

  // Fetch news from API
  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/allnews');
        const contentType = response.headers.get("content-type");
    
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
    
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const data = await response.json();
          setNewsList(data);
        } else {
          throw new Error("Received non-JSON response");
        }
    
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  const totalPages = Math.ceil(newsList.length / itemsPerPage);
  const currentNews = newsList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this news?")) {
      try {
        const response = await fetch(`http://localhost:3001/api/news/${id}`, {
          method: 'DELETE'
        });
        if (!response.ok) {
          throw new Error('Failed to delete news');
        }
        setNewsList(prev => prev.filter(item => item.id !== id));
        if ((currentPage - 1) * itemsPerPage >= newsList.length - 1) {
          setCurrentPage(Math.max(currentPage - 1, 1));
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleAdd = async () => {
    if (!formData.title || !formData.content) {
      alert("Please fill in all required fields.");
      return;
    }
    
    try {
      const response = await fetch('http://localhost:3001/api/news', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to add news');
      }
      
      const newItem = await response.json();
      setNewsList([newItem, ...newsList]);
      setShowAddModal(false);
      setFormData({ 
        title: "", 
        image: "", 
        content: "", 
        date: "", 
        category: "general_news",
        is_featured: false,
        link: "" 
      });
      setCurrentPage(1);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateClick = (item) => {
    setEditId(item.id);
    setFormData({
      title: item.title,
      image: item.image,
      content: item.content,
      date: item.date || "",
      category: item.category,
      is_featured: item.is_featured,
      link: item.link || ""
    });
    setShowUpdateModal(true);
  };

  const handleUpdate = async () => {
    if (!formData.title || !formData.content) {
      alert("Please fill in all required fields.");
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:3001/api/news/${editId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update news');
      }
      
      const updatedItem = await response.json();
      setNewsList(prev =>
        prev.map(item => (item.id === editId ? updatedItem : item))
      );
      setShowUpdateModal(false);
      setFormData({ 
        title: "", 
        image: "", 
        content: "", 
        date: "", 
        category: "general_news",
        is_featured: false,
        link: "" 
      });
    } catch (err) {
      alert(err.message);
    }
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleFeatured = async (id, currentStatus) => {
    try {
      const response = await fetch(`http://localhost:3001/api/news/${id}/featured`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_featured: !currentStatus })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update featured status');
      }
      
      const updatedItem = await response.json();
      setNewsList(prev =>
        prev.map(item => (item.id === id ? updatedItem : item))
      );
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <>
      <AdminDashboard />

      <div className="container" id="newscontainer">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>News Management</h2>
          <Button variant="success" onClick={() => setShowAddModal(true)}>Add News</Button>
        </div>

        <div className="row">
          {currentNews.map(item => (
            <div key={item.id} className="col-md-4 mb-4">
              <div
                className="card h-100 press-cards"
                style={{ cursor: "pointer" }}
                onClick={() => setActiveItem(item)}
              >
                <img src={item.image} alt={item.title} className="card-img-top" />
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="text-muted">
                      <FaCalendarAlt className="me-1" /> 
                      {item.date ? new Date(item.date).toLocaleDateString() : "No Date"}
                    </span>
                    <span className="badge bg-secondary text-capitalize">
                      {item.category.replace('_', ' ')}
                    </span>
                  </div>
                  <h5>{item.title}</h5>
                  <p>{item.content.length > 100 ? item.content.substring(0, 100) + "..." : item.content}</p>
                  <div className="d-flex justify-content-between mt-3">
                    <div>
                      <Button
                        size="sm"
                        variant={item.is_featured ? "success" : "outline-secondary"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFeatured(item.id, item.is_featured);
                        }}
                      >
                        {item.is_featured ? "Featured" : "Feature"}
                      </Button>
                    </div>
                    <div>
                      <Button
                        size="sm"
                        variant="outline-success"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateClick(item);
                        }}
                        className="me-2"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(item.id);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination className="justify-content-center">
            {[...Array(totalPages)].map((_, idx) => (
              <Pagination.Item
                key={idx + 1}
                active={idx + 1 === currentPage}
                onClick={() => setCurrentPage(idx + 1)}
              >
                {idx + 1}
              </Pagination.Item>
            ))}
          </Pagination>
        )}

        {/* Add Modal */}
        <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Add News</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="past_experience">Past Experience</option>
                  <option value="upcoming_event">Upcoming Event</option>
                  <option value="partner">Partner</option>
                  <option value="general_news">General News</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Title *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter news title"
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Image URL or Upload *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="Enter image URL"
                  className="mb-2"
                />
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                />
                {formData.image && (
                  <img src={formData.image} alt="Preview" className="img-fluid mt-2 rounded" />
                )}
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Content *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Enter news content"
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Link (for partners)</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  placeholder="Enter URL"
                />
              </Form.Group>
              <Form.Check
                type="checkbox"
                label="Feature on homepage"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              />
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button variant="success" onClick={handleAdd}>Add</Button>
          </Modal.Footer>
        </Modal>

        {/* Update Modal */}
        <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Edit News</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="past_experience">Past Experience</option>
                  <option value="upcoming_event">Upcoming Event</option>
                  <option value="partner">Partner</option>
                  <option value="general_news">General News</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Title *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Image URL or Upload *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="mb-2"
                />
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                />
                {formData.image && (
                  <img src={formData.image} alt="Preview" className="img-fluid mt-2 rounded" />
                )}
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Content *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Link (for partners)</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                />
              </Form.Group>
              <Form.Check
                type="checkbox"
                label="Feature on homepage"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              />
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowUpdateModal(false)}>Cancel</Button>
            <Button variant="success" onClick={handleUpdate}>Update</Button>
          </Modal.Footer>
        </Modal>

        {/* Detail View Modal */}
        {activeItem && (
          <Modal show onHide={() => setActiveItem(null)} centered>
            <Modal.Header closeButton>
              <Modal.Title>{activeItem.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="img-fluid mb-3 rounded"
              />
              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <FaCalendarAlt className="me-1" /> 
                  {activeItem.date ? new Date(activeItem.date).toLocaleDateString() : "No Date"}
                </span>
                <span className="badge bg-secondary text-capitalize">
                  {activeItem.category.replace('_', ' ')}
                </span>
              </div>
              <p>{activeItem.content}</p>
              {activeItem.link && (
                <a
                  href={activeItem.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  Click Here For More Info
                </a>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setActiveItem(null)}>Close</Button>
            </Modal.Footer>
          </Modal>
        )}
      </div>
    </>
  );
};

export default NewsManagement;