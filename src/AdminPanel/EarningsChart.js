import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, LineElement, CategoryScale, LinearScale, PointElement } from 'chart.js';
import "./adminpanel.css";
Chart.register(LineElement, CategoryScale, LinearScale, PointElement);

const data = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{
    label: 'Earnings',
    data: [90000, 120000, 101223, 75000, 130000, 98000],
    borderColor: 'red',
    tension: 0.4,
    fill: true,
    backgroundColor: 'rgba(255, 99, 132, 0.1)'
  }]
};

const EarningsChart = () => {
  return (
    <div className="earnings-chart">
      <h4>Earnings Summary</h4>
      <Line data={data} />
    </div>
  );
};

export default EarningsChart;
