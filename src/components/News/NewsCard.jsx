import React from 'react';
import { useNavigate } from 'react-router-dom';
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

  return (
    <div className="news-card" onClick={() => navigate(`/clubs/${news.clubId}`)}>
      <div className="news-image">
        {news.image ? (
          <img src={news.image} alt={news.title} />
        ) : (
          <div className="image-placeholder">
            <span className="placeholder-icon">📰</span>
          </div>
        )}
        <div className="news-badge">
          <span>{formatDate(news.date)}</span>
        </div>
      </div>

      <div className="news-content">
        <div className="news-header">
          <div className="club-info">
            {news.clubLogo ? (
              <img src={news.clubLogo} alt={news.clubName} className="club-logo" />
            ) : (
              <div className="club-logo-placeholder">🏔️</div>
            )}
            <span className="club-name">{news.clubName || "Клуб"}</span>
          </div>
        </div>

        <h3 className="news-title">{news.title || "Без названия"}</h3>
        <p className="news-excerpt">
          {news.text ? (news.text.slice(0, 150) + (news.text.length > 150 ? '...' : '')) : "Нет текста новости"}
        </p>

        <div className="news-footer">
          <button className="read-more">
            Читать далее
            <span className="arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;