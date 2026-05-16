const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const Application = require('../models/Application');

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { adminId, password } = req.body;
    if (!adminId || !password) {
      return res.status(400).json({ success: false, message: 'adminId and password are required' });
    }

    const admin = await Admin.findOne({ adminId });
    if (!admin || admin.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // For simplicity, return a dummy token and admin info
    return res.json({
      success: true,
      token: 'admin-token',
      admin: { adminId: admin.adminId, email: admin.email }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const total = await Application.countDocuments();
    const pending = await Application.countDocuments({ status: { $in: ['submitted', 'pending', 'under_review'] } });
    const approved = await Application.countDocuments({ status: 'approved' });
    const rejected = await Application.countDocuments({ status: 'rejected' });

    return res.json({ success: true, statistics: { total, pending, approved, rejected } });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all applications (admin)
router.get('/applications', async (req, res) => {
  try {
    const applications = await Application.find().sort('-createdAt');
    return res.json({ success: true, data: applications });
  } catch (err) {
    console.error('Admin get applications error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update application status
router.put('/applications/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(req.params.id, { status, updatedAt: new Date() }, { new: true });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    return res.json({ success: true, message: 'Status updated', data: application });
  } catch (err) {
    console.error('Update status error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete application
router.delete('/applications/:id', async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    return res.json({ success: true, message: 'Application deleted' });
  } catch (err) {
    console.error('Delete application error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update application details
router.put('/applications/:id', async (req, res) => {
  try {
    const updateData = req.body;
    updateData.updatedAt = new Date();
    const application = await Application.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    return res.json({ success: true, message: 'Application updated', application });
  } catch (err) {
    console.error('Update application error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
