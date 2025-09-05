import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Import axios
import Header from './Header';
import { FaCogs, FaGasPump, FaTags, FaFilter, FaSearch, FaUsers } from 'react-icons/fa';
import { MdDirectionsCar, MdPeople } from 'react-icons/md';
import { Modal, Button, Carousel } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './CarRental.css';
import BookingForm from "./BookingForm";

const CarRental = () => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const typeParam = params.get("type");
  const seatsParam = params.get("seats");
  const brandParam = params.get("brand");

  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);
  

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(brandParam ? brandParam : 'All Types');

  const [selectedType, setSelectedType] = useState(typeParam ? typeParam : 'All Types');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [paused, setPaused] = useState([]);
  const [currentIndexes, setCurrentIndexes] = useState([]);
  const [cars, setCars] = useState([]); // state to store car data from backend
  const [loading, setLoading] = useState(true); // state to manage loading status

  const carsPerPage = 3;

  // Fetch car data from backend on component mount
  useEffect(() => {
    axios.get('http://localhost:3001/cars')
      .then(response => {
        setCars(response.data);  // Set cars from API response
        setLoading(false); // Set loading to false once data is fetched
        setPaused(Array(response.data.length).fill(false)); // Initialize paused array for auto-image cycling
        setCurrentIndexes(response.data.map(() => 0)); // Initialize image indexes
      })
      .catch(error => {
        console.error('Error fetching car data:', error);
        setLoading(false);
      });
  }, []);

  // Helper function to extract unique values (Brands, Types)
  const extractUnique = (arr, key) => ['All Types', ...Array.from(new Set(arr.map(item => item[key])))];

  const allBrands = extractUnique(cars, 'brand');
  const allTypes = extractUnique(cars, 'type');

  // Auto image cycling for cards
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndexes(prev =>
        prev.map((idx, i) =>
          paused[i] ? idx : (idx + 1) % (cars[i]?.images?.length || 1)
        )
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [paused]);

  const filteredCars = cars.filter(car => {
    const matchesSearch = car.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === 'All Types' || car.brand === selectedBrand;
    const matchesType = selectedType === 'All Types' || car.type === selectedType;
    const matchesSeats = seatsParam ? String(car.seats) === seatsParam : true;
  
    return matchesSearch && matchesBrand && matchesType && matchesSeats;
  });
  

  // Pagination
  const totalPages = Math.ceil(filteredCars.length / carsPerPage);
  const startIndex = (currentPage - 1) * carsPerPage;
  const currentCars = filteredCars.slice(startIndex, startIndex + carsPerPage);

  // Hover handlers to pause image cycling
  const handleMouseEnter = (index) => {
    setPaused(prev => {
      const copy = [...prev];
      copy[index] = true;
      return copy;
    });
  };

  const handleMouseLeave = (index) => {
    setPaused(prev => {
      const copy = [...prev];
      copy[index] = false;
      return copy;
    });
  };

  // Modal handlers
  const handleRent = (car) => {
    setSelectedCar(car);
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedCar(null);
  };

  const handleRentNow = (car) => {
    setSelectedCarForBooking(car);
    setShowBookingModal(true);
    handleClose(); // Close the car details modal
  };

  return (
    <>
      <Header />

      <div className="container my-5" style={{backgroundColor:"#eeecec"}}>

        {/* Search */}
        <div className="mb-4 d-flex justify-content-center" style={{ marginTop: -11 }}>
          <div style={{ position: 'absolute', width: '50%', left: '500px' }}>
            <FaSearch style={{ position: 'absolute', top: '10px', left: '12px', fontSize: '20px', color: '#aaa' }} />
            <input
              type="text"
              placeholder="Search by car title..."
              className="form-control ps-5"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{ width: 500 }} />
          </div>
        </div>

        {/* Sidebar for Brand and Type Selection */}
        <div className="row">
          <div className="col-md-3">
            <div className="mb-4">
              <h5><FaFilter className="me-2" />Filter by Brand</h5>
              {allBrands.map(brand => (
                <div key={brand} className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="brandFilter"
                    id={`brand-${brand}`}
                    checked={selectedBrand === brand}
                    onChange={() => {
                      setSelectedBrand(brand);
                      setCurrentPage(1);
                    }}
                  />
                  <label className="form-check-label" htmlFor={`brand-${brand}`}>
                    {brand}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Cars Grid */}
          <div className="col-md-9" style={{ padding: 30 }}>
            <div className="row">
              {loading ? (
                <div className="text-center fs-5 text-muted">Loading cars...</div>
              ) : (
                currentCars.length > 0 ? (
                  currentCars.map((car, idx) => {
                    const originalIndex = cars.findIndex(c => c.id === car.id);
                    const currentImageIndex = currentIndexes[originalIndex] || 0;

                    return (
                      <div
                      key={car.id}
                      className="col-lg-4 col-md-6 mb-4"
                      onMouseEnter={() => handleMouseEnter(originalIndex)}
                      onMouseLeave={() => handleMouseLeave(originalIndex)}
                    >
                      <div className="card h-100 shadow-sm">
                        <img
                          src={car.images[currentImageIndex]}
                          className="card-img-top"
                          alt={car.title}
                          style={{ height: '200px', objectFit: 'cover' }}
                        />
                        <div className="card-body">
                          <h5 className="card-title fw-bold">{car.title}</h5>
                          <p className="card-text mb-1">
                            <FaTags /> {car.price} RWF / day
                          </p>
                          <div className="card-text mb-2">
                            <span>
                              <MdPeople /> {car.seats} seats &nbsp;
                            </span><br></br>
                            <span>
                              <FaCogs /> {car.transmission} &nbsp;
                            </span><br></br>
                            <span>
                              <FaGasPump /> {car.fuel} {car.fueltype}
                            </span>
                          </div>
                          <Button className="w-100" id="viewforrent" onClick={() => handleRent(car)}>
                            View For Rent
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    );
                  })
                ) : (
                  <div className="text-center fs-5 text-muted">No cars found matching your criteria.</div>
                )
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <nav aria-label="Car pagination">
                <ul className="pagination justify-content-center">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}>
                      Previous
                    </button>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li key={i + 1} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage(i + 1)}>
                        {i + 1}
                      </button>
                    </li>
                  ))}
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}>
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            )}
          </div>
        </div>

        {/* Modal for Rent Now */}
        <Modal show={showModal} onHide={handleClose}>
          <Modal.Header closeButton>
            <Modal.Title>{selectedCar?.title}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Carousel>
              {selectedCar?.images.map((img, index) => (
                <Carousel.Item key={index}>
                  <img
                    className="d-block w-100"
                    src={img}
                    alt={`${selectedCar.title} slide ${index + 1}`}
                    style={{ maxHeight: '400px', objectFit: 'cover' }}
                  />
                </Carousel.Item>
              ))}
            </Carousel>
            <p className="mt-3">
              Price: {selectedCar?.price},000 RWF / day<br />
              Seats: {selectedCar?.seats}<br />
              Transmission: {selectedCar?.transmission}<br />
              Fuel: {selectedCar?.fuel} {selectedCar?.fueltype}
            </p>
            </Modal.Body>
            <Modal.Footer>
  <Button id='viewforrent' onClick={() => handleRentNow(selectedCar)}>Rent Now</Button>
  <Button variant="secondary" onClick={handleClose}>Close</Button>
</Modal.Footer>
        </Modal>

         {/* Booking Modal */}
      {showBookingModal && (
        <Modal
          show={showBookingModal}
          onHide={() => setShowBookingModal(false)}
          size="lg"
          centered
        >
          <Modal.Body style={{ padding: 0 }}>
            <BookingForm 
              selectedCar={selectedCarForBooking} 
              onClose={() => setShowBookingModal(false)} 
            />
          </Modal.Body>
        </Modal>
      )}

      </div>
    </>
  );
};

export default CarRental;
