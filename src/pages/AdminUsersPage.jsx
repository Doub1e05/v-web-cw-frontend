import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsers } from '../services/api';

const AdminUsersPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) navigate('/');
  }, [loading, user, navigate]);

  const load = async () => {
    setError('');
    try {
      const data = await getUsers({ q });
      setItems(data);
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось загрузить пользователей');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user?.role]);

  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!user || user.role !== 'admin') return null;

  const roleLabel = (role) => {
    if (role === 'admin') return 'Админ';
    if (role === 'club_leader') return 'Руководитель';
    if (role === 'no_club') return 'Без клуба';
    return 'Участник';
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h2 style={{ marginBottom: 12 }}>Пользователи</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Поиск по ФИО или email"
          style={{ flex: 1 }}
        />
        <button className="nav-btn" onClick={load}>Найти</button>
      </div>

      {error && <div style={{ marginBottom: 12, color: '#b00' }}>{error}</div>}

      <div style={{ display: 'grid', gap: 8 }}>
        {items.map((u) => (
          <Link
            key={u.id}
            to={`/admin/users/${u.id}`}
            style={{ padding: 12, border: '1px solid rgba(0,0,0,0.08)', borderRadius: 10, textDecoration: 'none' }}
          >
            <div style={{ fontWeight: 600 }}>{u.full_name || u.email}</div>
            <div style={{ opacity: 0.75, fontSize: 13 }}>{u.email} · {roleLabel(u.role)}</div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminUsersPage;
