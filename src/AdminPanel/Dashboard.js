import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Chart from "react-apexcharts";
import AdminDashboard from "./admindashboard";
import { Link } from "react-router-dom";
import {
  FaMoneyBillWave,
  FaShoppingCart,
  FaCarSide,
  FaCar,
  FaChartBar,
  FaClipboardList,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { Modal, Button } from "react-bootstrap";
import axios from "axios";

const Dashboard = () => {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showCarTypeModal, setShowCarTypeModal] = useState(false);
  const [showBookingStatusModal, setShowBookingStatusModal] = useState(false);
  const navigate = useNavigate();

  
  const [bookingSeries, setBookingSeries] = useState([{ name: "Bookings", data: [] }]);
  const [donutSeries, setDonutSeries] = useState([]);
  const [carTypesData, setCarTypesData] = useState([]);

  // New state for summary values
 
  const [newBookingsCount, setNewBookingsCount] = useState(0);
  const [bookingsDailyChange, setBookingsDailyChange] = useState("+0%");
  const [rentedCarsCount, setRentedCarsCount] = useState(0);
const [rentedCarsChange, setRentedCarsChange] = useState("+0%");

const [availableCarsCount, setAvailableCarsCount] = useState(0);
const [availableCarsList, setAvailableCarsList] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [dailyChange, setDailyChange] = useState("+0%");

  const calculateDailyChange = (dailyRevenue) => {
    if (!dailyRevenue || dailyRevenue.length < 2) return "+0%";
  
    const today = dailyRevenue[0]?.daily_revenue || 0;
    const yesterday = dailyRevenue[1]?.daily_revenue || 0;
  
    if (yesterday === 0) {
      return today > 0 ? "New" : "+0%";
    }
  
    let change = ((today - yesterday) / yesterday) * 100;
  
    if (change > 100) change = 100;  // Cap at 100%
  
    return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
  };


const calculateBookingDailyChange = (dailyData) => {
  if (!dailyData || dailyData.length < 2) return "+0%";

  const today = dailyData[0]?.count || 0;
  const yesterday = dailyData[1]?.count || 0;

  if (yesterday === 0) {
    return today > 0 ? "New" : "+0%";
  }

  let change = ((today - yesterday) / yesterday) * 100;

  if (change > 100) change = 100;  // Cap at 100%

  return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
};

// FETCH REVENUE AND SET STATE
useEffect(() => {
  const fetchRevenue = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/total-revenue');
      const { totalRevenue, dailyRevenue } = response.data;

      setTotalRevenue(totalRevenue || 0);
      setDailyChange(calculateDailyChange(dailyRevenue));
    } catch (error) {
      console.error('Error fetching revenue:', error);
    }
  };

  fetchRevenue();
}, []);



  useEffect(() => {
    // Your existing fetchData code...
  
    const fetchRentedCarsStats = async () => {
      try {
        const res = await axios.get("http://localhost:3001/stats/rented-cars");
        setRentedCarsCount(res.data.count);
        setRentedCarsChange(res.data.change);
      } catch (error) {
        console.error("Failed to fetch rented cars stats", error);
      }
    };
  
    fetchRentedCarsStats();
  }, []);

  
