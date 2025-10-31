
import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import DataCard from './Components/DataCard';
import './App.css';
import Footer from "./Components/Footer"; // ✅ add this import

// Access the environment variable from .env
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// This is the new, correct way to style react-select
// It fixes the "white text" bug permanently
const customSelectStyles = {
  option: (provided, state) => ({
    ...provided,
    color: '#333',
    backgroundColor: state.isFocused ? '#cce0ff' : 'white',
  }),
  singleValue: (provided) => ({
    ...provided,
    color: '#333',
  }),
  placeholder: (provided) => ({
    ...provided,
    color: '#555',
  }),
  input: (provided) => ({
    ...provided,
    color: '#333',
  }),
};

function App() {
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // 1. Fetch the list of all districts when the app loads
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/districts`)
      .then((res) => res.json())
      .then((data) => {
        setDistricts(data);
      })
      .catch(err => console.error("Failed to fetch districts:", err));
  }, []);

  // 2. When a user selects a district, fetch its data
  const handleDistrictChange = (selectedOption) => {
    setSelectedDistrict(selectedOption);
    setLoading(true);
    setPerformanceData([]); // Clear old data

    fetch(`${API_BASE_URL}/api/performance/${selectedOption.value}`)
      .then((res) => res.json())
      .then((data) => {
        setPerformanceData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch performance data:", err);
        setLoading(false);
      });
  };

  // 3. (BONUS) Get location from the user
  const findMyDistrict = () => {
    if (navigator.geolocation) {
      setLoading(true);
      alert('Asking for your location...');
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
            .then(res => res.json())
            .then(data => {
              const userDistrict = data.address.county; 
              
              if (userDistrict) {
                const districtOption = districts.find(d => d.value.includes(userDistrict));
                
                if (districtOption) {
                  alert(`Location found! Setting to ${districtOption.label}.`);
                  handleDistrictChange(districtOption);
                } else {
                  alert(`We found your location (${userDistrict}), but it's not in our UP database.`);
                  setLoading(false);
                }
              } else {
                alert('Could not find your district from your location.');
                setLoading(false);
              }
            })
            .catch(err => {
              console.error("Geocoding failed:", err);
              alert('Could not get your location details.');
              setLoading(false);
            });
        },
        () => {
          alert('Could not get your location. Please select from the list.');
          setLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };


  // ...existing code...

return (
  <div className="container">
    <header className="header">
      <h1>काम का हक़ (Our Voice, Our Rights)</h1>
      <p>MANREGA प्रदर्शन आपके ज़िले में</p>
    </header>

    {/* --- MAIN 2-COLUMN LAYOUT --- */}
    <div className="main-layout-grid">

      {/* --- LEFT COLUMN: CONTROLS + DASHBOARD --- */}
      <div className="left-column">
        {/* Controls */}
        <div className="selector-box">
          <button onClick={findMyDistrict} className="location-button">
            📍 मेरा ज़िला पता करें (Find My District)
          </button>
          <div className="divider">या (OR)</div>
          <Select
            styles={customSelectStyles}
            options={districts}
            onChange={handleDistrictChange}
            value={selectedDistrict}
            placeholder="अपना ज़िला चुनें (Select your district)..."
            aria-label="Select your district"
          />
        </div>

        {/* Loading State */}
        {loading && <p className="loading">लोड हो रहा है... (Loading...)</p>}

        {/* Dashboard Results */}
        {!loading && performanceData.length > 0 && (
          <div className="dashboard-box">
            <h2>{selectedDistrict.label} - रिपोर्ट कार्ड</h2>
            <p className="sub-header">
              वित्तीय वर्ष (Financial Year): {performanceData[0].financial_year}
            </p>
            <div className="card-grid">
              <DataCard
                icon="🧑‍🤝‍🧑"
                label="कुल कार्यकर्ता (Total Workers)"
                value={performanceData[0].total_workers}
              />
              <DataCard
                icon="💳"
                label="कुल जॉब कार्ड (Total Job Cards)"
                value={performanceData[0].total_jobcards_issued}
              />
              <DataCard
                icon="🧑‍🏭"
                label="सक्रिय कार्यकर्ता (Active Workers)"
                value={performanceData[0].total_active_workers}
              />
            </div>
          </div>
        )}

        {/* Placeholder */}
        {!loading && performanceData.length === 0 && (
          <div className="placeholder-box">
            <p>अपने ज़िले का MANREGA प्रदर्शन देखने के लिए एक ज़िला चुनें।</p>
            <p>(Select a district to view its performance.)</p>
          </div>
        )}
      </div>
        
      {/* --- RIGHT COLUMN: IMAGE --- */}
      <div className="image-wrapper">
        <img
          src="/manregaimg.jpg"
          alt="Rural Indian community working"
          className="dashboard-image"
        />
      </div>
    </div>
    <Footer /> {/* ✅ Add this at the end */}
  </div>
);
}

export default App;