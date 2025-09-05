import React, { useState, useEffect } from "react";
import {
  FaPlusCircle,
  FaTrashAlt,
  FaEdit,
  FaCar,
  FaCogs,
  FaGasPump,
  FaChair,
  FaDollarSign,
} from "react-icons/fa";
import {
  Modal,
  Button,
  Form,
  Card,
  Row,
  Col,
  Carousel,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import AdminDashboard from "./admindashboard";
import "./AdminCarBrandManagement.css";
import axios from 'axios';

const AdminCarBrandManagement = () => {
  const [brands, setBrands] = useState([]);
  const [cars, setCars] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [brandToUpdate, setBrandToUpdate] = useState(null);
  const [newBrandName, setNewBrandName] = useState("");
  const [selectedCar, setSelectedCar] = useState(null);
  const [showCarModal, setShowCarModal] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const carsPerPage = 3;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [brandsResponse, carsResponse] = await Promise.all([
          axios.get('http://localhost:3001/brands'),
          axios.get('http://localhost:3001/cars')
        ]);
  
        setBrands(brandsResponse.data); // ✅ fix is here
  
        setCars(carsResponse.data.map(car => ({
          ...car,
          images: typeof car.images === 'string' ? JSON.parse(car.images) : car.images
        })));
  
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
  
    fetchData();
  }, []);
  
  const carsForSelectedBrand =
    selectedBrand?.name === "All Cars"
      ? cars
      : cars.filter((car) => car.brand === selectedBrand?.name);

  // Handle page slice
  const totalPages = Math.ceil(carsForSelectedBrand.length / carsPerPage);
  const indexOfLastCar = currentPage * carsPerPage;
  const indexOfFirstCar = indexOfLastCar - carsPerPage;
  const currentCars = carsForSelectedBrand.slice(indexOfFirstCar, indexOfLastCar);

  // Reset to page 1 on brand change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedBrand]);

  // Scroll to top on page change (optional UX improvement)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  // Carousel auto-play
  useEffect(() => {
    if (showCarModal && selectedCar) {
      const interval = setInterval(() => {
        setCarouselIndex((prev) => (prev + 1) % selectedCar.images.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [showCarModal, selectedCar]);

  const handleAddBrand = async () => {
    if (!newBrandName.trim()) return alert("Brand name cannot be empty");
    
    try {
      // In a real app, you would also add this to your database
      const newBrand = {
        id: brands.length ? brands[brands.length - 1].id + 1 : 1,
        name: newBrandName.trim(),
      };
      setBrands([...brands, newBrand]);
      setShowAddModal(false);
      setNewBrandName("");
    } catch (err) {
      alert("Failed to add brand");
      console.error(err);
    }
  };

  const handleUpdateBrand = async () => {
    if (!newBrandName.trim()) return alert("Brand name cannot be empty");
    
    try {
      // In a real app, you would update all cars with the old brand name
      setBrands((prev) =>
        prev.map((b) =>
          b.id === brandToUpdate.id ? { ...b, name: newBrandName.trim() } : b
        )
      );
      setShowUpdateModal(false);
      setBrandToUpdate(null);
      setNewBrandName("");
    } catch (err) {
      alert("Failed to update brand");
      console.error(err);
    }
  };

  const handleDeleteBrand = async (id) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      try {
        // In a real app, you would also handle deleting associated cars
        setBrands((prev) => prev.filter((b) => b.id !== id));
        if (selectedBrand?.id === id) setSelectedBrand(null);
      } catch (err) {
        alert("Failed to delete brand");
        console.error(err);
      }
    }
  };

  if (loading) return <div className="text-center mt-5">Loading...</div>;
  if (error) return <div className="text-center mt-5 text-danger">Error: {error}</div>;

  return (
    <>
      <AdminDashboard />
      <div className="container" id="carbrandmanagement">
        <h2 className="mb-4 text-center">
          <FaCar className="me-2" />
          Car Brand Management
        </h2>

        <div className="d-flex flex-wrap gap-3 mb-4">
  <Card
    onClick={() => setSelectedBrand({ id: 0, name: "All Cars" })}
    className="text-center p-2 brand-card"
    style={{
      width: "120px", // smaller width
      height: "100px", // smaller height
      cursor: "pointer",
      border:
        selectedBrand?.name === "All Cars"
          ? "2px solid #8dc73f"
          : "1px solid #ccc",
    }}
  >
    <FaCar size={20} color="#007bff" className="mb-1" />
    <Card.Body style={{ padding: "0.5rem" }}>
      <Card.Title style={{ fontSize: "0.9rem" }}>All Cars</Card.Title>
      <Card.Text style={{ fontSize: "0.75rem" }} className="text-muted">
        {cars.length} cars
      </Card.Text>
    </Card.Body>
  </Card>

  {brands.map((brand) => {
    const carCount = cars.filter((car) => car.brand === brand.name).length;

    return (
      <Card
        key={brand.id}
        onClick={() => setSelectedBrand(brand)}
        className="text-center p-2 brand-card"
        style={{
          width: "115px",
          height: "100px",
          cursor: "pointer",
          border:
            selectedBrand?.id === brand.id
              ? "2px solid #8dc73f"
              : "1px solid #ccc",
        }}
      >
        <FaCar size={20} color="#8dc73f" className="mb-1" />
        <Card.Body style={{ padding: "0.5rem" }}>
          <Card.Title style={{ fontSize: "0.9rem" }}>{brand.name}</Card.Title>
          <Card.Text style={{ fontSize: "0.75rem" }} className="text-muted">
            {carCount} cars
          </Card.Text>
        </Card.Body>
      </Card>
            );
          })}
        </div>

        {selectedBrand && selectedBrand.name !== "All Cars" && (
          <div className="mb-4 p-3 bg-light rounded border" style={{ height: 60 }}>
            <h5 style={{ marginLeft: 230 }}>
              Selected Brand: <span className="text-success">{selectedBrand.name}</span>
            </h5>
           
          </div>
        )}

        {currentCars.length > 0 && (
          <>
            <Row className="mb-5">
              {currentCars.map((car) => (
                <Col md={4} key={car.id} className="mb-4">
                 <Card className="car-card">
  <Card.Img
    variant="top"
    src={car.images[carouselIndex % car.images.length]}
    style={{ height: "150px", objectFit: "cover" }}
  />
  <Card.Body style={{ padding: "0.5rem" }}>
    <Card.Title style={{ fontSize: "1rem" }}>{car.title}</Card.Title>
    <p style={{ fontSize: "0.85rem" }}><FaChair className="me-2" />Seats: {car.seats}</p>
    <p style={{ fontSize: "0.85rem" }}><FaGasPump className="me-2" />Fuel: {car.fuel}L ({car.fueltype})</p>
    <p style={{ fontSize: "0.85rem" }}><FaCogs className="me-2" />{car.transmission}</p>
    <p style={{ fontSize: "0.85rem" }}><FaDollarSign className="me-2" />{car.price},000 Rwf /day</p>
    <Button
      variant="outline-success"
      size="sm"
      onClick={() => {
        setSelectedCar(car);
        setCarouselIndex(0);
        setShowCarModal(true);
      }}
    >
      View Details
    </Button>
  </Card.Body>
</Card>

                </Col>
              ))}
            </Row>

            {/* Pagination */}
            {totalPages > 1 && (
              
              <div className=" justify-content-center" style={{marginTop:-30}}>
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="me-2"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                >
                  Previous
                </Button>

                {[...Array(totalPages)].map((_, index) => (
                  <Button
                    key={index}
                    variant={currentPage === index + 1 ? "primary" : "outline-secondary"}
                    size="sm"
                    className="me-1"
                    onClick={() => setCurrentPage(index + 1)}
                  >
                    {index + 1}
                  </Button>
                ))}

                <Button
                  variant="outline-primary"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}

      

     
        {/* Car Details Modal */}
        {selectedCar && (
          <Modal show={showCarModal} onHide={() => setShowCarModal(false)} size="lg" centered>
            <Modal.Header closeButton>
              <Modal.Title>{selectedCar.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Carousel activeIndex={carouselIndex} controls={false} indicators={false}>
                {selectedCar.images.map((img, i) => (
                  <Carousel.Item key={i}>
                    <img
                      src={img}
                      className="d-block w-100"
                      alt={`Slide ${i}`}
                      style={{ height: "400px", objectFit: "cover" }}
                    />
                  </Carousel.Item>
                ))}
              </Carousel>
              <div className="mt-3">
                <p><FaChair className="me-2" /> Seats: {selectedCar.seats}</p>
                <p><FaGasPump className="me-2" /> Fuel: {selectedCar.fuel}L ({selectedCar.fueltype})</p>
                <p><FaCogs className="me-2" /> Transmission: {selectedCar.transmission}</p>
                <p><FaDollarSign className="me-2" /> Price: ${selectedCar.price}/day</p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowCarModal(false)}>Close</Button>
            </Modal.Footer>
          </Modal>
        )}
      </div>
    </>
  );
};

export default AdminCarBrandManagement;