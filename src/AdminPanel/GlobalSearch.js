import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const GlobalSearch = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    if (e.key === 'Enter' && query.trim() !== '') {
      try {
        const res = await axios.get(`http://localhost:3001/api/search?q=${encodeURIComponent(query)}`);
        const results = res.data;

        console.log("🔍 Search results received:", results);

        if (!Array.isArray(results) || results.length === 0) {
          alert('No results found.');
          return;
        }

        const firstMatch = results[0]; // { type: 'cars', data: [...] }

        switch (firstMatch.type) {
          case 'cars':
            navigate(`/cars-management?q=${encodeURIComponent(query)}`);
            break;
          case 'passengers':
            navigate(`/passenger-list?q=${encodeURIComponent(query)}`);
            break;
          case 'transactions':
            navigate(`/bookings-management?q=${encodeURIComponent(query)}`);
            break;
          case 'admins':
            navigate(`/admin-profile-management?q=${encodeURIComponent(query)}`);
            break;
          default:
            alert('No matching page.');
        }
        

      } catch (err) {
        console.error("❌ Error during search:", err);

        if (err.response && err.response.status === 404) {
          alert('No results found.');
        } else {
          alert('An error occurred while searching.');
        }
      }
    }
  };

  return (
    <input
      type="text"
      placeholder="Type in to Search..."
      className="form-control form-control-sm"
      style={{ width: '420px' }}
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onKeyDown={handleSearch}
    />
  );
};

export default GlobalSearch;
