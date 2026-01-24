import React from 'react';
import { normalizeImageSrc } from '../../utils/imageSrc';
import './ClubPreview.css';

const ClubPreview = ({ club, isSelected, onClick }) => {
  const src = normalizeImageSrc(club.logo);

  return (
    <div className={`club-preview ${isSelected ? 'selected' : ''}`} onClick={onClick}>
      <div className="club-avatar">
        <img
          src={src || '/images/avatars/default.png'}
          alt={club.name}
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
        />
      </div>
        <div className="club-meta">
          <div className="club-name">{club.name} {Number(club.is_student) === 1 && <span className="student-badge">🎓</span>}</div>
          <div className="club-city">{club.city}</div>
        </div>
    </div>
  );
};

export default ClubPreview;
