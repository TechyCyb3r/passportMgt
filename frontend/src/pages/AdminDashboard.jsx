import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const [adminInfo, setAdminInfo] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAppDetails, setSelectedAppDetails] = useState(null);
  const [editingApp, setEditingApp] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if admin is logged in
    const token = localStorage.getItem('adminToken');
    const info = localStorage.getItem('adminInfo');

    if (!token || !info) {
      navigate('/admin/login');
      return;
    }

    setAdminInfo(JSON.parse(info));
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch statistics
      const statsResponse = await fetch('https://passportmgt-backend.vercel.app/api/admin/dashboard');
      const statsData = await statsResponse.json();
      console.log('Stats response:', statsData);

      if (statsData && statsData.success && statsData.statistics) {
        setStatistics(statsData.statistics);
      } else {
        // Provide a safe fallback so UI shows zeroed statistics instead of empty
        setStatistics({ total: 0, pending: 0, approved: 0, rejected: 0 });
        if (statsData && statsData.message) setError(statsData.message);
      }

      // Fetch applications
      const appsResponse = await fetch('https://passportmgt-backend.vercel.app/api/admin/applications');
      const appsData = await appsResponse.json();
      console.log('Apps response:', appsData);

      if (appsData && appsData.success && appsData.data) {
        setApplications(appsData.data);
      } else if (appsData && appsData.applications) {
        // tolerate older response shape
        setApplications(appsData.applications);
      } else {
        setApplications([]);
        if (!error) setError('Failed to load applications');
      }
    } catch (err) {
      setError('Failed to load dashboard data: ' + err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      console.log('Updating status for', applicationId, 'to', newStatus);
      const response = await fetch(`https://passportmgt-backend.vercel.app/api/admin/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();
      console.log('Status update response:', data);

      if (data.success) {
        // Update local applications
        setApplications(applications.map(app => 
          app._id === applicationId ? { ...app, status: newStatus } : app
        ));
        // Refresh statistics
        fetchDashboardData();
        alert('Status updated successfully!');
      } else {
        alert('Failed to update status: ' + (data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Error updating status: ' + err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');
    navigate('/admin/login');
  };

  const handleViewDetails = (app) => {
    setSelectedAppDetails(app);
  };

  const handleCloseDetails = () => {
    setSelectedAppDetails(null);
  };

  const handleDeleteApplication = async (appId) => {
    if (window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      try {
        const response = await fetch(`https://passportmgt-backend.vercel.app/api/admin/applications/${appId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        const data = await response.json();

        if (data.success) {
          // Remove from local state
          setApplications(applications.filter(app => app._id !== appId));
          setSelectedAppDetails(null);
          // Refresh statistics
          fetchDashboardData();
          alert('Application deleted successfully!');
        } else {
          alert('Failed to delete application: ' + (data.message || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error deleting application:', err);
        alert('Error deleting application: ' + err.message);
      }
    }
  };

  const handleUpdateApplication = async (appId, updatedData) => {
    try {
      const response = await fetch(`https://passportmgt-backend.vercel.app/api/admin/applications/${appId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData)
      });

      const data = await response.json();

      if (data.success) {
        // Update local applications
        setApplications(applications.map(app => 
          app._id === appId ? data.application : app
        ));
        setSelectedAppDetails(data.application);
        // Refresh statistics
        fetchDashboardData();
        alert('Application updated successfully!');
      } else {
        alert('Failed to update application: ' + (data.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error updating application:', err);
      alert('Error updating application: ' + err.message);
    }
  };

  const handleOpenEditModal = () => {
    setEditingApp({...selectedAppDetails});
  };

  const handleCloseEditModal = () => {
    setEditingApp(null);
  };

  const handleEditFieldChange = (field, value) => {
    setEditingApp(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveEditChanges = async () => {
    if (editingApp && editingApp._id) {
      const updateData = {
        applicantName: editingApp.applicantName,
        parentName: editingApp.parentName,
        applicantDOB: editingApp.applicantDOB,
        applicantAddress: editingApp.applicantAddress,
        aadhaarNumber: editingApp.aadhaarNumber,
        mobileNumber: editingApp.mobileNumber,
        applicantEmail: editingApp.applicantEmail,
        passportType: editingApp.passportType,
        status: editingApp.status
      };
      
      await handleUpdateApplication(editingApp._id, updateData);
      handleCloseEditModal();
      setSelectedAppDetails(editingApp);
    }
  };

  if (loading) {
    return <div className="admin-dashboard-loading">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-dashboard-header">
        <div className="admin-header-content">
          <h1>Admin Panel</h1>
          <div className="admin-header-user">
            {adminInfo && <span>Welcome, {adminInfo.adminId}</span>}
            <button onClick={handleLogout} className="logout-button">Logout</button>
          </div>
        </div>
      </header>

      {error && <div className="admin-dashboard-error">{error}</div>}

      <div className="admin-dashboard-content">
        {/* Statistics Cards */}
        <section className="statistics-section">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <h2>Statistics</h2>
            <button onClick={fetchDashboardData} style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}>Refresh Data</button>
          </div>
          <div className="statistics-grid">
            {statistics ? (
              <>
                <div className="stat-card total">
                  <h3>Total Applications</h3>
                  <p className="stat-number">{statistics.total}</p>
                </div>
                <div className="stat-card pending">
                  <h3>Pending</h3>
                  <p className="stat-number">{statistics.pending}</p>
                </div>
                <div className="stat-card approved">
                  <h3>Approved</h3>
                  <p className="stat-number">{statistics.approved}</p>
                </div>
                <div className="stat-card rejected">
                  <h3>Rejected</h3>
                  <p className="stat-number">{statistics.rejected}</p>
                </div>
              </>
            ) : (
              <p style={{gridColumn: '1/-1', textAlign: 'center', color: '#999'}}>Loading statistics...</p>
            )}
          </div>
        </section>

        {/* Applications Table */}
        <section className="applications-section">
          <h2>All Applications</h2>
          <div className="applications-table-container">
            {applications.length > 0 ? (
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>Applicant Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td>{app.applicantName}</td>
                      <td>{app.applicantEmail}</td>
                      <td>
                        <select
                          value={app.status || 'submitted'}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className={`status-select status-${app.status}`}
                        >
                          <option value="submitted">Submitted</option>
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                      <td>{app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <button className="view-button" onClick={() => handleViewDetails(app)}>View Details</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-applications">No applications found</p>
            )}
          </div>
        </section>
      </div>

      {/* Application Details Modal */}
      {selectedAppDetails && (
        <div className="details-modal-overlay" onClick={handleCloseDetails}>
          <div className="details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Application Details</h2>
              <button className="modal-close-button" onClick={handleCloseDetails}>&times;</button>
            </div>
            <div className="modal-content">
              <div className="detail-row">
                <label>Applicant Name:</label>
                <span>{selectedAppDetails.applicantName}</span>
              </div>
              <div className="detail-row">
                <label>Parent Name:</label>
                <span>{selectedAppDetails.parentName}</span>
              </div>
              <div className="detail-row">
                <label>Email:</label>
                <span>{selectedAppDetails.applicantEmail}</span>
              </div>
              <div className="detail-row">
                <label>Mobile:</label>
                <span>{selectedAppDetails.mobileNumber}</span>
              </div>
              <div className="detail-row">
                <label>Date of Birth:</label>
                <span>{new Date(selectedAppDetails.applicantDOB).toLocaleDateString()}</span>
              </div>
              <div className="detail-row">
                <label>Address:</label>
                <span>{selectedAppDetails.applicantAddress}</span>
              </div>
              <div className="detail-row">
                <label>Aadhaar Number:</label>
                <span>{selectedAppDetails.aadhaarNumber}</span>
              </div>
              <div className="detail-row">
                <label>Passport Type:</label>
                <span>{selectedAppDetails.passportType}</span>
              </div>
              <div className="detail-row">
                <label>Status:</label>
                <span>{selectedAppDetails.status}</span>
              </div>
              <div className="detail-row">
                <label>Application Date:</label>
                <span>{new Date(selectedAppDetails.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-update" 
                onClick={handleOpenEditModal}
              >
                ✎ Update
              </button>
              <button 
                className="btn btn-delete" 
                onClick={() => handleDeleteApplication(selectedAppDetails._id)}
              >
                🗑 Delete
              </button>
              <button 
                className="btn btn-close" 
                onClick={handleCloseDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Application Modal */}
      {editingApp && (
        <div className="edit-modal-overlay" onClick={handleCloseEditModal}>
          <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Application</h2>
              <button className="modal-close-button" onClick={handleCloseEditModal}>&times;</button>
            </div>
            <div className="edit-modal-content">
              <div className="form-group">
                <label>Applicant Name:</label>
                <input
                  type="text"
                  value={editingApp.applicantName || ''}
                  onChange={(e) => handleEditFieldChange('applicantName', e.target.value)}
                  placeholder="Enter applicant name"
                />
              </div>
              <div className="form-group">
                <label>Parent Name:</label>
                <input
                  type="text"
                  value={editingApp.parentName || ''}
                  onChange={(e) => handleEditFieldChange('parentName', e.target.value)}
                  placeholder="Enter parent name"
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={editingApp.applicantEmail || ''}
                  onChange={(e) => handleEditFieldChange('applicantEmail', e.target.value)}
                  placeholder="Enter email"
                />
              </div>
              <div className="form-group">
                <label>Mobile Number:</label>
                <input
                  type="tel"
                  value={editingApp.mobileNumber || ''}
                  onChange={(e) => handleEditFieldChange('mobileNumber', e.target.value)}
                  placeholder="Enter mobile number"
                />
              </div>
              <div className="form-group">
                <label>Date of Birth:</label>
                <input
                  type="date"
                  value={editingApp.applicantDOB ? editingApp.applicantDOB.split('T')[0] : ''}
                  onChange={(e) => handleEditFieldChange('applicantDOB', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Address:</label>
                <textarea
                  value={editingApp.applicantAddress || ''}
                  onChange={(e) => handleEditFieldChange('applicantAddress', e.target.value)}
                  placeholder="Enter address"
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Aadhaar Number:</label>
                <input
                  type="text"
                  value={editingApp.aadhaarNumber || ''}
                  onChange={(e) => handleEditFieldChange('aadhaarNumber', e.target.value)}
                  placeholder="Enter Aadhaar number"
                />
              </div>
              <div className="form-group">
                <label>Passport Type:</label>
                <select
                  value={editingApp.passportType || 'regular'}
                  onChange={(e) => handleEditFieldChange('passportType', e.target.value)}
                >
                  <option value="regular">Regular</option>
                  <option value="emergency">Emergency</option>
                  <option value="tatkaal">Tatkaal</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status:</label>
                <select
                  value={editingApp.status || 'submitted'}
                  onChange={(e) => handleEditFieldChange('status', e.target.value)}
                >
                  <option value="submitted">Submitted</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-save" 
                onClick={handleSaveEditChanges}
              >
                ✓ Save Changes
              </button>
              <button 
                className="btn btn-close" 
                onClick={handleCloseEditModal}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
