import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaUsers,
  FaCogs,
  FaGasPump,
  FaTags,
  FaEdit,
  FaTrashAlt,
  FaPlusCircle,
} from "react-icons/fa";
import { Modal, Button, Carousel, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import AdminDashboard from "./admindashboard";
import "./FeaturedCarsManagement.css";

const PAGE_SIZE = 3;

const FeaturedCarsManagement = () => {
  const [brands, setBrands] = useState([]);
  const [cars, setCars] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [carToEdit, setCarToEdit] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    brand: "",
    price: "",
    seats: "",
    transmission: "",
    fuel: "",
    fueltype: "",
    images: ["", "", "", "", ""],
  });

  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:3001/api/featured_cars");
        const data = res.data;
        setCars(data);

        const uniqueBrands = Array.from(new Set(data.map((c) => c.brand))).map((name, idx) => ({
          id: idx + 1,
          name,
        }));
        setBrands(uniqueBrands);
      } catch (err) {
        setError(err.message || "Failed to load featured cars");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredCars = selectedBrand
    ? cars.filter((car) => car.brand === selectedBrand.name)
    : cars;

  const pageCount = Math.ceil(filteredCars.length / PAGE_SIZE);
  const paginatedCars = filteredCars.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Modal handlers
  const openDetailModal = (car) => {
    setSelectedCar(car);
    setShowDetailModal(true);
  };
  const closeDetailModal = () => setShowDetailModal(false);

  const openEditModal = (car = null) => {
    if (car) {
      setCarToEdit(car);
      setFormData({ ...car, images: [...car.images] });
    } else {
      setCarToEdit(null);
      setFormData({
        title: "",
        brand: "",
        price: "",
        seats: "",
        transmission: "",
        fuel: "",
        fueltype: "",
        images: ["", "", "", "", ""],
      });
    }
    setShowEditModal(true);
  };
  const closeEditModal = () => setShowEditModal(false);

  const handleFormChange = (field, value, idx = null) => {
    if (field === "images" && idx !== null) {
      const imgs = [...formData.images];
      imgs[idx] = value;
      setFormData((prev) => ({ ...prev, images: imgs }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  // Save (add or update) car
  const handleSaveCar = async () => {
    if (!formData.title.trim() || !formData.brand.trim()) {
      return alert("Title and Brand are required");
    }

    try {
      let res;
      if (carToEdit) {
        res = await axios.put(
          `http://localhost:3001/api/featured_cars/${carToEdit.id}`,
          formData
        );
        setCars((prev) =>
          prev.map((c) => (c.id === carToEdit.id ? res.data : c))
        );
      } else {
        res = await axios.post(
          "http://localhost:3001/api/featured_cars",
          formData
        );
        setCars((prev) => [...prev, res.data]);
      }
      closeEditModal();
    } catch (err) {
      alert(err.message || "Save failed");
    }
  };

  // Delete car
  const handleDeleteCar = async (id) => {
    if (!window.confirm("Delete this car?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/featured_cars/${id}`);
      setCars((prev) => prev.filter((c) => c.id !== id));
      closeDetailModal();
    } catch (err) {
      alert(err.message || "Delete failed");
    }
  };

  const handleBrandSelect = (brand) => {
    setSelectedBrand(brand);
    setCurrentPage(1);
  };

  if (loading) return <p className="text-center my-5">Loading...</p>;
  if (error) return <p className="text-center text-danger my-5">{error}</p>;

  return (
    <>
      <AdminDashboard />
      <div className="container" id="featureredmanagement">
        <h2 className="text-center mb-4">Featured Cars Management</h2>

        {/* Brand Filters */}
        <div className="mb-4 d-flex flex-wrap gap-2 justify-content-center" style={{marginLeft:-210}}>
          <Button
            variant={!selectedBrand ? "success" : "outline-success"}
            onClick={() => handleBrandSelect(null)}
          >
            All Brands
          </Button>
          {brands.map((b) => (
            <Button
              key={b.id}
              variant={selectedBrand?.id === b.id ? "success" : "outline-success"}
              onClick={() => handleBrandSelect(b)}
            >
              {b.name}
            </Button>
          ))}
        </div>

        {/* Add New Car */}
        <div className="text-end mb-3" style={{marginTop:-62, marginRight:50}}>
          <Button variant="success" onClick={() => openEditModal(null)}>
            <FaPlusCircle /> New Featured Car
          </Button>
        </div>

        {/* Cars Grid */}
        <div className="row">
          {paginatedCars.length === 0 && <p className="text-center">No cars found.</p>}
          {paginatedCars.map((car) => (
            <div className="col-md-4 mb-4" key={car.id}>
              <div className="card h-100 border-success">
                <div className="position-relative">
                  <img
                    src={car.images[0]}
                    alt={car.title}
                    className="card-img-top"
                    style={{ height: 250, objectFit: "cover" }}
                  />
                  <span className="badge bg-success position-absolute top-0 end-0 m-2 px-3 py-2 fw-bold">
                    RWF {car.price},000/day
                  </span>
                </div>
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold">{car.title}</h5>
                  <ul className="list-unstyled mb-3" style={{ fontSize: "0.9rem" }}>
                    <li><FaUsers className="me-2" />Seats: {car.seats}</li>
                    <li><FaCogs className="me-2" />{car.transmission}</li>
                    <li><FaGasPump className="me-2" />{car.fuel}L ({car.fueltype})</li>
                  </ul>
                  <div className="mt-auto d-flex gap-2">
                    <Button variant="outline-success" onClick={() => openDetailModal(car)}>View Details</Button>
                    <Button variant="outline-primary" onClick={() => openEditModal(car)}><FaEdit /> Edit</Button>
                    <Button variant="outline-danger" onClick={() => handleDeleteCar(car.id)}><FaTrashAlt /> Delete</Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <nav className="d-flex justify-content-center align-items-center my-4">
          <Button variant="outline-success" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} className="me-2">
            Previous
          </Button>
          <span>Page {currentPage} of {pageCount}</span>
          <Button variant="outline-success" disabled={currentPage === pageCount || pageCount === 0} onClick={() => setCurrentPage((p) => p + 1)} className="ms-2">
            Next
          </Button>
        </nav>

        {/* Detail Modal */}
        <Modal show={showDetailModal} onHide={closeDetailModal} size="lg" centered>
          <Modal.Header closeButton><Modal.Title>{selectedCar?.title}</Modal.Title></Modal.Header>
          <Modal.Body>
            {selectedCar && (
              <>
                <Carousel>
                  {selectedCar.images.map((img, idx) => (
                    <Carousel.Item key={idx}>
                      <img className="d-block w-100" src={img} alt={`Slide ${idx+1}`} style={{ height: 400, objectFit: "cover" }} />
                    </Carousel.Item>
                  ))}
                </Carousel>
                <div className="mt-3">
                  <p><FaTags className="me-2" />RWF {selectedCar.price},000/day</p>
                  <p><FaUsers className="me-2" />Seats: {selectedCar.seats}</p>
                  <p><FaCogs className="me-2" />{selectedCar.transmission}</p>
                  <p><FaGasPump className="me-2" />Fuel: {selectedCar.fuel}L ({selectedCar.fueltype})</p>
                </div>
              </>
            )}
          </Modal.Body>
          <Modal.Footer><Button variant="secondary" onClick={closeDetailModal}>Close</Button></Modal.Footer>
        </Modal>

        {/* Edit & Add Modal */}
        <Modal show={showEditModal} onHide={closeEditModal} size="md" centered>
          <Modal.Header closeButton>
            <Modal.Title>{carToEdit ? "Edit Car" : "Add New Car"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              {/* Form Fields */}
              {["title", "brand", "price", "seats", "transmission", "fuel", "fueltype"].map((field) => (
                <Form.Group key={field} className="mb-3">
                  <Form.Label>{field.charAt(0).toUpperCase() + field.slice(1)}</Form.Label>
                  {field === "transmission" || field === "fueltype" ? (
                    <Form.Select value={formData[field]} onChange={(e) => handleFormChange(field, e.target.value)}>
                      <option value="">Select</option>
                      {(field === "transmission" ? ["Automatic", "Manual"] : ["Diesel", "Petrol", "Electric", "Hybrid"]).map(opt => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </Form.Select>
                  ) : (
                    <Form.Control type={["price", "seats", "fuel"].includes(field) ? "number" : "text"}
                      value={formData[field]} onChange={(e) => handleFormChange(field, e.target.value)} />
                  )}
                </Form.Group>
              ))}

              <Form.Label>Images (URL or Upload)</Form.Label>
              {formData.images.map((img, idx) => (
                <div key={idx} className="mb-3 d-flex gap-2 align-items-center">
                  <Form.Control type="text" placeholder={`Image URL #${idx + 1}`} value={img} onChange={(e) => handleFormChange("images", e.target.value, idx)} />
                  <Form.Control type="file" accept="image/*" onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) handleFormChange("images", URL.createObjectURL(file), idx);
                  }} />
                  {img && <img src={img} alt={`Preview ${idx+1}`} style={{ height: 40, width: 60, objectFit: "cover" }} />}
                </div>
              ))}
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={closeEditModal}>Cancel</Button>
            <Button variant="success" onClick={handleSaveCar}>{carToEdit ? "Save Changes" : "Add Car"}</Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
};

export default FeaturedCarsManagement;
