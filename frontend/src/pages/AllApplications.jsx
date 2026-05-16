import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AllApplications.css';

const AllApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const url = filter 
        ? `https://passportmgt-backend.vercel.app/api/applications?status=${filter}`
        : 'https://passportmgt-backend.vercel.app/api/applications';

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setApplications(data.data);
        setError('');
      } else {
        setError(data.message || 'Failed to fetch applications');
        setApplications([]);
      }
    } catch (err) {
      setError('Error: ' + err.message);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        const response = await fetch(`https://passportmgt-backend.vercel.app/api/applications/${id}`, {
          method: 'DELETE'
        });
        const data = await response.json();

        if (data.success) {
          setApplications(applications.filter(app => app._id !== id));
          alert('Application deleted successfully');
        } else {
          alert('Failed to delete application');
        }
      } catch (err) {
        alert('Error deleting application: ' + err.message);
      }
    }
  };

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="applications-container">
      <div className="applications-header">
        <h1>All Applications</h1>
        <button 
          className="btn-new-app" 
          onClick={() => navigate('/apply')}
        >
          + New Application
        </button>
      </div>
      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="no-data">
          <p>No applications found</p>
          <button 
            className="btn-new-app"
            onClick={() => navigate('/apply')}
          >
            Submit Your First Application
          </button>
        </div>
      ) : (
        <div className="applications-table-wrapper">
          <table className="applications-table">
            <thead>
              <tr>
                <th>Applicant Name</th>
                <th>Aadhaar Number</th>
                <th>Email</th>
                <th>Passport Type</th>
                <th>Status</th>
                <th>Submitted Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map(app => (
                <tr key={app._id}>
                  <td className="name-cell">{app.applicantName}</td>
                  <td>{app.aadhaarNumber}</td>
                  <td className="email-cell">{app.applicantEmail}</td>
                  <td className="type-cell">{app.passportType}</td>
                  <td>
                    <span className={`status-badge ${getStatusBadge(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>{formatDate(app.createdAt)}</td>
                  <td className="actions-cell">
                    <button
                      className="btn-view"
                      onClick={() => navigate(`/applications/${app._id}`)}
                      title="View Details"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="stats-section">
        <div className="stat-card">
          <h3>Total Applications</h3>
          <p className="stat-number">{applications.length}</p>
        </div>
      </div>
    </div>
  );
};

export default AllApplications;
