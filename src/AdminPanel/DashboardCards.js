import React from 'react';
import "./adminpanel.css";

const cards = [
  { title: 'Total Revenue', value: '78,423', change: '15.2%' },
  { title: 'New Booking', value: '32,567', change: '5.2%' },
  { title: 'Rented Cars', value: '41,411', change: '21.2%' },
  { title: 'Available Cars', value: '28,623', change: '7.2%' },
];

const DashboardCards = () => {
  return (
    <div className="dashboard-cards">
      {cards.map((card, index) => (
        <div key={index} className="card">
          <h4>{card.title}</h4>
          <p>{card.value}</p>
          <span>{card.change} ↑</span>
        </div>
      ))}
    </div>
  );
};

export default DashboardCards;
