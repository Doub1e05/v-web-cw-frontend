import React from 'react';
import { normalizeImageSrc } from '../../utils/imageSrc';
import './ClubCard.css';

const ClubCard = ({ club, onSelect, isSelected }) => {
  const logo = normalizeImageSrc(club.logo);
  return (
    <div className={`club-card ${isSelected ? 'selected' : ''}`} onClick={onSelect}>
      <div className="club-header">
        <div className="club-logo">
          <img
            src={logo || '/images/avatars/default.png'}
            alt={club.name}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
          />
        </div>
        <div className="club-title">{club.name}</div>
      </div>

      <div className="club-stats">
        <div className="stat-item">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{club.members?.length || 0}</div>
            <div className="stat-label">участников</div>
          </div>
        </div>
        <div className="stat-item">
          <div className="stat-icon">📰</div>
          <div className="stat-content">
            <div className="stat-value">{club.news?.length || 0}</div>
            <div className="stat-label">новостей</div>
          </div>
        </div>
        <div className="stat-item">
          <div className="stat-icon">🏕️</div>
          <div className="stat-content">
            <div className="stat-value">{club.hikes_count || 12}</div>
            <div className="stat-label">походов</div>
          </div>
        </div>
      </div>

      {club.members && club.members.length > 0 && (
        <div className="club-members-preview">
          <div className="section-label">Участники</div>
          <div className="members-grid">
            {club.members.slice(0, 4).map((member) => (
              <div key={member.id} className="member-avatar">
                {member.avatar ? (
                  <img src={normalizeImageSrc(member.avatar)} alt={member.full_name} />
                ) : (
                  <span className="avatar-fallback">
                    {member.full_name.charAt(0)}
                  </span>
                )}
              </div>
            ))}
            {club.members.length > 4 && (
              <div className="member-avatar more">
                +{club.members.length - 4}
              </div>
            )}
          </div>
        </div>
      )}

      {club.news && club.news.length > 0 && (
        <div className="club-news-preview">
          <div className="section-label">Последняя новость</div>
          <div className="news-item">
            <div className="news-icon">📢</div>
            <div className="news-content">
              <p className="news-title">{club.news[0].title}</p>
              <p className="news-date">{club.news[0].date}</p>
            </div>
          </div>
        </div>
      )}

      <div className="club-actions">
        <button 
          className="action-button primary"
          onClick={() => navigate(`/clubs/${club.id}`)}
        >
          <span className="button-icon">👁️</span>
          Подробнее
        </button>
        <button 
          className="action-button secondary"
          onClick={() => onSelect?.(club)}
        >
          <span className="button-icon">📍</span>
          На карте
        </button>
      </div>
    </div>
  );
};

export default ClubCard;