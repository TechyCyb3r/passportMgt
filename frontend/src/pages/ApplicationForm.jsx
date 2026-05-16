import React, { useState } from 'react';
import '../styles/ApplicationForm.css';

const ApplicationForm = () => {
  const [formData, setFormData] = useState({
    applicantName: '',
    parentName: '',
    applicantDOB: '',
    applicantAddress: '',
    aadhaarNumber: '',
    mobileNumber: '',
    applicantEmail: '',
    passportType: 'regular'
  });

  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('https://passportmgt-backend.vercel.app/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Application submitted successfully!' });
        setFormData({
          applicantName: '',
          parentName: '',
          applicantDOB: '',
          applicantAddress: '',
          aadhaarNumber: '',
          mobileNumber: '',
          applicantEmail: '',
          passportType: 'regular'
        });
        setTimeout(() => {
          window.location.href = '/applications';
        }, 2000);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to submit application' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-wrapper">
        <h1>Passport Application Form</h1>
        
        {message.text && (
          <div className={`message message-${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="applicantName">Applicant Name *</label>
            <input
              type="text"
              id="applicantName"
              name="applicantName"
              value={formData.applicantName}
              onChange={handleChange}
              required
              placeholder="Enter full name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="parentName">Father/Mother Name *</label>
            <input
              type="text"
              id="parentName"
              name="parentName"
              value={formData.parentName}
              onChange={handleChange}
              required
              placeholder="Enter parent's name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="applicantDOB">Date of Birth *</label>
            <input
              type="date"
              id="applicantDOB"
              name="applicantDOB"
              value={formData.applicantDOB}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="applicantAddress">Address *</label>
            <textarea
              id="applicantAddress"
              name="applicantAddress"
              value={formData.applicantAddress}
              onChange={handleChange}
              required
              placeholder="Enter full address"
              rows="3"
            ></textarea>
          </div>

          <div className="form-group">
            <label htmlFor="aadhaarNumber">Aadhaar Number *</label>
            <input
              type="text"
              id="aadhaarNumber"
              name="aadhaarNumber"
              value={formData.aadhaarNumber}
              onChange={handleChange}
              required
              placeholder="12-digit Aadhaar number"
              pattern="\d{12}"
              title="Please enter valid 12-digit Aadhaar number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="mobileNumber">Mobile Number *</label>
            <input
              type="tel"
              id="mobileNumber"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              required
              placeholder="10-digit mobile number"
              pattern="\d{10}"
              title="Please enter valid 10-digit mobile number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="applicantEmail">Email Address *</label>
            <input
              type="email"
              id="applicantEmail"
              name="applicantEmail"
              value={formData.applicantEmail}
              onChange={handleChange}
              required
              placeholder="Enter email address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="passportType">Passport Type *</label>
            <select
              id="passportType"
              name="passportType"
              value={formData.passportType}
              onChange={handleChange}
            >
              <option value="regular">Regular (30-60 days)</option>
              <option value="tatkaal">Tatkaal (7-10 days)</option>
              <option value="emergency">Emergency (24 hours)</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-submit">
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplicationForm;
