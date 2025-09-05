import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Card, Row, Col } from "react-bootstrap";
import AdminDashboard from "./admindashboard";
import "./AdvertisementManagement.css";

const AdvertisementManagement = () => {
  const [ads, setAds] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    texts: [{ title: "", subtitle: "" }],
    mediaType: "image",
    mediaSrc: "",
    visible: true,
  });

  const [textIndex, setTextIndex] = useState(0);
  const [fade, setFade] = useState(true);

  // Fetch ads from API on mount
  useEffect(() => {
    const fetchAds = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:3001/api/advertisements");
        if (!res.ok) throw new Error("Failed to fetch ads");
        const data = await res.json();
        setAds(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAds();
  }, []);

  // Cycle visible ads
  useEffect(() => {
    const visibleAds = ads.filter((ad) => ad.visible);
    if (visibleAds.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === visibleAds.length - 1 ? 0 : prev + 1));
      setTextIndex(0);
    }, 5000);
    return () => clearInterval(interval);
  }, [ads]);

  // Cycle texts within current slide
  useEffect(() => {
    const visibleAds = ads.filter((ad) => ad.visible);
    if (visibleAds.length === 0) return;

    const texts = visibleAds[currentSlide]?.texts || [];
    if (texts.length <= 1) {
      setTextIndex(0);
      setFade(true);
      return;
    }

    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setTextIndex((prev) => (prev === texts.length - 1 ? 0 : prev + 1));
        setFade(true);
      }, 500);
    }, 2000);

    return () => clearInterval(interval);
  }, [currentSlide, ads]);

  // Helper to reset form
  const resetForm = () =>
    setFormData({
      texts: [{ title: "", subtitle: "" }],
      mediaType: "image",
      mediaSrc: "",
      visible: true,
    });

  // Add new ad API call
  const handleAdd = async () => {
    if (
      !formData.texts.length ||
      formData.texts.some((t) => !t.title.trim()) ||
      !formData.mediaSrc.trim()
    ) {
      alert("Please enter at least one title and media source.");
      return;
    }

    try {
      const res = await fetch("http://localhost:3001/api/advertisements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Failed to add advertisement");
      const newAd = await res.json();
      setAds((prev) => [newAd, ...prev]);
      setShowAddModal(false);
      resetForm();
    } catch (err) {
      alert(err.message);
    }
  };

  // Open update modal
  const handleUpdateClick = (ad) => {
    setEditId(ad.id);
    setFormData({
      texts: ad.texts,
      mediaType: ad.mediaType,
      mediaSrc: ad.mediaSrc,
      visible: ad.visible,
    });
    setShowUpdateModal(true);
  };

  // Update ad API call
  const handleUpdate = async () => {
    if (
      !formData.texts.length ||
      formData.texts.some((t) => !t.title.trim()) ||
      !formData.mediaSrc.trim()
    ) {
      alert("Please enter at least one title and media source.");
      return;
    }
    try {
      const res = await fetch(`http://localhost:3001/api/advertisements/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Failed to update advertisement");
      const updatedAd = await res.json();
      setAds((prev) => prev.map((ad) => (ad.id === editId ? updatedAd : ad)));
      setShowUpdateModal(false);
      resetForm();
      setEditId(null);
    } catch (err) {
      alert(err.message);
    }
  };

  // Delete ad API call
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this advertisement?")) return;
    try {
      const res = await fetch(`http://localhost:3001/api/advertisements/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete advertisement");
      setAds((prev) => prev.filter((ad) => ad.id !== id));
      setCurrentSlide(0);
    } catch (err) {
      alert(err.message);
    }
  };

  // Toggle visibility API call
  const toggleVisibility = async (id) => {
    const ad = ads.find((a) => a.id === id);
    if (!ad) return;
    try {
      const res = await fetch(`http://localhost:3001/api/advertisements/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...ad, visible: !ad.visible }),
      });
      if (!res.ok) throw new Error("Failed to toggle visibility");
      const updatedAd = await res.json();
      setAds((prev) => prev.map((a) => (a.id === id ? updatedAd : a)));
    } catch (err) {
      alert(err.message);
    }
  };

  // Form handlers remain the same: handleTextChange, addTextPair, removeTextPair

  const handleTextChange = (index, field, value) => {
    const newTexts = [...formData.texts];
    newTexts[index][field] = value;
    setFormData({ ...formData, texts: newTexts });
  };

  const addTextPair = () => {
    setFormData({
      ...formData,
      texts: [...formData.texts, { title: "", subtitle: "" }],
    });
  };

  const removeTextPair = (index) => {
    if (formData.texts.length === 1) return;
    const newTexts = formData.texts.filter((_, i) => i !== index);
    setFormData({ ...formData, texts: newTexts });
  };

  const visibleAds = ads.filter((ad) => ad.visible);

  if (loading) return <div>Loading advertisements...</div>;
  if (error) return <div>Error loading advertisements: {error}</div>;

  return (
    <>
      <AdminDashboard />
      <div className="container" id="admanagement">
        <h2 className="mb-4">Advertisement Management</h2>
        <Button
          className="mb-4"
          onClick={() => setShowAddModal(true)}
          style={{ marginLeft: 700, marginTop: -90, backgroundColor: "#8dc73f" }}
        >
          + Add Advertisement
        </Button>

        {/* Current Slide Preview */}
        <div
          className="position-relative mb-4"
          style={{ height: "350px", backgroundColor: "#000" }}
        >
          {visibleAds.length > 0 ? (
            visibleAds[currentSlide]?.mediaType === "video" ? (
              <video
                key={visibleAds[currentSlide]?.id}
                autoPlay
                muted
                loop
                playsInline
                style={{ width: "100%", height: "350px", objectFit: "cover" }}
              >
                <source src={visibleAds[currentSlide]?.mediaSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <img
                src={visibleAds[currentSlide]?.mediaSrc}
                alt={visibleAds[currentSlide]?.texts[0]?.title || "Advertisement"}
                style={{ width: "100%", height: "350px", objectFit: "cover" }}
              />
            )
          ) : (
            <div className="text-white d-flex justify-content-center align-items-center h-100">
              No visible advertisements to display.
            </div>
          )}

          {visibleAds.length > 0 && (
            <div
              className={`text-white text-center position-absolute top-50 start-50 translate-middle px-3 fade-text`}
              style={{
                backgroundColor: "rgba(0,0,0,0.5)",
                borderRadius: 10,
                opacity: fade ? 1 : 0,
                transition: "opacity 0.5s ease-in-out",
              }}
            >
              <h3 className="fw-bold">{visibleAds[currentSlide]?.texts[textIndex]?.title}</h3>
              <p>{visibleAds[currentSlide]?.texts[textIndex]?.subtitle}</p>
            </div>
          )}
        </div>

        {/* Ads List */}
        <Row className="g-4">
          {ads.map((ad) => (
            <Col key={ad.id} xs={12} sm={6} lg={4}>
              <Card className="h-100 shadow-sm">
                {ad.mediaType === "video" ? (
                  <video
                    controls
                    style={{
                      height: "200px",
                      width: "100%",
                      objectFit: "cover",
                      borderTopLeftRadius: "0.5rem",
                      borderTopRightRadius: "0.5rem",
                    }}
                    src={ad.mediaSrc}
                  />
                ) : (
                  <Card.Img
                    variant="top"
                    src={ad.mediaSrc}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                )}

                <Card.Body className="d-flex flex-column justify-content-between">
                  {ad.texts.map((text, idx) => (
                    <div key={idx} className="mb-2">
                      <Card.Title className="mb-1">{text.title}</Card.Title>
                      <Card.Text className="text-muted small">{text.subtitle}</Card.Text>
                    </div>
                  ))}

                  <div className="d-flex justify-content-between align-items-center mt-auto">
                    <Button variant="outline-primary" size="sm" onClick={() => handleUpdateClick(ad)}>
                      Edit
                    </Button>
                    <Button variant="outline-danger" size="sm" onClick={() => handleDelete(ad.id)}>
                      Delete
                    </Button>
                  </div>

                  <Form.Check
                    type="switch"
                    id={`visible-switch-${ad.id}`}
                    label="Visible on Home Page"
                    checked={ad.visible}
                    onChange={() => toggleVisibility(ad.id)}
                    className="mt-3"
                  />
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Add Modal */}
        <Modal
          show={showAddModal}
          onHide={() => {
            setShowAddModal(false);
            resetForm();
          }}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Add Advertisement</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              {formData.texts.map((text, idx) => (
                <div key={idx} className="mb-3 border rounded p-2">
                  <Form.Group className="mb-2" controlId={`adTitle-${idx}`}>
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                      type="text"
                      value={text.title}
                      onChange={(e) => handleTextChange(idx, "title", e.target.value)}
                      placeholder="Enter ad title"
                    />
                  </Form.Group>

                  <Form.Group className="mb-2" controlId={`adSubtitle-${idx}`}>
                    <Form.Label>Subtitle</Form.Label>
                    <Form.Control
                      type="text"
                      value={text.subtitle}
                      onChange={(e) => handleTextChange(idx, "subtitle", e.target.value)}
                      placeholder="Enter ad subtitle"
                    />
                  </Form.Group>

                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => removeTextPair(idx)}
                    disabled={formData.texts.length === 1}
                  >
                    Remove
                  </Button>
                </div>
              ))}

              <Button variant="outline-secondary" size="sm" onClick={addTextPair}>
                + Add Title/Subtitle
              </Button>

              <Form.Group className="mt-3">
                <Form.Label>Media Type</Form.Label>
                <Form.Select
                  value={formData.mediaType}
                  onChange={(e) => setFormData({ ...formData, mediaType: e.target.value })}
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mt-3">
                <Form.Label>Media Source URL</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter media source URL"
                  value={formData.mediaSrc}
                  onChange={(e) => setFormData({ ...formData, mediaSrc: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mt-3">
                <Form.Check
                  type="checkbox"
                  label="Visible on Home Page"
                  checked={formData.visible}
                  onChange={(e) => setFormData({ ...formData, visible: e.target.checked })}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleAdd}>
              Add
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Update Modal */}
        <Modal
          show={showUpdateModal}
          onHide={() => {
            setShowUpdateModal(false);
            resetForm();
            setEditId(null);
          }}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Update Advertisement</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              {formData.texts.map((text, idx) => (
                <div key={idx} className="mb-3 border rounded p-2">
                  <Form.Group className="mb-2" controlId={`updateAdTitle-${idx}`}>
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                      type="text"
                      value={text.title}
                      onChange={(e) => handleTextChange(idx, "title", e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-2" controlId={`updateAdSubtitle-${idx}`}>
                    <Form.Label>Subtitle</Form.Label>
                    <Form.Control
                      type="text"
                      value={text.subtitle}
                      onChange={(e) => handleTextChange(idx, "subtitle", e.target.value)}
                    />
                  </Form.Group>

                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => removeTextPair(idx)}
                    disabled={formData.texts.length === 1}
                  >
                    Remove
                  </Button>
                </div>
              ))}

              <Button variant="outline-secondary" size="sm" onClick={addTextPair}>
                + Add Title/Subtitle
              </Button>

              <Form.Group className="mt-3">
                <Form.Label>Media Type</Form.Label>
                <Form.Select
                  value={formData.mediaType}
                  onChange={(e) => setFormData({ ...formData, mediaType: e.target.value })}
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mt-3">
                <Form.Label>Media Source URL</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.mediaSrc}
                  onChange={(e) => setFormData({ ...formData, mediaSrc: e.target.value })}
                />
              </Form.Group>

              <Form.Group className="mt-3">
                <Form.Check
                  type="checkbox"
                  label="Visible on Home Page"
                  checked={formData.visible}
                  onChange={(e) => setFormData({ ...formData, visible: e.target.checked })}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowUpdateModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleUpdate}>
              Update
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
};

export default AdvertisementManagement;
