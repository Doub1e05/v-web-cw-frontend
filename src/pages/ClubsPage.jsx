import React, { useEffect, useState } from 'react';
import { getClubs } from '../services/api';
import ClubGridItem from '../components/Club/ClubGridItem';
import './ClubsPages.css';
import { useNavigate } from 'react-router-dom';

const ClubsPage = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadClubs();
  }, []);

  const loadClubs = async () => {
    try {
      const res = await getClubs();
      setClubs(res.data || []);
    } catch (err) {
      console.error('Ошибка загрузки клубов:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 40 }}>
        <div className="spinner"></div>
        <p>Загрузка клубов...</p>
      </div>
    );
  }

  return (
    <div className="clubs-page" style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Все клубы</h1>
          <p className="page-subtitle">Просмотрите все клубы — выберите карточку чтобы перейти на страницу клуба</p>
        </div>
        <div>
          <button className="add-button" onClick={() => navigate('/')}>На главную</button>
        </div>
      </div>

      <div className="filters-section">
        {/* Простые фильтры/поиск можно добавить здесь */}
      </div>

      <div className="clubs-grid">
        {clubs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏔️</div>
            <h3>Клубы не найдены</h3>
            <p>Попробуйте позже</p>
          </div>
        ) : (
          clubs.map(club => (
            <div key={club.id} onClick={() => navigate(`/clubs/${club.id}`)}>
              <ClubGridItem club={club} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ClubsPage;