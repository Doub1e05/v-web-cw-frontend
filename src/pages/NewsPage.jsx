import React, { useEffect, useState } from 'react';
import { getClubs } from '../services/api';
import NewsCard from '../components/News/NewsCard';
import './NewsPage.css';

const NewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    try {
      const response = await getClubs();
      const allNews = response.data.flatMap(club => 
        (club.news || []).map(item => ({
          ...item,
          clubName: club.name,
          clubId: club.id,
          clubLogo: club.logo
        }))
      );
      
      // Сортируем по дате (новые сначала)
      allNews.sort((a, b) => new Date(b.date) - new Date(a.date));
      setNews(allNews);
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки новостей:', error);
      setLoading(false);
    }
  };

  const filteredNews = filter === 'all' 
    ? news 
    : news.filter(item => item.clubId.toString() === filter);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Загрузка новостей...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="news-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Новости клубов</h1>
          <p className="page-subtitle">
            {news.length} новостей от {Array.from(new Set(news.map(n => n.clubName))).length} клубов
          </p>
        </div>
      </div>

      <div className="news-content">
        <div className="news-grid">
          {filteredNews.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📰</div>
              <h3>Новостей пока нет</h3>
              <p>Будьте первым, кто опубликует новость!</p>
            </div>
          ) : (
            filteredNews.map((item) => (
              <NewsCard key={`${item.clubId}-${item.id}`} news={item} />
            ))
          )}
        </div>

        <div className="sidebar">
          <div className="sidebar-card">
            <h3 className="sidebar-title">Клубы</h3>
            <div className="club-filters">
              <button 
                className={`club-filter ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Все клубы
              </button>
              {Array.from(new Set(news.map(n => n.clubName))).map(clubName => {
                const clubNews = news.filter(n => n.clubName === clubName);
                const clubId = clubNews[0]?.clubId;
                return (
                  <button
                    key={clubId}
                    className={`club-filter ${filter === clubId?.toString() ? 'active' : ''}`}
                    onClick={() => setFilter(clubId?.toString())}
                  >
                    <span className="club-name">{clubName}</span>
                    <span className="news-count">{clubNews.length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sidebar-card">
            <h3 className="sidebar-title">Статистика</h3>
            <div className="stats-list">
              <div className="stat-item">
                <span className="stat-label">Всего новостей</span>
                <span className="stat-value">{news.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Клубов</span>
                <span className="stat-value">
                  {Array.from(new Set(news.map(n => n.clubName))).length}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">За месяц</span>
                <span className="stat-value">
                  {news.filter(n => {
                    const newsDate = new Date(n.date);
                    const monthAgo = new Date();
                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                    return newsDate > monthAgo;
                  }).length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;