useEffect(() => {
  const fetchAvailableCarsStats = async () => {
    try {
      const res = await axios.get("http://localhost:3001/stats/available-cars");
      setAvailableCarsCount(res.data.count);
      setAvailableCarsList(res.data.cars);
    } catch (error) {
      console.error("Failed to fetch available cars stats", error);
    }
  };

  fetchAvailableCarsStats();
}, []);



  useEffect(() => {
    const fetchBookings = async () => {
      try {
        // Fetch all transactions
        const res = await axios.get("http://localhost:3001/api/rental-transactions");
        const bookings = res.data || [];

        // Count total bookings
        setNewBookingsCount(bookings.length);

        // Calculate daily counts (group by date created_at)
        const dailyCounts = bookings.reduce((acc, booking) => {
          const date = booking.created_at.split("T")[0]; // Get YYYY-MM-DD
          acc[date] = (acc[date] || 0) + 1;
          return acc;
        }, {});

        // Convert to array and sort descending by date
        const dailyCountsArr = Object.entries(dailyCounts)
          .map(([date, count]) => ({ date, count }))
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        // Calculate daily change using the top two days
        setBookingsDailyChange(calculateBookingDailyChange(dailyCountsArr));
      } catch (error) {
        console.error("Error fetching bookings:", error);
      }
    };

    fetchBookings();
  }, []);



  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const res = await axios.get("http://localhost:3001/api/reservations");
        const bookings = res.data;

       

        // Total earnings
        const total = bookings.reduce((acc, b) => acc + (b.price || 0), 0);
        setTotalRevenue(total);

        // Earnings per month
        const earningsPerMonth = {};
        bookings.forEach((b) => {
          const month = new Date(b.booking_date).toLocaleString("default", { month: "short" });
          earningsPerMonth[month] = (earningsPerMonth[month] || 0) + (b.price || 0);
        });



        // Booking count per weekday
        const bookingCount = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
        bookings.forEach((b) => {
          const day = new Date(b.booking_date).toLocaleString("default", { weekday: "short" });
          bookingCount[day] = (bookingCount[day] || 0) + 1;
        });
        setBookingSeries([{ name: "Bookings", data: Object.values(bookingCount) }]);

        // Booking status donut
        const statusCount = bookings.reduce((acc, b) => {
          acc[b.status] = (acc[b.status] || 0) + 1;
          return acc;
        }, {});
        useEffect(() => {
          if (bookings.length > 0) {
            const statusCount = bookings.reduce((acc, b) => {
              acc[b.status] = (acc[b.status] || 0) + 1;
              return acc;
            }, {});
        
            setDonutSeries([
              statusCount.rejected || 0,   // index 0: Failed
              statusCount.pending || 0,  // index 1: Pending
              statusCount.approved || 0      // index 2: Approved
            ]);
          }
        }, [bookings]);
        

        // Count rented cars from bookings (assumes status = 'rented' or similar)
        const rentedCount = bookings.filter((b) => b.status === "rented").length;
        setRentedCarsCount(rentedCount);

      } catch (err) {
        console.error("Error fetching reservation data", err);
      }
    };

    const fetchCars = async () => {
      try {
        const res = await axios.get("http://localhost:3001/cars");
        const cars = res.data;

        const brandCounts = cars.reduce((acc, car) => {
          acc[car.brand] = (acc[car.brand] || 0) + 1;
          return acc;
        }, {});
        setCarTypesData(
          Object.entries(brandCounts).map(([label, value]) => ({ label, value }))
        );

        // Count available cars (assumes availability flag)
        const availableCount = cars.filter((car) => car.availability === "available").length;
        setAvailableCarsCount(availableCount);

      } catch (err) {
        console.error("Error fetching car data", err);
      }
    };

    fetchReservations();
    fetchCars();
  }, []);

  const summary = [
    {
    label: "Total Revenue",
    value: ` ${totalRevenue.toLocaleString()} frw`,
    // change: dailyChange,
    icon: <FaMoneyBillWave />, // ✅ Must be JSX (with angle brackets)
    bgColor: "#d4edda",
    description: "Cars for rental",
    
    
  },
  {
    label: "Bookings",
    value: newBookingsCount,
    // change: bookingsDailyChange,
    icon: <FaShoppingCart />,
    bgColor: "#fff3cd",
    link: "/bookings-management",
    description: "Cars for rental",
  },
  {
    label: "Rented Cars",
    value: rentedCarsCount,
    // change: rentedCarsChange,
    icon: <FaCarSide />,
    bgColor: "#cce5ff",
    link: "/cars-management",

    description: "Cars for rental",
  },
  {
    label: "Available Cars",
    value: availableCarsCount,
    icon: <FaCar />,
    bgColor: "#f8d7da",
    link: "/cars-management",
     description: "Cars for rental", // ← You can display this below the label
  }
  
  ];
  
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); // default current year

