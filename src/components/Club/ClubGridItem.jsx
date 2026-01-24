import React from 'react';
import { normalizeImageSrc } from '../../utils/imageSrc';
import './ClubGridItem.css';

const ClubGridItem = ({ club, onClick }) => {
  const logo = normalizeImageSrc(club.logo);

  return (
    <div className="club-grid-item" onClick={onClick}>
      <div className="club-header">
        <div className="club-logo">
          <img
            src={logo || '/images/avatars/default.png'}
            alt={club.name}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
          />
        </div>
        <div className="club-info">
          <h4 className="club-name">{club.name} {Number(club.is_student) === 1 && <span className="student-badge">🎓</span>}</h4>
          <p className="club-city">{club.city}</p>
        </div>
      </div>

      <div className="club-content">
        <div className="club-stats">
          <div className="stat">
            <span className="stat-icon">👥</span>
            <span className="stat-value">{club.members?.length || 0}</span>
            <span className="stat-label">участников</span>
          </div>
          <div className="stat">
            <span className="stat-icon">📰</span>
            <span className="stat-value">{club.news?.length || 0}</span>
            <span className="stat-label">новостей</span>
          </div>
        </div>

        <div className="club-members-preview">
          {club.members && club.members.slice(0, 3).map((member, index) => (
            <div key={member.id || index} className="member-avatar" style={{ marginLeft: index > 0 ? '-8px' : '0' }}>
              {member.avatar ? (
                <img src={member.avatar} alt={member.full_name} />
              ) : (
                <span>{member.full_name?.charAt(0) || "?"}</span>
              )}
            </div>
          ))}
          {club.members?.length > 3 && (
            <div className="member-avatar more">+{club.members.length - 3}</div>
          )}
        </div>

        <div className="club-actions">
          <button className="view-button">
            Подробнее
            <span className="arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClubGridItem;
