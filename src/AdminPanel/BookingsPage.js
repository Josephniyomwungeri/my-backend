import React, { useState, useEffect, useRef } from "react";
import { Button, Form, Table, Modal } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import AdminDashboard from "./admindashboard";
import axios from "axios";
import { FaCheck, FaTimes, FaEdit, FaTrash,FaInbox,FaUndo,FaBoxOpen } from "react-icons/fa";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


const PAGE_SIZE = 3;

const initialVisibility = {
  bookingNo: true,
  fullName: true,
  email: true,
  phone: true,
  carId: true,
  departureDate: true,
  returnDate: true,
  days: true,
  carPrice: true,
  totalAmount: true,
  purpose: true,
  driverSupport: true,
  selectedProvinces: true,
  identificationType: true,
  identificationValue: true,
  paymentMethod: true,
  communicationChannels: true,
  status: true,
  statusAction: true,

  // 🆕 License-specific fields
  licensePermit: true,
  licenseLocation: true,
  licenseExpiryDate: true,
};


const BookingsPage = () => {
  const resetFilters = () => {
    setSelectedStatus("");
    setDepartureDate("");
    setReturnDate("");
  };

  const [selectedStatus, setSelectedStatus] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  
  const [bookings, setBookings] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [columnVisibility, setColumnVisibility] = useState(initialVisibility);
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [modalShow, setModalShow] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [formData, setFormData] = useState({});
  const dropdownRef = useRef(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
const [currentBookingId, setCurrentBookingId] = useState(null);
const [responseMessage, setResponseMessage] = useState("");
const [currentAction, setCurrentAction] = useState("");

const handleOpenModal = (bookingId, action) => {
  setCurrentBookingId(bookingId);
  setCurrentAction(action);

  // Find the booking and pre-fill response if exists
  const booking = bookings.find((b) => b.id === bookingId);
  setResponseMessage(booking?.response || "");

  setShowResponseModal(true);
};


const handleCloseModal = () => {
  setShowResponseModal(false);
  setCurrentBookingId(null);
  setCurrentAction("");
  setResponseMessage("");
};

const handleSubmitResponse = async () => {
  try {
    const booking = bookings.find((b) => b.id === currentBookingId);

    // Update status in database
    await axios.put(
      `http://localhost:3001/api/rental-transactions/${currentBookingId}`,
      { ...booking, status: currentAction, response: responseMessage }
    );

    await axios.post("http://localhost:3001/api/status-send-email", {
  email: booking.email,
  full_names: booking.full_names,
  phone: booking.phone,
  driver_support: booking.driver_support,
  selected_provinces: booking.selected_provinces,
  identification_type: booking.identification_type,
  identification_value: booking.identification_value,
  purpose: booking.purpose,
  departure_date: booking.departure_date,
  return_date: booking.return_date,
  days: booking.days,
  car_price: booking.car_price,
  total_amount: booking.total_amount,
  payment_method: booking.payment_method,
  status: currentAction, // new status
  response: booking.response,
  booking_number: booking.booking_number,

  // ✅ Add these fields:
  license_permit: booking.license_permit,
  license_location: booking.license_location,
  license_expiry_date: booking.license_expiry_date,
});

    // Update UI
    setBookings((prev) =>
      prev.map((b) =>
        b.id === currentBookingId
          ? { ...b, status: currentAction, response: responseMessage }
          : b
      )
    );

    setShowResponseModal(false);
  } catch (err) {
    console.error("Failed to update booking:", err);
    alert("Failed to update booking.");
  }
};



    

  const fetchBookings = async () => {
    try {
      const res = await axios.get("http://localhost:3001/api/rental-transactions");
      setBookings(res.data);
      setCurrentPage(1);
    } catch (err) {
      console.error("Error fetching rental transactions:", err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const pageCount = Math.ceil(bookings.length / PAGE_SIZE);
  
  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = selectedStatus === "" || b.status.toLowerCase() === selectedStatus.toLowerCase();
    const matchesDeparture = departureDate === "" || b.departure_date.startsWith(departureDate);
    const matchesReturn = returnDate === "" || b.return_date.startsWith(returnDate);
  
    return matchesStatus && matchesDeparture && matchesReturn;
  });
  
  // Apply pagination after filtering
  const paginatedFilteredBookings = filteredBookings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const toggleColumn = (key) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowColumnDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this rental transaction?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/rental-transactions/${id}`);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const booking = bookings.find((b) => b.id === id);
      await axios.put(`http://localhost:3001/api/rental-transactions/${id}`, { ...booking, status });
      
      // Send email to the customer
      await axios.post('http://localhost:3001/api/status-send-email', {
        email: booking.email,
        full_names: booking.full_names,
        phone: booking.phone,
        driver_support: booking.driver_support,
        selected_provinces: booking.selected_provinces,
        identification_type: booking.identification_type,
        identification_value: booking.identification_value,
        purpose: booking.purpose,
        departure_date: booking.departure_date,
        return_date: booking.return_date,
        days: booking.days,
        car_price: booking.car_price,
        total_amount: booking.total_amount,
        payment_method: booking.payment_method,
        status: status, // Include the new status in the email
      });
  
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
    } catch (err) {
      console.error("Status update failed:", err);
    }
  };
  

  const openModal = (booking = null) => {
    setEditingBooking(booking);
    if (booking) {
      setFormData(booking);
    } else {
      setFormData({
        full_names: "",
        phone: "",
        email: "",
        car_id: "",
        departure_date: "",
        return_date: "",
        days: 1,
        car_price: 0,
        total_amount: 0,
        purpose: "",
        driver_support: "",
        selected_provinces: "",
        identification_type: "",
        identification_value: "",
        payment_method: "",
        communication_channels: "",
        status: "Pending",
      });
    }
    setModalShow(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      if (editingBooking) {
        // Edit
        await axios.put(`http://localhost:3001/api/rental-transactions/${editingBooking.id}`, formData);
      } else {
        // Add
        const res = await axios.post("http://localhost:3001/api/rental-transactions", formData);
        setBookings((prev) => [res.data, ...prev]);
      }
      setModalShow(false);
      fetchBookings();
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  const handleReset = () => {
    fetchBookings();
  };

  const exportToExcel = () => {
    const exportData = filteredBookings.map((b) => ({
      ID: b.id,
      "Full Name": b.full_names,
      Email: b.email,
      Phone: b.phone,
      "Car ID": b.car_id,
      "Departure Date": b.departure_date?.split("T")[0],
      "Return Date": b.return_date?.split("T")[0],
      Days: b.days,
      "Car Price": b.car_price,
      "Total Amount": b.total_amount,
      Purpose: b.purpose,
      "Driver Support": b.driver_support,
      "Selected Provinces": b.selected_provinces,
      "ID Type": b.identification_type,
      "ID Value": b.identification_value,
      "Payment Method": b.payment_method,
      "Communication Channels": b.communication_channels,
      Status: b.status,
      BookingNo: b.booking_number,
      "License Permit": b.license_permit,
      "License Location": b.license_location,
      "License Expiry Date": b.license_expiry_date?.split("T")[0], // clean up datetime
    }));
    
  
    const ws = XLSX.utils.json_to_sheet(exportData);
  
    // Set custom column widths (width in characters)
    ws['!cols'] = [
      { wch: 8 },    // ID
      { wch: 20 },   // Full Name
      { wch: 30 },   // Email
      { wch: 15 },   // Phone
      { wch: 10 },   // Car ID
      { wch: 15 },   // Departure Date
      { wch: 15 },   // Return Date
      { wch: 8 },    // Days
      { wch: 15 },   // Car Price
      { wch: 18 },   // Total Amount
      { wch: 20 },   // Purpose
      { wch: 20 },   // Driver Support
      { wch: 30 },   // Selected Provinces
      { wch: 15 },   // ID Type
      { wch: 25 },   // ID Value
      { wch: 20 },   // Payment Method
      { wch: 25 },   // Communication Channels
      { wch: 12 },   // Status
    ];
  
    // Optional: freeze top row for better UX in Excel
    ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  
    // Optional: make headers bold
    const headerKeys = Object.keys(exportData[0] || {});
    headerKeys.forEach((key, colIdx) => {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: colIdx });
      if (!ws[cellAddress]) return;
      ws[cellAddress].s = {
        font: { bold: true },
      };
    });
  
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bookings");
  
    // Export with formatting support
    const excelBuffer = XLSX.write(wb, {
      bookType: "xlsx",
      type: "array",
      cellStyles: true, // only works with certain libraries like xlsx-style
    });
  
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "CarRentalBookings.xlsx");
  };
  
  
  const exportToPDF = () => {
    // Custom wide page (500mm width x 297mm height) in landscape
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [500, 297], // Custom very wide page
    });
  
    doc.setFontSize(12);
    doc.text("Car Rental Bookings", 14, 16);
  
    const columns = [
      "ID", "Full Name", "Email", "Phone", "Car ID", "Departure", "Return",
      "Days", "Car Price", "Total", "Purpose", "Driver", "Provinces",
      "ID Type", "ID Value", "Payment", "Channel", "Status", "Booking Number",
      "License Permit", "License Location", "License Expiry"
    ];
    
    const rows = filteredBookings.map((b) => [
      b.id,
      b.full_names,
      b.email,
      b.phone,
      b.car_id,
      b.departure_date?.split("T")[0],
      b.return_date?.split("T")[0],
      b.days,
      b.car_price,
      b.total_amount,
      b.purpose,
      b.driver_support,
      b.selected_provinces,
      b.identification_type,
      b.identification_value,
      b.payment_method,
      b.communication_channels,
      b.status,
      b.booking_number,
      b.license_permit || 'N/A',
      b.license_location || 'N/A',
      b.license_expiry_date?.split("T")[0] || 'N/A',
    ]);
    
  
    autoTable(doc, {
      startY: 20,
      head: [columns],
      body: rows,
      styles: {
        fontSize: 9,
        cellPadding: 4,
        overflow: 'linebreak',
      },
      theme: 'grid',
      headStyles: {
        fillColor: [141, 199, 63],
        textColor: 255,
        fontStyle: 'bold',
      },
      didDrawPage: (data) => {
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, doc.internal.pageSize.height - 10);
      }
    });
  
    doc.save("CarRentalBookings.pdf");
  };
  
  

  return (
    <>
      <AdminDashboard />

      <div
        style={{
          position: "fixed",
          top: 30,
          left: 300,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
          padding: "20px",
          overflow: "hidden",
        }}
      >
        <h4 className="mb-3">View Car Rental Transactions</h4>

        <div style={{ position: "relative", zIndex: 100, overflow: "visible" }}>
  <div className="bg-light p-3 rounded mb-4">
    <div className="row g-3 align-items-center">

      {/* Status Filter */}
      <div className="col-md-4">
        <Form.Select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
        >
          <option value="">Choose Status</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </Form.Select>
      </div>

      {/* Departure Date Filter */}
      <div className="col-md-4">
        <Form.Control
          type="date"
          value={departureDate}
          onChange={(e) => setDepartureDate(e.target.value)}
        />
      </div>

      {/* Return Date Filter */}
      <div className="col-md-4">
        <Form.Control
          type="date"
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
        />
      </div>

    </div>
  </div>
 


          
          <div className="col-md-6 d-flex justify-content-end gap-2" style={{marginLeft:446}}>
          <Button variant="outline-success" onClick={exportToExcel}>
    Export to Excel
  </Button>
  <Button variant="outline-danger" onClick={exportToPDF}>
    Export to PDF
  </Button>
            <button 
              type="button" 
              className="btn btn-danger w-10" 
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </div>

          <div className="row mt-3 align-items-center">
            <div
              className="mb-3 d-flex justify-content-end position-relative"
              ref={dropdownRef}
              style={{ width: "100%", marginTop: -298, marginLeft:-25 }}
            >
              <Button
                onClick={() => setShowColumnDropdown((prev) => !prev)}
                style={{backgroundColor:"#8dc73f", color:"white", borderColor:"#8dc73f"}}>
                Column Visibility
              </Button>
              {showColumnDropdown && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    zIndex: 1000,
                    backgroundColor: "#fff",
                    border: "1px solid #ccc",
                    borderRadius: 5,
                    padding: "10px",
                    minWidth: 250,
                    boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  {Object.keys(columnVisibility).map((colKey) => (
                    <div
                      key={colKey}
                      className="d-flex justify-content-between align-items-center mb-2"
                      style={{ textTransform: "capitalize" }}
                    >
                      <span>{colKey.replace(/([A-Z])/g, " $1")}</span>
                      <Form.Check
                        type="switch"
                        checked={columnVisibility[colKey]}
                        onChange={() => toggleColumn(colKey)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            flexGrow: 1,
            overflow: "auto",
            border: "1px solid #ddd",
            borderRadius: 5,
            padding: 10,
            backgroundColor: "#fff",
          }}
        >
          <Table
            striped
            bordered
            hover
            responsive
            className="text-center align-middle"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
              fontSize: "14px",
              verticalAlign: "middle",
            }}
          >
            <thead>
              <tr>
                {columnVisibility.bookingNo && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    ID
                  </th>
                )}
                {columnVisibility.fullName && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "150px", padding: "6px" }}>
                    Full Name
                  </th>
                )}
                {columnVisibility.email && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "200px", padding: "6px" }}>
                    Email
                  </th>
                )}
                {columnVisibility.phone && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Phone
                  </th>
                )}
                {columnVisibility.carId && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "100px", padding: "6px" }}>
                    Car ID
                  </th>
                )}
                {columnVisibility.departureDate && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Departure
                  </th>
                )}
                {columnVisibility.returnDate && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Return
                  </th>
                )}
                {columnVisibility.days && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "80px", padding: "6px" }}>
                    Days
                  </th>
                )}
                {columnVisibility.carPrice && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "100px", padding: "6px" }}>
                    Car Price
                  </th>
                )}
                {columnVisibility.totalAmount && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Total Amount
                  </th>
                )}
                {columnVisibility.purpose && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Purpose
                  </th>
                )}
                {columnVisibility.driverSupport && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Driver Support
                  </th>
                )}
                {columnVisibility.selectedProvinces && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "150px", padding: "6px" }}>
                    Selected Provinces
                  </th>
                )}
                {columnVisibility.identificationType && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    ID Type
                  </th>
                )}
                {columnVisibility.identificationValue && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "150px", padding: "6px" }}>
                    ID Value
                  </th>
                )}
                {columnVisibility.paymentMethod && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "120px", padding: "6px" }}>
                    Payment Method
                  </th>
                )}
                {columnVisibility.communicationChannels && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "250px", padding: "6px" }}>
                    Communication
                  </th>
                )}
                {columnVisibility.licensePermit && (
  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "150px", padding: "6px" }}>
    License Permit
  </th>
)}
{columnVisibility.licenseLocation && (
  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "150px", padding: "6px" }}>
    License Location
  </th>
)}
{columnVisibility.licenseExpiryDate && (
  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "150px", padding: "6px" }}>
    License Expiry
  </th>
)}

                {columnVisibility.status && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "100px", padding: "6px" }}>
                    Status
                  </th>
                )}
                {columnVisibility.statusAction && (
                  <th style={{ backgroundColor: "#8dc73f", color: "white", width: "250px", padding: "8px" }}>
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {paginatedFilteredBookings.map((booking) => (
                <tr key={booking.id} style={{ height: "36px" }}>
                  {columnVisibility.bookingNo && (
                    <td style={{ padding: "4px" }}>{booking.id}</td>
                  )}
                  {columnVisibility.fullName && (
                    <td style={{ padding: "4px" }}>{booking.full_names}</td>
                  )}
                  {columnVisibility.email && (
                    <td style={{ padding: "4px" }}>{booking.email}</td>
                  )}
                  {columnVisibility.phone && (
                    <td style={{ padding: "4px" }}>{booking.phone}</td>
                  )}
                  {columnVisibility.carId && (
                    <td style={{ padding: "4px" }}>{booking.car_id}</td>
                  )}
                  {columnVisibility.departureDate && (
                    <td style={{ padding: "4px" }}>{booking.departure_date?.split("T")[0]}</td>
                  )}
                  {columnVisibility.returnDate && (
                    <td style={{ padding: "4px" }}>{booking.return_date?.split("T")[0]}</td>
                  )}
                  {columnVisibility.days && (
                    <td style={{ padding: "4px" }}>{booking.days}</td>
                  )}
                  {columnVisibility.carPrice && (
                    <td style={{ padding: "4px" }}>{booking.car_price?.toLocaleString()} RWF</td>
                  )}
                  {columnVisibility.totalAmount && (
                    <td style={{ padding: "4px" }}>{booking.total_amount?.toLocaleString()} RWF</td>
                  )}
                  {columnVisibility.purpose && (
                    <td style={{ padding: "4px" }}>{booking.purpose}</td>
                  )}
                  {columnVisibility.driverSupport && (
                    <td style={{ padding: "4px" }}>{booking.driver_support}</td>
                  )}
                  {columnVisibility.selectedProvinces && (
                    <td style={{ padding: "4px" }}>{booking.selected_provinces}</td>
                  )}
                  {columnVisibility.identificationType && (
                    <td style={{ padding: "4px" }}>{booking.identification_type}</td>
                  )}
                  {columnVisibility.identificationValue && (
                    <td style={{ padding: "4px" }}>{booking.identification_value}</td>
                  )}
                  {columnVisibility.paymentMethod && (
                    <td style={{ padding: "4px" }}>{booking.payment_method}</td>
                  )}
                  {columnVisibility.communicationChannels && (
                    <td style={{ padding: "4px" }}>{booking.communication_channels}</td>
                  )}
                 { columnVisibility.licensePermit && (
  <td style={{ padding: "4px" }}>{booking.license_permit}</td>
)}
{ columnVisibility.licenseLocation && (
  <td style={{ padding: "4px" }}>{booking.license_location}</td>
)}
{ columnVisibility.licenseExpiryDate && (
  <td style={{ padding: "4px" }}>{booking.license_expiry_date?.split("T")[0]}</td>
)}


                  
                  {columnVisibility.status && (
                    <td style={{ padding: "4px" }}>{booking.status}</td>
                  )}
                 {columnVisibility.statusAction && (
  <td style={{ display: "flex", gap: "6px", justifyContent: "center", padding: "4px" }}>
    
   {/* Confirm */}
<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-confirm-${booking.id}`}>Confirm Booking</Tooltip>}
>
  <Button
    variant="success"
    size="sm"
    onClick={() => handleOpenModal(booking.id, "Approved")}
    disabled={booking.status === "Approved" || booking.status == "Delivered"}
  >
    <FaCheck />
  </Button>
</OverlayTrigger>

{/* Received */}
<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-received-${booking.id}`}>Mark as Received</Tooltip>}
>
  <Button
    variant="info"
    size="sm"
    onClick={() => handleOpenModal(booking.id, "Received")}
    disabled={booking.status == "Approved" || booking.status == "Delivered"}
  >
    <FaInbox />
  </Button>
</OverlayTrigger>

{/* Reject */}
<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-reject-${booking.id}`}>Reject Booking</Tooltip>}
>
  <Button
    variant="danger"
    size="sm"
    onClick={() => handleOpenModal(booking.id, "Rejected")}
    disabled={booking.status === "Rejected" || booking.status == "Delivered"}
  >
    <FaTimes />
  </Button>
</OverlayTrigger>
{/* Delivered ✅ New */}
<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-delivered-${booking.id}`}>Mark as Delivered</Tooltip>}
>
  <Button
    variant="dark"
    size="sm"
    onClick={() => handleOpenModal(booking.id, "Delivered")}
    disabled={booking.status == "Returned" || booking.status == "Delivered"} // only after Returned
  >
    <FaBoxOpen /> {/* import { FaBoxOpen } from 'react-icons/fa' */}
  </Button>
</OverlayTrigger>

{/* Returned ✅ New */}
<OverlayTrigger
  placement="top"
  overlay={<Tooltip id={`tooltip-returned-${booking.id}`}>Mark as Returned</Tooltip>}
>
  <Button
    variant="primary"
    size="sm"
    onClick={() => handleOpenModal(booking.id, "Returned")}
    disabled={booking.status == "Returned"} // only after Received
  >
    <FaUndo /> {/* import { FaUndo } from 'react-icons/fa' */}
  </Button>
</OverlayTrigger>
   

    {/* Edit */}
    <OverlayTrigger
      placement="top"
      overlay={<Tooltip id={`tooltip-edit-${booking.id}`}>Edit Booking</Tooltip>}
    >
      <Button variant="warning" size="sm" onClick={() => openModal(booking)}>
        <FaEdit />
      </Button>
    </OverlayTrigger>

    {/* Delete */}
    <OverlayTrigger
      placement="top"
      overlay={<Tooltip id={`tooltip-delete-${booking.id}`}>Delete Booking</Tooltip>}
    >
      <Button variant="danger" size="sm" onClick={() => handleDelete(booking.id)}>
        <FaTrash />
      </Button>
    </OverlayTrigger>
  </td>
)}

                </tr>
              ))}
            </tbody>
          </Table>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <Button
              variant="secondary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Previous
            </Button>
            <span>
              Page {currentPage} of {Math.ceil(filteredBookings.length / PAGE_SIZE)}
            </span>
            <Button
              variant="secondary"
              disabled={currentPage === Math.ceil(filteredBookings.length / PAGE_SIZE)}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>

        {/* Modal */}
        <Modal show={modalShow} onHide={() => setModalShow(false)} size="md">
          <Modal.Header closeButton>
            <Modal.Title>
              {editingBooking ? "Edit Rental Transaction" : "Add Rental Transaction"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <div className="row">
                {Object.keys(formData).map((key) => (
                  <div className="col-md-6 mb-3" key={key}>
                    <Form.Group>
                      <Form.Label style={{ textTransform: "capitalize" }}>
                        {key.replace(/_/g, " ")}
                      </Form.Label>
                      <Form.Control
                        type={key === "days" || key === "car_price" || key === "total_amount" ? "number" : "text"}
                        name={key}
                        value={formData[key]}
                        onChange={handleFormChange}
                      />
                    </Form.Group>
                  </div>
                ))}
              </div>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setModalShow(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save
            </Button>
          </Modal.Footer>
        </Modal>

        <Modal show={showResponseModal} onHide={handleCloseModal}>
  <Modal.Header closeButton>
    <Modal.Title>{currentAction} Booking</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <Form.Group>
      <Form.Label>Response Message</Form.Label>
      <Form.Control
        as="textarea"
        rows={3}
        value={responseMessage}
        onChange={(e) => setResponseMessage(e.target.value)}
        placeholder="Type your response..."
      />
    </Form.Group>
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={handleCloseModal}>
      Cancel
    </Button>
    <Button variant="primary" onClick={handleSubmitResponse}>
      Save Response
    </Button>
  </Modal.Footer>
</Modal>


      </div>
    </>
  );
};

export default BookingsPage;