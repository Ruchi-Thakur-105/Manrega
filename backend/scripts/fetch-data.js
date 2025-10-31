// require('dotenv').config({ path: '../.env' }); // Point to the .env file in the root
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const Performance = require('../models/Performance'); // Import our new model

// const path = require('path');
// require('dotenv').config({ path: path.join(__dirname, '../.env') });

// --- CONFIGURATION ---
const API_KEY = process.env.DATA_GOV_API_KEY;
const MONGO_URI = process.env.MONGO_URI;
const RESOURCE_ID = 'ee03643a-ee4c-48c2-ac30-9f2ff26ab722';
const STATE_NAME = 'UTTAR PRADESH';
const API_URL = `https://api.data.gov.in/resource/${RESOURCE_ID}?api-key=${API_KEY}&format=json&filters[state_name]=${STATE_NAME}&limit=100`;

async function fetchDataAndSave() {
  console.log(`[${new Date().toISOString()}] Starting data fetch for ${STATE_NAME}...`);
  try {
    // 1. CONNECT to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected.');

    // 2. EXTRACT: Get data from the government API
    const response = await axios.get(API_URL, { timeout: 30000 });
    const records = response.data.records;
    
    if (!records || records.length === 0) {
      console.log('No records found from API. Exiting.');
      return;
    }
    console.log(`Fetched ${records.length} records.`);

    // Debug: Print first record to see field names
    // console.log('First record fields:', Object.keys(records[0]));
    
    
    // 3. TRANSFORM & LOAD
    let operations = [];
    for (const record of records) {
      // This is the "UPSERT" logic.
      // It finds a document matching the filter.
      // If it exists, it updates it.
      // If it doesn't, `upsert: true` creates it.
      operations.push({
        updateOne: {
          filter: {
            district_name: record.district_name,
            financial_year: record.fin_year
          },
          update: {
            $set: {
              state_name: record.state_name,
              total_jobcards_issued: Number(record.Total_No_of_JobCards_issued, 10) || 0,
              total_active_workers: Number(record.Total_No_of_Active_Workers, 10) || 0,
              persondays_generated: parseInt(record.Persondays_of_Central_Liability_so_far, 10) || 0,
              total_workers: parseInt(record.Total_No_of_Workers, 10) || 0
            }
          },
          upsert: true
        }
      });
    }

    // Execute all operations in bulk for efficiency
    if (operations.length > 0) {
      await Performance.bulkWrite(operations);
      console.log(`Bulk write complete. ${operations.length} records processed.`);
    }

    console.log('Data fetch and save complete!');

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error during data fetch:`, error.message);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
}

fetchDataAndSave();

