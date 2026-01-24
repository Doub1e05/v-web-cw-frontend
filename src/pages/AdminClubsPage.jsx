import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createClubAdmin, getClubs, uploadImage } from '../services/api';

const AdminClubsPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    city: '',
    latitude: '',
    longitude: '',
    is_student: 0,
    description: '',
    logo: '',
  });

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) navigate('/');
  }, [loading, user, navigate]);

  const load = async () => {
    setError('');
    try {
      const res = await getClubs(true);
      const clubs = res.data ?? res;
      setItems(Array.isArray(clubs) ? clubs : []);
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось загрузить клубы');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user?.role]);

  const filtered = useMemo(() => {
    const text = (q || '').trim().toLowerCase();
    if (!text) return items;
    return items.filter((c) => {
      const name = (c?.name || '').toLowerCase();
      const city = (c?.city || '').toLowerCase();
      return name.includes(text) || city.includes(text);
    });
  }, [items, q]);

  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!user || user.role !== 'admin') return null;

  const toNumberOrUndefined = (v) => {
    if (v === '' || v === null || v === undefined) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  const onUploadLogo = async (file) => {
    setError('');
    setCreating(true);
    try {
      const { url } = await uploadImage(file);
      setCreateForm((p) => ({ ...p, logo: url }));
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось загрузить логотип');
    } finally {
      setCreating(false);
    }
  };

  const onCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const payload = {
        name: createForm.name,
        city: createForm.city || null,
        description: createForm.description || null,
        is_student: createForm.is_student ? 1 : 0,
        logo: createForm.logo || null,
      };
      const lat = toNumberOrUndefined(createForm.latitude);
      const lon = toNumberOrUndefined(createForm.longitude);
      if (lat !== undefined) payload.latitude = lat;
      if (lon !== undefined) payload.longitude = lon;

      const created = await createClubAdmin(payload);
      setCreateOpen(false);
      setCreateForm({ name: '', city: '', latitude: '', longitude: '', is_student: 0, description: '', logo: '' });
      await load();
      if (created?.id) navigate(`/admin/clubs/${created.id}`);
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось создать клуб');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h2 style={{ marginBottom: 12 }}>Клубы</h2>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
        <button className="nav-btn primary" onClick={() => setCreateOpen((v) => !v)}>
          {createOpen ? 'Скрыть создание' : 'Добавить клуб'}
        </button>
      </div>

      {createOpen && (
        <form onSubmit={onCreate} style={{ display: 'grid', gap: 10, padding: 12, border: '1px solid rgba(0,0,0,0.08)', borderRadius: 12, marginBottom: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <span>Название</span>
            <input value={createForm.name} onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))} required />
          </label>

          <label style={{ display: 'grid', gap: 6 }}>
            <span>Город</span>
            <input value={createForm.city} onChange={(e) => setCreateForm((p) => ({ ...p, city: e.target.value }))} />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'grid', gap: 6 }}>
              <span>Широта</span>
              <input value={createForm.latitude} onChange={(e) => setCreateForm((p) => ({ ...p, latitude: e.target.value }))} inputMode="decimal" />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span>Долгота</span>
              <input value={createForm.longitude} onChange={(e) => setCreateForm((p) => ({ ...p, longitude: e.target.value }))} inputMode="decimal" />
            </label>
          </div>

          <label style={{ display: 'grid', gap: 6 }}>
            <span>Описание</span>
            <textarea value={createForm.description} onChange={(e) => setCreateForm((p) => ({ ...p, description: e.target.value }))} rows={4} />
          </label>

          <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={Boolean(createForm.is_student)}
              onChange={(e) => setCreateForm((p) => ({ ...p, is_student: e.target.checked ? 1 : 0 }))}
            />
            <span>Студенческий клуб</span>
          </label>

          <label style={{ display: 'grid', gap: 6 }}>
            <span>Логотип (файл)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadLogo(f);
              }}
              disabled={creating}
            />
          </label>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="nav-btn" type="submit" disabled={creating}>
              {creating ? 'Создание…' : 'Создать'}
            </button>
            <button
              className="nav-btn"
              type="button"
              onClick={() => {
                setCreateOpen(false);
                setCreateForm({ name: '', city: '', latitude: '', longitude: '', is_student: 0, description: '', logo: '' });
              }}
              disabled={creating}
            >
              Отмена
            </button>
            {createForm.logo && (
              <div style={{ opacity: 0.8, fontSize: 13 }}>Логотип загружен</div>
            )}
          </div>
        </form>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Поиск по названию или городу"
          style={{ flex: 1 }}
        />
        <button className="nav-btn" onClick={load}>Обновить</button>
      </div>

      {error && <div style={{ marginBottom: 12, color: '#b00' }}>{error}</div>}

      <div style={{ display: 'grid', gap: 8 }}>
        {filtered.map((c) => (
          <Link
            key={c.id}
            to={`/admin/clubs/${c.id}`}
            style={{ padding: 12, border: '1px solid rgba(0,0,0,0.08)', borderRadius: 10, textDecoration: 'none' }}
          >
            <div style={{ fontWeight: 600 }}>{c.name}</div>
            <div style={{ opacity: 0.75, fontSize: 13 }}>
              {(c.city || '—')} · {c.is_student ? 'Студенческий' : 'Обычный'}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminClubsPage;