const handleYearChange = (e) => {
  setSelectedYear(parseInt(e.target.value));
};


  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const [earningsSeries, setEarningsSeries] = useState([{ data: new Array(12).fill(0) }]);
const [earningsOptions, setEarningsOptions] = useState({
  chart: { type: "area", toolbar: { show: false } },
  dataLabels: { enabled: false },
  stroke: { curve: "smooth", colors: ["#a5cf4c"] },
  fill: {
    type: "gradient",
    gradient: { shadeIntensity: 1, opacityFrom: 0.5, opacityTo: 0 }
  },
  xaxis: { categories: months },
  tooltip: { y: { formatter: (val) => `RWF ${val}` } },
});

useEffect(() => {
  axios.get(`http://localhost:3001/api/earnings-summary?year=${selectedYear}`)
    .then(res => {
      // res.data.series is expected to be an array of 12 numbers (one per month)
      const data = res.data.series;

      // If data length is less than 12, fill missing months with 0
      const fullYearData = new Array(12).fill(0);
      data.forEach((value, index) => {
        fullYearData[index] = value;
      });

      setEarningsSeries([{ data: fullYearData }]);
    })
    .catch(err => console.error('Error fetching earnings summary:', err));
}, [selectedYear]);


useEffect(() => {
  axios.get('http://localhost:3001/api/booking-overview')
    .then(res => {
      setBookingSeries([{ data: res.data }]);
    })
    .catch(err => console.error('Error fetching booking overview:', err));
}, []);


