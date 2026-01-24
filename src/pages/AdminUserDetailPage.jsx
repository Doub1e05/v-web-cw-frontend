import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assignUserToClub, deleteUserAdmin, getClubs, getUserById, resetUserPasswordAdmin, updateUserAdmin } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const AdminUserDetailPage = () => {
  const { id } = useParams();
  const userId = Number(id);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [target, setTarget] = useState(null);
  const [clubs, setClubs] = useState([]);
  const [form, setForm] = useState({ email: '', full_name: '', role: 'member', rank: 'без разряда' });
  const [assign, setAssign] = useState({ clubId: '', role: 'participant' });
  const [resetPw, setResetPw] = useState({ password: '', confirm: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) navigate('/');
  }, [loading, user, navigate]);

  const previewSrc = useMemo(() => normalizeImageSrc(target?.avatar) || '/images/avatars/default.png', [target?.avatar]);

  const load = async () => {
    setError('');
    setStatus('');
    try {
      const [u, c] = await Promise.all([getUserById(userId), getClubs(true).then(r => r.data ?? r)]);
      setTarget(u);
      setForm({
        email: u.email || '',
        full_name: u.full_name || '',
        role: u.role || 'member',
        rank: u.rank || 'без разряда',
      });
      setClubs(c);
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось загрузить пользователя');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin' && Number.isFinite(userId)) load();
  }, [user?.role, userId]);

  const onSave = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      const updated = await updateUserAdmin(userId, form);
      setTarget(updated);
      setStatus('Сохранено');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сохранить');
    }
  };

  const onAssign = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      await assignUserToClub(userId, { clubId: Number(assign.clubId), role: assign.role });
      setStatus('Клуб назначен');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось назначить клуб');
    }
  };

  const onResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    if (!resetPw.password || resetPw.password.length < 6) {
      setError('Пароль должен быть не короче 6 символов');
      return;
    }
    if (resetPw.password !== resetPw.confirm) {
      setError('Пароли не совпадают');
      return;
    }
    try {
      await resetUserPasswordAdmin(userId, resetPw.password);
      setResetPw({ password: '', confirm: '' });
      setStatus('Пароль сброшен');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сбросить пароль');
    }
  };

  const onDeleteUser = async () => {
    setError('');
    setStatus('');
    if (!target?.id) return;

    const ok = window.confirm('Удалить пользователя? Это действие необратимо.');
    if (!ok) return;

    try {
      await deleteUserAdmin(target.id);
      navigate('/admin/users');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось удалить пользователя');
    }
  };

  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!user || user.role !== 'admin') return null;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <button className="nav-btn" onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>← Назад</button>
      <h2 style={{ marginBottom: 12 }}>Профиль пользователя</h2>

      {status && <div style={{ marginBottom: 12, color: '#0a7' }}>{status}</div>}
      {error && <div style={{ marginBottom: 12, color: '#b00' }}>{error}</div>}

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16 }}>
        <img
          src={previewSrc}
          alt="avatar"
          style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }}
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
        />
        <div>
          <div style={{ fontWeight: 700 }}>{target?.full_name || target?.email}</div>
          <div style={{ opacity: 0.75 }}>{target?.email}</div>
        </div>
      </div>

      <form onSubmit={onSave} style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>ФИО</span>
          <input value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Email</span>
          <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Роль</span>
          <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
            <option value="member">Участник</option>
            <option value="club_leader">Руководитель</option>
            <option value="admin">Админ</option>
            <option value="no_club">Без клуба</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>Разряд</span>
          <select value={form.rank} onChange={(e) => setForm((p) => ({ ...p, rank: e.target.value }))}>
            <option value="без разряда">Без разряда</option>
            <option value="3 разряд">3 разряд</option>
            <option value="2 разряд">2 разряд</option>
            <option value="1 разряд">1 разряд</option>
            <option value="КМС">КМС</option>
            <option value="МС">МС</option>
            <option value="МСМК">МСМК</option>
          </select>
        </label>
        <button className="nav-btn primary" style={{ width: 'fit-content' }} type="submit">Сохранить</button>
      </form>

      <h3 style={{ marginBottom: 10 }}>Назначить клуб</h3>
      <form onSubmit={onAssign} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={assign.clubId} onChange={(e) => setAssign((p) => ({ ...p, clubId: e.target.value }))} required>
          <option value="">Выберите клуб</option>
          {clubs.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select value={assign.role} onChange={(e) => setAssign((p) => ({ ...p, role: e.target.value }))}>
          <option value="participant">participant</option>
          <option value="leader">leader</option>
        </select>
        <button className="nav-btn" type="submit">Назначить</button>
      </form>

      <h3 style={{ marginTop: 22, marginBottom: 10 }}>Сбросить пароль</h3>
      <form onSubmit={onResetPassword} style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Новый пароль</span>
          <input
            type="password"
            value={resetPw.password}
            onChange={(e) => setResetPw((p) => ({ ...p, password: e.target.value }))}
            autoComplete="new-password"
          />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Повторите пароль</span>
          <input
            type="password"
            value={resetPw.confirm}
            onChange={(e) => setResetPw((p) => ({ ...p, confirm: e.target.value }))}
            autoComplete="new-password"
          />
        </label>
        <button className="nav-btn" type="submit" style={{ width: 'fit-content' }}>
          Сбросить пароль
        </button>
      </form>

      <h3 style={{ marginTop: 22, marginBottom: 10, color: '#b00' }}>Опасная зона</h3>
      <button
        className="nav-btn"
        type="button"
        onClick={onDeleteUser}
        style={{ width: 'fit-content', borderColor: '#b00', color: '#b00' }}
      >
        Удалить пользователя
      </button>
    </div>
  );
};

export default AdminUserDetailPage;
