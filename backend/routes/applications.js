const express = require('express');
const router = express.Router();
const Application = require('../models/Application');

// Get all applications with optional filtering and sorting
router.get('/', async (req, res) => {
  try {
    const { status, sortBy = '-createdAt' } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query).sort(sortBy);
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single application by ID
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new application
router.post('/', async (req, res) => {
  try {
    const {
      applicantName,
      parentName,
      applicantDOB,
      applicantAddress,
      aadhaarNumber,
      mobileNumber,
      applicantEmail,
      passportType
    } = req.body;

    // Validation
    if (
      !applicantName ||
      !parentName ||
      !applicantDOB ||
      !applicantAddress ||
      !aadhaarNumber ||
      !mobileNumber ||
      !applicantEmail
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if Aadhaar already exists
    const existingApplication = await Application.findOne({ aadhaarNumber });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'Application with this Aadhaar number already exists'
      });
    }

    const newApplication = new Application({
      applicantName,
      parentName,
      applicantDOB,
      applicantAddress,
      aadhaarNumber,
      mobileNumber,
      applicantEmail,
      passportType: passportType || 'regular'
    });

    await newApplication.save();

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: newApplication
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update application status or details
router.put('/:id', async (req, res) => {
  try {
    const { status, remarks } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (remarks) updateData.remarks = remarks;
    updateData.updatedAt = new Date();

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
module.exports = router;
