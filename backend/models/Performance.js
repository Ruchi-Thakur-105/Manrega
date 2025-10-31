const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  state_name: { type: String, required: true },
  district_name: { type: String, required: true, index: true }, // Add index for faster queries
  financial_year: { type: String, required: true },
  
  // Key metrics
  total_jobcards_issued: { type: Number, default: 0 },
  total_active_workers: { type: Number, default: 0 },
  persondays_generated: { type: Number, default: 0 },
  total_workers: { type: Number, default: 0 },
});

// Create a unique compound index. This is the same as your SQL
// "UNIQUE(district_name, financial_year)" and is CRITICAL for upserts.
performanceSchema.index({ district_name: 1, financial_year: 1 }, { unique: true });

// This creates a "collection" (table) named "performances"
module.exports = mongoose.model('Performance', performanceSchema);