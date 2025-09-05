import React, { useEffect, useState } from 'react';
import {
  Table,
  Container,
  Alert,
  Spinner,
  Button,
  OverlayTrigger,
  Tooltip,
  Modal,
  Form,
} from 'react-bootstrap';
import PassengerDashboard from './PassengerDashboard';
import { FaTrashAlt, FaEdit, FaFilePdf, FaFileExcel } from 'react-icons/fa';
import ReactPaginate from 'react-paginate';
import * as XLSX from 'xlsx';
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import './PassengerBookings.css';

const ITEMS_PER_PAGE = 2;

const PassengerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, message: '', variant: 'danger' });
  const [currentPage, setCurrentPage] = useState(0);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
    
  const [updateForm, setUpdateForm] = useState({
    departure_date: '',
    return_date: '',
    days: 0,
    total_amount: 0,
  });

  const passengerEmail = localStorage.getItem('passengerEmail');

  useEffect(() => {
    if (!passengerEmail) {
      setAlert({ show: true, message: 'User email not found. Please log in again.', variant: 'danger' });
      setLoading(false);
      return;
    }

    const fetchBookings = async () => {
      try {
        const res = await fetch(
          `http://localhost:3001/api/rental-transactions/user/${encodeURIComponent(passengerEmail)}`
        );
        if (!res.ok) throw new Error('Failed to fetch bookings');
        const data = await res.json();
        setBookings(data);
      } catch (err) {
        console.error(err);
        setAlert({ show: true, message: 'Error fetching bookings.', variant: 'danger' });
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [passengerEmail]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;

    try {
      const res = await fetch(`http://localhost:3001/api/rental-transactions/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete');
      setBookings((prev) => prev.filter((booking) => booking.id !== id));
    } catch (err) {
      alert('Error deleting booking.');
    }
  };

  const handleExportExcel = () => {
    const data = bookings.map((b) => ({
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
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bookings');
    XLSX.writeFile(workbook, 'bookings.xlsx');
  };

  const handleExportPDF = () => {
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
      "ID Type", "ID Value", "Payment", "Channel", "Status"
    ];
  
    const data = bookings.map((b) => [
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
    ]);
  
    autoTable(doc, {
      startY: 20,
      head: [columns],
      body: data,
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

  const offset = currentPage * ITEMS_PER_PAGE;
  const currentBookings = bookings.slice(offset, offset + ITEMS_PER_PAGE);
  const pageCount = Math.ceil(bookings.length / ITEMS_PER_PAGE);

  const handlePageClick = ({ selected }) => {
    setCurrentPage(selected);
  };

  // Function to calculate days and total amount based on dates
  const calculateBookingDetails = (departureDate, returnDate, carPrice) => {
    const start = new Date(departureDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end - start);
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Include both start and end day
    const totalAmount = carPrice * days; // Assuming carPrice is provided

    return { days, totalAmount };
  };

  // Open modal and fill form with selected booking
  const openUpdateModal = (booking) => {
    const { days, total_amount } = calculateBookingDetails(booking.departure_date, booking.return_date, booking.car_price);
    setSelectedBooking(booking);
    setUpdateForm({
      departure_date: booking.departure_date.split('T')[0],
      return_date: booking.return_date.split('T')[0],
      days,
      total_amount,
    });
    setShowUpdateModal(true);
  };

  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedBooking(null);
  };

  const handleUpdateChange = (e) => {
    const { id, value } = e.target;
  
    // Update the form state
    setUpdateForm((prev) => ({
      ...prev,
      [id]: id === 'days' || id === 'total_amount' ? Number(value) : value,
    }));
  
    // Recalculate days and total amount when dates change
    if (id === 'departure_date' || id === 'return_date') {
      const { days, totalAmount } = calculateBookingDetails(
        id === 'departure_date' ? value : updateForm.departure_date,
        id === 'return_date' ? value : updateForm.return_date,
        selectedBooking.car_price
      );
      setUpdateForm((prev) => ({
        ...prev,
        days,
        total_amount: totalAmount,
      }));
    }
  };
  
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
  
    // Basic validation: return date after departure date
    if (new Date(updateForm.return_date) < new Date(updateForm.departure_date)) {
      setAlert({ show: true, message: 'Return date must be after departure date.', variant: 'danger' });
      return;
    }
  
    try {
      const res = await fetch(`http://localhost:3001/api/rental-transactionss/${selectedBooking.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateForm),
      });
      if (!res.ok) throw new Error('Failed to update booking');
      const updatedBooking = await res.json();
  
      setBookings((prev) =>
        prev.map((b) => (b.id === updatedBooking.id ? updatedBooking : b))
      );
      closeUpdateModal();
      setAlert({ show: true, message: 'Booking updated successfully!', variant: 'success' });
    } catch (err) {
      setAlert({ show: true, message: 'Error updating booking.', variant: 'danger' });
    }
  };
  

  return (
    <>
      <PassengerDashboard />
      <Container className="passenger-bookings-page">
        <h3 className="mb-4">My Bookings</h3>

        {alert.show && <Alert variant={alert.variant}>{alert.message}</Alert>}
        {loading ? (
          <div className="text-center">
            <Spinner animation="border" />
          </div>
        ) : bookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <>
            <div className="mb-3 d-flex gap-2">
              <Button variant="outline-success" onClick={handleExportExcel}>
                <FaFileExcel /> Export to Excel
              </Button>
              <Button variant="outline-danger" onClick={handleExportPDF}>
                <FaFilePdf /> Export to PDF
              </Button>
            </div>

            <div className="table-responsive" style={{ overflowX: 'auto' }}>
              <Table striped bordered hover className="bookings-table" style={{ minWidth: '900px' }}>
                <thead>
                  <tr>
                    <th>Car ID</th>
                    <th>Departure</th>
                    <th>Return</th>
                    <th>Days</th>
                    <th>Total Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.car_id}</td>
                      <td>{booking.departure_date.split('T')[0]}</td>
                      <td>{booking.return_date.split('T')[0]}</td>
                      <td>{booking.days}</td>
                      <td>{booking.total_amount} Rwf</td>
                      <td>{booking.status}</td>
                      <td>
                        {booking.status.toLowerCase() === 'pending' ? (
                          <>
                            <OverlayTrigger placement="top" overlay={<Tooltip>Update this booking</Tooltip>}>
                              <Button
                                size="sm"
                                variant="warning"
                                className="me-2"
                                onClick={() => openUpdateModal(booking)}
                              >
                                <FaEdit />
                              </Button>
                            </OverlayTrigger>

                            <OverlayTrigger placement="top" overlay={<Tooltip>Delete this booking</Tooltip>}>
                              <Button size="sm" variant="danger" onClick={() => handleDelete(booking.id)}>
                                <FaTrashAlt />
                              </Button>
                            </OverlayTrigger>
                          </>
                        ) : (
                          <small className="text-muted">No actions</small>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            <div className="d-flex justify-content-center mt-4">
              <ReactPaginate
                previousLabel={'← Previous'}
                nextLabel={'Next →'}
                breakLabel={'...'}
                breakClassName={'break-me'}
                pageCount={pageCount}
                marginPagesDisplayed={1}
                pageRangeDisplayed={2}
                onPageChange={handlePageClick}
                containerClassName={'pagination'}
                activeClassName={'active'}
                pageClassName="page-item"
                pageLinkClassName="page-link"
                previousClassName="page-item"
                previousLinkClassName="page-link"
                nextClassName="page-item"
                nextLinkClassName="page-link"
              />
            </div>
          </>
        )}

        {/* Update Booking Modal */}
        <Modal show={showUpdateModal} onHide={closeUpdateModal} centered>
          <Modal.Header closeButton>
            <Modal.Title>Update Booking</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleUpdateSubmit}>
            <Modal.Body>
              <Form.Group className="mb-3" controlId="departure_date">
                <Form.Label>Departure Date</Form.Label>
                <Form.Control
                  type="date"
                  value={updateForm.departure_date}
                  onChange={handleUpdateChange}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="return_date">
                <Form.Label>Return Date</Form.Label>
                <Form.Control
                  type="date"
                  value={updateForm.return_date}
                  onChange={handleUpdateChange}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="days">
                <Form.Label>Days</Form.Label>
                <Form.Control
                  type="number"
                  value={updateForm.days}
                  onChange={handleUpdateChange}
                  min={1}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="total_amount">
                <Form.Label>Total Amount (Rwf)</Form.Label>
                <Form.Control
                  type="number"
                  value={updateForm.total_amount}
                  onChange={handleUpdateChange}
                  min={0}
                  required
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={closeUpdateModal}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Save Changes
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </Container>
    </>
  );
};

export default PassengerBookings;