const bookingOptions = {
  chart: { toolbar: { show: false } },
  xaxis: { categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  colors: ["#a5cf4c"],
};


  
 

const donutOptions = {
  labels: ["Rejected", "Pending", "Approved"],
  colors: ["#090707FF", "#a5cf4c", "#046333"],
  legend: { show: false },
  dataLabels: {
    formatter: (val, opts) => `${val.toFixed(1)}%`,
  }
};



  useEffect(() => {
    axios.get("http://localhost:3001/api/booking-status-summary")
      .then(res => {
        const data = res.data;
        setDonutSeries([
          data.rejected || 0,
          data.pending || 0,
          data.approved || 0
        ]);
      })
      .catch(err => console.error("Error fetching booking status:", err));
  }, []);
  

  return (
    <>
      <AdminDashboard />
      

<div
  className="container-fluid p-4"
  style={{ backgroundColor: "#f9fafb", width: 900, marginLeft: 300, marginTop: -490 }}
>
  <div className="row g-3">
    {summary.map((item, i) => {
      const cardContent = (
        <div className="card shadow-sm p-3" style={{ backgroundColor: item.bgColor }}>
          <div className="d-flex align-items-center">
            <div style={{ fontSize: 30, marginRight: 15 }}>{item.icon}</div>
            <div>
              <h5 className="mb-0">{item.value}</h5>
              <small className="text-muted">{item.label}</small>
             
            </div>
          </div>
          {item.description && 
          <div className="small" style={{marginTop:10, marginLeft:45}}>{item.description}</div>}
         {item.change && (
  <div className="text-end mt-2">
    <span
      className="small"
      style={{
        color: item.change.includes('-') ? 'red' : '#046333',
        fontWeight: 'bold'
      }}
    >
      {item.change} {item.change.includes('-') ? '↓' : '↑'}
    </span>
  </div>
)}

        </div>
      );

      return (
        <div className="col-md-3" key={i}>
          {item.link ? (
            <Link to={item.link} style={{ textDecoration: "none", color: "inherit" }}>
              {cardContent}
            </Link>
          ) : (
            cardContent
          )}
        </div>
      );
    })}
  </div>



  <div className="row mt-4 g-4">
  <div className="col-md-8">
    <div className="card shadow-sm p-4 h-100">
      <div className="d-flex justify-content-between align-items-center">
        <h6>Earnings Summary</h6>
        
        <select className="form-select form-select-sm w-auto" value={selectedYear} onChange={handleYearChange}>
  <option value={2025}>2025</option>
  <option value={2026}>2026</option>
  <option value={2027}>2027</option>
  <option value={2028}>2028</option>
  <option value={2029}>2029</option>
  <option value={2030}>2030</option>
  {/* Add more years as needed */}
</select>

</div>
      <Chart options={earningsOptions} series={earningsSeries} type="area" height={200} />
    </div>
  </div>



          <div className="col-md-4">
            <div className="row g-3">
              <div className="col-6">
                <div className="card shadow-sm p-3 h-100" role="button" onClick={() => setShowBookingModal(true)}>
                  <div className="d-flex align-items-center mb-2"><FaChartBar className="me-2 text-primary" /><h6 className="mb-0">Booking Overview</h6></div>
                  <p className="text-muted small">Click to view chart</p>
                </div>
              </div>
              <div className="col-6">
                <div className="card shadow-sm p-3 h-100" role="button" onClick={() => setShowCarTypeModal(true)}>
                  <div className="d-flex align-items-center mb-2"><FaCarSide className="me-2 text-success" /><h6 className="mb-0">Car Brand</h6></div>
                  <p className="text-muted small">Click to view details</p>
                </div>
              </div>
              <div className="col-6">
                <div className="card shadow-sm p-3 h-100" role="button" onClick={() => setShowBookingStatusModal(true)}>
                  <div className="d-flex align-items-center mb-2"><FaClipboardList className="me-2 text-warning" /><h6 className="mb-0">Booking Status</h6></div>
                  <p className="text-muted small">Click to view status</p>
                </div>
              </div>
              <div className="col-6">
                <div className="card shadow-sm p-3 h-100" role="button" onClick={() => navigate("/otherservices")}>
                  <div className="d-flex align-items-center mb-2"><FaCar className="me-2 text-info" /><h6 className="mb-0">Other Services</h6></div>
                  <p className="text-muted small">Go to available cars</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Overview Modal */}
    
      <Modal show={showBookingModal} onHide={() => setShowBookingModal(false)} size="lg">
  <Modal.Header closeButton>
    <Modal.Title>Booking Overview</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <Chart options={bookingOptions} series={bookingSeries} type="bar" height={250} />
  </Modal.Body>
</Modal>



      {/* Car Types Modal */}
      <Modal show={showCarTypeModal} onHide={() => setShowCarTypeModal(false)}>
        <Modal.Header closeButton><Modal.Title>Car Brand</Modal.Title></Modal.Header>
        <Modal.Body>
          {carTypesData.map((car, i) => (
            <div key={i} className="mb-2">
              <div className="d-flex justify-content-between"><span>{car.label}</span><span>{car.value}</span></div>
              <div className="progress"><div className="progress-bar bg-dark" style={{ width: `${car.value}%` }}></div></div>
            </div>
          ))}
        </Modal.Body>
      </Modal>

      {/* Booking Status Modal */}
      <Modal show={showBookingStatusModal} onHide={() => setShowBookingStatusModal(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Booking Status</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <Chart options={donutOptions} series={donutSeries} type="donut" height={200} />
    <ul className="list-unstyled mt-3 small">
      <li><span className="badge me-2" style={{ backgroundColor: "#090707FF" }}>&nbsp;</span> Rejected ({donutSeries[0]})</li>
      <li><span className="badge me-2" style={{ backgroundColor: "#a5cf4c" }}>&nbsp;</span> Pending ({donutSeries[1]})</li>
      <li><span className="badge me-2" style={{ backgroundColor: "#046333" }}>&nbsp;</span> Approved ({donutSeries[2]})</li>
    </ul>
  </Modal.Body>
</Modal>

    </>
  );
};

export default Dashboard;