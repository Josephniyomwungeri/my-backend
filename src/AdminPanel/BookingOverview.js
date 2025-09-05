import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart, BarElement, CategoryScale, LinearScale } from 'chart.js';
import "./adminpanel.css";

Chart.register(BarElement, CategoryScale, LinearScale);

const data = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [{
    label: 'Bookings',
    data: [30, 15, 25, 35, 20, 30, 10],
    backgroundColor: 'red'
  }]
};

const BookingOverview = () => {
  return (
    <div className="booking-overview">
      <h4>Booking Overview</h4>
      <Bar data={data} />
    </div>
  );
};

export default BookingOverview;
