import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';

const Dashboard = () => {

    // fetching all applications and calculating stats on the client side.
    const [stats, setStats] = useState({
        total: 0,
        submitted: 0,
        underReview: 0,
        approved: 0,
        completed: 0
    });

    // loading state to show a spinner or placeholder while fetching data
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await fetch('https://passportmgt-backend.vercel.app/api/applications');
            const data = await response.json();
            // assuming the API returns an array of applications with a 'status' field
            if (data.success) {
                const apps = data.data;
                setStats({
                    total: apps.length,
                    submitted: apps.filter(a => a.status === 'submitted').length,
                    underReview: apps.filter(a => a.status === 'under_review').length,
                    approved: apps.filter(a => a.status === 'approved').length,
                    completed: apps.filter(a => a.status === 'completed').length
                });
            }
        } catch (error) {
            console.log('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-hero">
                <div className="hero-content">
                    <h1>Welcome to Passport Management System</h1>
                    <p>Manage and track all your passport applications efficiently</p>
                    <button
                        className="btn-apply-now"
                        onClick={() => navigate('/apply')}
                    >
                        + New Application
                    </button>
                </div>
            </div>

            <div className="dashboard-stats">
                <h2>Application Statistics</h2>
                <div className="stats-grid">
                    <div className="stat-card total">
                        <div className="stat-info">
                            <h3>Total Applications</h3>
                            <p className="stat-number">{stats.total}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
