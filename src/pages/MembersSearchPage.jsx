import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClubs } from '../services/api';
import SearchBar from '../components/UI/SearchBar';
import { normalizeImageSrc } from '../utils/imageSrc';
import './MembersSearchPage.css';

const MembersSearchPage = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await getClubs(true);
        const data = res?.data ?? res;
        setClubs(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('Ошибка загрузки клубов/участников:', e);
        setClubs([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const allMembers = useMemo(() => {
    return (clubs || []).flatMap((club) =>
      (club.members || []).map((m) => ({
        ...m,
        clubId: club.id,
        clubName: club.name,
        clubCity: club.city,
      }))
    );
  }, [clubs]);

  const filtered = useMemo(() => {
    const q = (query || '').trim().toLowerCase();
    if (!q) return allMembers;
    return allMembers.filter((m) => {
      const fullName = (m.full_name || '').toLowerCase();
      const clubName = (m.clubName || '').toLowerCase();
      return fullName.includes(q) || clubName.includes(q);
    });
  }, [allMembers, query]);

  if (loading) {
    return (
      <div className="members-search-page">
        <div className="members-header">
          <h1>Участники</h1>
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="members-search-page">
      <div className="members-header">
        <div>
          <h1>Участники</h1>
          <p>{filtered.length} из {allMembers.length}</p>
        </div>
        <div className="members-search">
          <SearchBar onSearch={setQuery} placeholder="Поиск по ФИО или клубу..." />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="members-empty">
          <div className="members-empty-icon">👥</div>
          <h3>Ничего не найдено</h3>
          <p>Попробуйте изменить запрос поиска</p>
        </div>
      ) : (
        <div className="members-grid">
          {filtered.map((m) => {
            const avatar = normalizeImageSrc(m.avatar) || '/images/avatars/default.png';
            return (
              <button
                key={`${m.clubId}-${m.id}`}
                className="member-tile"
                onClick={() => navigate(`/members/${m.id}`)}
                type="button"
              >
                <img
                  className="member-avatar"
                  src={avatar}
                  alt={m.full_name}
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
                />
                <div className="member-meta">
                  <div className="member-name">{m.full_name}</div>
                  <div className="member-sub">
                    <span className="member-club">{m.clubName}</span>
                    {m.clubCity ? <span className="member-city"> · {m.clubCity}</span> : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MembersSearchPage;
