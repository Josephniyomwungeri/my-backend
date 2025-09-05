import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaCheckCircle, FaTimesCircle, FaWrench,FaUndo  } from "react-icons/fa";
import { Dropdown } from "react-bootstrap";
import { useLocation } from "react-router-dom";




import {
  FaUsers,
  FaCogs,
  FaGasPump,
  FaTags,
  FaEdit,
  FaTrashAlt,
  FaPlusCircle,
  FaFileExport,
} from "react-icons/fa";
import { Modal, Button, Carousel, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import AdminDashboard from "./admindashboard";

const PAGE_SIZE = 2;

const CarsManagement = () => {
  const [brands, setBrands] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [cars, setCars] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [carToEdit, setCarToEdit] = useState(null);
  const location = useLocation();
const queryParams = new URLSearchParams(location.search);
const searchQuery = queryParams.get("q");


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
  
  const getAvailableStatusOptions = (currentStatus) => {
    let options = ["available", "rented", "not available"];
  
    // ✅ Only show "returned" if current status is "rented"
    if (currentStatus === "rented") {
      options.push("returned");
    }
  
    return options.filter((s) => s !== currentStatus);
  };
  

  const handleStatusChange = async (carId, newStatus) => {
    try {
      const car = cars.find((c) => c.id === carId);
      if (!car) return;
  
      const updatedCar = { ...car, status: newStatus };
  
      await axios.put(`http://localhost:3001/cars/${carId}`, updatedCar);
  
      setCars((prevCars) =>
        prevCars.map((c) => (c.id === carId ? updatedCar : c))
      );
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Failed to update car status.");
    }
  };
  
  
  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [brandsRes, carsRes] = await Promise.all([
          axios.get("http://localhost:3001/brands"),
          axios.get("http://localhost:3001/cars"),
        ]);
        setBrands(brandsRes.data);
        setCars(
          carsRes.data.map((c) => ({
            ...c,
            images:
              typeof c.images === "string" ? JSON.parse(c.images) : c.images,
          }))
        );
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const filteredCars = selectedBrand
    ? cars.filter((c) => c.brand === selectedBrand.name)
    : cars;

  const pageCount = Math.ceil(filteredCars.length / PAGE_SIZE);

  const paginatedCars = filteredCars.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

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

  const uploadImage = (e, idx) => {
    const file = e.target.files[0];
    if (file) handleFormChange("images", URL.createObjectURL(file), idx);
  };

  const saveCar = async () => {
    if (!formData.title.trim() || !formData.brand.trim())
      return alert("Title and Brand required");
    try {
      if (carToEdit) {
        await axios.put(`http://localhost:3001/cars/${carToEdit.id}`, formData);
        setCars((prev) =>
          prev.map((c) => (c.id === carToEdit.id ? formData : c))
        );
      } else {
        const res = await axios.post(
          "http://localhost:3001/cars",
          formData
        );
        setCars((prev) => [...prev, res.data]);
        if (!brands.find((b) => b.name === formData.brand)) {
          await axios.post("http://localhost:3001/brands", {
            name: formData.brand,
          });
          setBrands((prev) => [
            ...prev,
            { id: prev.length + 1, name: formData.brand },
          ]);
        }
      }
      closeEditModal();
    } catch {
      alert("Save failed");
    }
  };

  const deleteCar = async (id) => {
    if (!window.confirm("Delete this car?")) return;
    try {
      await axios.delete(`http://localhost:3001/cars/${id}`);
      setCars((prev) => prev.filter((c) => c.id !== id));
      closeDetailModal();
    } catch {
      alert("Delete failed");
    }
  };

  const selectBrand = (brand) => {
    setSelectedBrand(brand);
    setCurrentPage(1);
  };

  const exportToCSV = () => {
    if (!filteredCars.length) return alert("No cars to export");
    const headers = [
      "ID",
      "Title",
      "Brand",
      "Price",
      "Seats",
      "Transmission",
      "Fuel",
      "Fuel Type",
      "Images",
    ];
    const rows = filteredCars.map((c) => [
      c.id,
      c.title,
      c.brand,
      c.price,
      c.seats,
      c.transmission,
      c.fuel,
      c.fueltype,
      c.images.join(" | "),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cars_export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };


 
  

  return (
    <>
      <AdminDashboard />
      <div className="container py-4" style={{ maxWidth: "900px", marginLeft: 300, marginTop: -500 }}>
        <h2 className="text-center mb-4">Cars Management</h2>

        {/* Brand Filters */}
        <div className="d-flex flex-wrap justify-content-center mb-3 gap-2">
          <Button
            variant={!selectedBrand ? "success" : "outline-success"}
            onClick={() => selectBrand(null)}
          >
            All Brands
          </Button>
          {brands.map((b) => (
            <Button
              key={b.id}
              variant={selectedBrand?.id === b.id ? "success" : "outline-success"}
              onClick={() => selectBrand(b)}
            >
              {b.name}
            </Button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="d-flex justify-content-between mb-3">
          <Button variant="success" onClick={() => openEditModal(null)}>
            <FaPlusCircle /> Add New
          </Button>
          <Button variant="info" onClick={exportToCSV}>
            <FaFileExport /> Export
          </Button>
        </div>

        {/* Cars Grid */}
        <div className="row">
          {paginatedCars.map((car) => (
            <div className="col-md-6 mb-4" key={car.id}>
              <div className="card h-100 border-primary">
                <div className="position-relative">
                  <img
                    src={car.images[0]}
                    alt={car.title}
                    className="card-img-top"
                    style={{ height: 200, objectFit: "cover" }}
                  />
                  <span className="badge bg-success position-absolute top-0 end-0 m-2">
                    RWF {car.price},000/Day
                  </span>
                </div>
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{car.title}</h5>
                  <ul className="list-unstyled" style={{ fontSize: "0.9rem" }}>
                    <li>
                      <FaUsers /> Seats: {car.seats}
                    </li>
                    <li>
                      <FaCogs /> {car.transmission}
                    </li>
                    <li>
                      <FaGasPump /> Fuel: {car.fuel}L ({car.fueltype})
                    </li>
                  </ul>
                  <div className="mt-auto d-flex gap-2">
                    <Button
                      variant="outline-primary"
                      onClick={() => openDetailModal(car)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="outline-warning"
                      onClick={() => openEditModal(car)}
                    >
                      <FaEdit /> Edit
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => deleteCar(car.id)}
                    >
                      <FaTrashAlt /> Delete
                    </Button>

                    <Dropdown>
  <Dropdown.Toggle
    variant={
      car.status === "available"
        ? "success"
        : car.status === "rented"
        ? "danger"
        : car.status === "returned"
        ? "info"
        : "secondary"
    }
    className="d-flex align-items-center gap-2"
    style={{ height: 40, fontSize: "0.9rem" }}
    size="sm"
  >
    {car.status === "available" && <FaCheckCircle />}
    {car.status === "rented" && <FaTimesCircle />}
    {car.status === "not available" && <FaWrench />}
    {car.status === "returned" && <FaUndo />}
    Status: {car.status.charAt(0).toUpperCase() + car.status.slice(1)}
  </Dropdown.Toggle>

  <Dropdown.Menu>
    {getAvailableStatusOptions(car.status).map((status) => (
      <Dropdown.Item
        key={status}
        onClick={() => handleStatusChange(car.id, status)}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Dropdown.Item>
    ))}
  </Dropdown.Menu>
</Dropdown>


 


                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-center gap-2">
          <Button
            variant="outline-success"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="align-self-center">
            Page {currentPage} of {pageCount}
          </span>
          <Button
            variant="outline-success"
            disabled={currentPage >= pageCount}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>

        {/* Detail Modal */}
        <Modal show={showDetailModal} onHide={closeDetailModal} size="lg" centered>
          <Modal.Header closeButton>
            <Modal.Title>{selectedCar?.title}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedCar && (
              <>
                <Carousel>
                  {selectedCar.images.map((img, i) => (
                    <Carousel.Item key={i}>
                      <img
                        className="d-block w-100"
                        src={img}
                        alt={`Slide ${i}`}
                        style={{ height: 400, objectFit: "cover" }}
                      />
                    </Carousel.Item>
                  ))}
                </Carousel>
                <div className="mt-3">
                  <p>
                    <FaTags /> RWF {selectedCar.price},000/day
                  </p>
                  <p>
                    <FaUsers /> Seats: {selectedCar.seats}
                  </p>
                  <p>
                    <FaCogs /> {selectedCar.transmission}
                  </p>
                  <p>
                    <FaGasPump /> Fuel: {selectedCar.fuel}L ({selectedCar.fueltype})
                  </p>
                </div>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={closeDetailModal}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Add/Edit Modal */}
        <Modal show={showEditModal} onHide={closeEditModal} size="md" centered>
          <Modal.Header closeButton>
            <Modal.Title>{carToEdit ? "Edit Car" : "Add New Car"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              {["title", "brand", "price", "seats", "transmission", "fuel", "fueltype"].map((f) => (
                <Form.Group key={f} className="mb-3">
                  <Form.Label>{f.charAt(0).toUpperCase() + f.slice(1)}</Form.Label>
                  {(f === "transmission" || f === "fueltype") ? (
                    <Form.Select
                      value={formData[f]}
                      onChange={(e) => handleFormChange(f, e.target.value)}
                    >
                      <option value="">Select</option>
                      {(
                        f === "transmission"
                          ? ["Automatic", "Manual"]
                          : ["Diesel", "Petrol", "Electric", "Hybrid"]
                      ).map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </Form.Select>
                  ) : (
                    <Form.Control
                      type={["price", "seats", "fuel"].includes(f) ? "number" : "text"}
                      value={formData[f]}
                      onChange={(e) => handleFormChange(f, e.target.value)}
                    />
                  )}
                </Form.Group>
              ))}

              <Form.Label>Images (URL or Upload)</Form.Label>
              {formData.images.map((img, idx) => (
                <div key={idx} className="mb-3 d-flex align-items-center gap-2">
                  <Form.Control
                    type="text"
                    placeholder={`Image URL #${idx + 1}`}
                    value={img}
                    onChange={(e) => handleFormChange("images", e.target.value, idx)}
                  />
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadImage(e, idx)}
                  />
                </div>
              ))}
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={closeEditModal}>Cancel</Button>
            <Button variant="success" onClick={saveCar}>
              {carToEdit ? "Save Changes" : "Add Car"}
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
};

export default CarsManagement;
