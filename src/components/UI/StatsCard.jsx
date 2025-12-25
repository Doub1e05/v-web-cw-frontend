import React from 'react';
import './StatsCard.css';

const StatsCard = ({ icon, value, label, color = 'primary' }) => {
    const colorClass = `stats-card-${color}`;

    return (
        <div className={`stats-card ${colorClass}`}>
            <div className="stats-icon">{icon}</div>
            <div className="stats-content">
                <div className="stats-value">{value}</div>
                <div className="stats-label">{label}</div>
            </div>
            <div className="stats-background"></div>
        </div>
    );
};

export default StatsCard;