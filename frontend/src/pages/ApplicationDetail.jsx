import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/ApplicationDetail.css';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplicationDetail();
  }, [id]);

  const fetchApplicationDetail = async () => {
    try {
      setLoading(true);
      const response = await fetch(`https://passportmgt-backend.vercel.app/api/applications/${id}`);
      const data = await response.json();

      if (data.success) {
        setApplication(data.data);
        setError('');
      } else {
        setError(data.message || 'Failed to fetch application');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="detail-loading">Loading application details...</div>;
  }

  if (error) {
    return (
      <div className="detail-error">
        <p>{error}</p>
        <button onClick={() => navigate('/applications')}>
          Back to Applications
        </button>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="detail-error">
        <p>Application not found</p>
        <button onClick={() => navigate('/applications')}>
          Back to Applications
        </button>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      submitted: 'badge-submitted',
      under_review: 'badge-review',
      approved: 'badge-approved',
      rejected: 'badge-rejected',
      completed: 'badge-completed'
    };

    return statusClasses[status] || 'badge-default';
  };

  return (
    <div className="detail-container">
      <div className="detail-header">
        <button
          className="btn-back"
          onClick={() => navigate('/applications')}
        >
          ← Back to Applications
        </button>

        <h1>Application Details</h1>
      </div>

      <div className="detail-content">
        <div className="detail-card applicant-info">
          <h2>Applicant Information</h2>

          <div className="info-grid">
            <div className="info-item">
              <label>Name:</label>
              <p>{application.applicantName}</p>
            </div>

            <div className="info-item">
              <label>Father/Mother Name:</label>
              <p>{application.parentName}</p>
            </div>

            <div className="info-item">
              <label>Date of Birth:</label>
              <p>{formatDate(application.applicantDOB)}</p>
            </div>

            <div className="info-item">
              <label>Aadhaar Number:</label>
              <p>{application.aadhaarNumber}</p>
            </div>

            <div className="info-item">
              <label>Mobile Number:</label>
              <p>{application.mobileNumber}</p>
            </div>

            <div className="info-item">
              <label>Email Address:</label>
              <p>{application.applicantEmail}</p>
            </div>

            <div className="info-item">
              <label>Address:</label>
              <p className="address">{application.applicantAddress}</p>
            </div>

            <div className="info-item">
              <label>Passport Type:</label>
              <p className="type-badge">
                {application.passportType.toUpperCase()}
              </p>
            </div>
          </div>
        </div>

        <div className="detail-card status-section">
          <h2>Application Status</h2>

          <div className="status-view">
            <div className="status-display">
              <span
                className={`status-badge ${getStatusBadge(application.status)}`}
              >
                {application.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            {application.remarks && (
              <div className="remarks-box">
                <h3>Remarks:</h3>
                <p>{application.remarks}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;