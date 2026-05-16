const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  applicantName: {
    type: String,
    required: true,
    trim: true
  },
  parentName: {
    type: String,
    required: true,
    trim: true
  },
  applicantDOB: {
    type: Date,
    required: true
  },
  applicantAddress: {
    type: String,
    required: true,
    trim: true
  },
  aadhaarNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  mobileNumber: {
    type: String,
    required: true,
    trim: true
  },
  applicantEmail: {
    type: String,
    required: true,
    trim: true
  },
  passportType: {
    type: String,
    enum: ['regular', 'emergency', 'tatkaal'],
    default: 'regular'
  },
  status: {
    type: String,
    enum: ['submitted', 'approved', 'rejected', 'pending'],
    default: 'submitted'
  },
  documentPath: {
    type: String,
    default: null
  },
  remarks: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
