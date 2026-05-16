require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const applicationRoutes = require('./routes/applications');
const adminRoutes = require('./routes/admin');
const Admin = require('./models/Admin');

const app = express();
const port = process.env.PORT||5000;
// Allow CORS for local development
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// MongoDB Connection - use local MongoDB only
const mongoUri = process.env.MONGO_URI;

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('MongoDB connected');

  // Ensure default admin exists
  (async () => {
    try {
      const adminId = 'admin';
      const password = 'Vaibhav@123';
      const email = 'admin@example.com';

      const existing = await Admin.findOne({ adminId });
      if (!existing) {
        await Admin.create({ adminId, password, email });
        console.log('Default admin created');
      } else {
        console.log('Default admin already exists');
      }
    } catch (err) {
      console.error('Error ensuring default admin:', err);
    }
  })();
})
.catch(err => console.log('MongoDB connection error:', err));

// Routes
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!' });
});

module.exports = app;