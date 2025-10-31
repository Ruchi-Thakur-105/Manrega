require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Performance = require('./models/Performance'); // Import our model

const app = express();
const port = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Connect to MongoDB ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully.'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- API Endpoints ---

// Endpoint to get all districts
app.get('/api/districts', async (req, res) => {
  try {
    // Find all unique district_names for our state
    const districts = await Performance.distinct('district_name', {
      state_name: 'UTTAR PRADESH'
    });
    // Mongoose returns an array of strings. We format it for react-select
    const formattedDistricts = districts.sort().map(name => ({
      value: name,
      label: name
    }));
    res.json(formattedDistricts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Endpoint to get performance data for ONE district
app.get('/api/performance/:district', async (req, res) => {
  const { district } = req.params;
  try {
    // Find all documents matching the district name
    // Sort by financial_year descending to match the old SQL "ORDER BY"
    const result = await Performance.find({ district_name: district })
                                    .sort({ financial_year: -1 });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});