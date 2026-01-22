import React from 'react';
import { useNavigate } from 'react-router-dom';
import { normalizeImageSrc } from '../../utils/imageSrc';
import './NewsCard.css';

const NewsCard = ({ news }) => {
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    if (!dateString) return 'Дата не указана';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const imageSrc = normalizeImageSrc(news.image);
  const logoSrc = normalizeImageSrc(news.clubLogo);

  return (
    <div className="news-card" onClick={() => navigate(`/clubs/${news.clubId}`)}>
      <div className="news-header">
        <div className="news-author">
          <div className="news-avatar">
            <img
              src={logoSrc || '/images/avatars/default.png'}
              alt={news.clubName || 'Клуб'}
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
            />
          </div>
          <div className="news-author-meta">
            <span className="news-author-name">{news.clubName || "Клуб"}</span>
            <span className="news-date">{formatDate(news.date)}</span>
          </div>
        </div>
      </div>

      <div className="news-image">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt="Новость"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
          />
        ) : (
          <div className="image-placeholder">
            <span className="placeholder-icon">📰</span>
          </div>
        )}
      </div>

      <p className="news-text">{news.text || "Текст новости отсутствует"}</p>
    </div>
  );
};

export default NewsCard;