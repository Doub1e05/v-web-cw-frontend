import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { deleteClubAdmin, getClub, invalidateClubsCache, updateClub, uploadImage } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const AdminClubDetailPage = () => {
  const { id } = useParams();
  const clubId = Number(id);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [club, setClub] = useState(null);
  const [form, setForm] = useState({
    name: '',
    city: '',
    latitude: '',
    longitude: '',
    description: '',
    is_student: 0,
    logo: '',
  });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) navigate('/');
  }, [loading, user, navigate]);

  const logoSrc = useMemo(() => normalizeImageSrc(form.logo || club?.logo), [form.logo, club?.logo]);

  const load = async () => {
    setError('');
    setStatus('');
    try {
      const res = await getClub(clubId);
      const c = res.data;
      setClub(c);
      setForm({
        name: c?.name || '',
        city: c?.city || '',
        latitude: c?.latitude ?? '',
        longitude: c?.longitude ?? '',
        description: c?.description || '',
        is_student: c?.is_student || 0,
        logo: c?.logo || '',
      });
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось загрузить клуб');
    }
  };

  useEffect(() => {
    if (user?.role === 'admin' && Number.isFinite(clubId)) load();
  }, [user?.role, clubId]);

  const onSave = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const payload = {
        name: form.name,
        city: form.city,
        description: form.description,
        is_student: Number(form.is_student) ? 1 : 0,
        logo: form.logo || null,
      };

      if (form.latitude !== '') payload.latitude = Number(form.latitude);
      if (form.longitude !== '') payload.longitude = Number(form.longitude);

      const updated = await updateClub(clubId, payload);
      invalidateClubsCache();
      setClub(updated);
      setStatus('Сохранено');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сохранить');
    } finally {
      setBusy(false);
    }
  };

  const onUploadLogo = async (file) => {
    setError('');
    setStatus('');
    setBusy(true);
    try {
      const { url } = await uploadImage(file);
      setForm((p) => ({ ...p, logo: url }));
      setStatus('Логотип загружен (не забудьте нажать “Сохранить”)');
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось загрузить логотип');
    } finally {
      setBusy(false);
    }
  };

  const onDeleteClub = async () => {
    setError('');
    setStatus('');
    if (!clubId) return;
    const ok = window.confirm('Удалить клуб? Будут удалены участники и новости клуба. Действие необратимо.');
    if (!ok) return;

    setBusy(true);
    try {
      await deleteClubAdmin(clubId);
      navigate('/admin/clubs');
    } catch (e) {
      setError(e?.response?.data?.detail || 'Не удалось удалить клуб');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!user || user.role !== 'admin') return null;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <button className="nav-btn" onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>← Назад</button>
      <h2 style={{ marginBottom: 12 }}>Клуб</h2>

      {status && <div style={{ marginBottom: 12, color: '#0a7' }}>{status}</div>}
      {error && <div style={{ marginBottom: 12, color: '#b00' }}>{error}</div>}

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16 }}>
        {logoSrc ? (
          <img
            src={logoSrc}
            alt="logo"
            style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/logos/default.png'; }}
          />
        ) : (
          <div style={{ width: 56, height: 56, borderRadius: 12, background: 'rgba(0,0,0,0.06)' }} />
        )}
        <div>
          <div style={{ fontWeight: 700 }}>{club?.name || '—'}</div>
          <div style={{ opacity: 0.75 }}>{club?.city || '—'}</div>
        </div>
      </div>

      <form onSubmit={onSave} style={{ display: 'grid', gap: 12 }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>Название</span>
          <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>Город</span>
          <input value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
        </label>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <span>Широта</span>
            <input
              value={form.latitude}
              onChange={(e) => setForm((p) => ({ ...p, latitude: e.target.value }))}
              inputMode="decimal"
            />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span>Долгота</span>
            <input
              value={form.longitude}
              onChange={(e) => setForm((p) => ({ ...p, longitude: e.target.value }))}
              inputMode="decimal"
            />
          </label>
        </div>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>Описание</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={5}
          />
        </label>

        <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={Boolean(Number(form.is_student))}
            onChange={(e) => setForm((p) => ({ ...p, is_student: e.target.checked ? 1 : 0 }))}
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
            disabled={busy}
          />
        </label>

        <button className="nav-btn primary" type="submit" style={{ width: 'fit-content' }} disabled={busy}>
          {busy ? 'Сохранение...' : 'Сохранить'}
        </button>
      </form>

      <h3 style={{ marginTop: 22, marginBottom: 10, color: '#b00' }}>Опасная зона</h3>
      <button
        className="nav-btn"
        type="button"
        onClick={onDeleteClub}
        disabled={busy}
        style={{ width: 'fit-content', borderColor: '#b00', color: '#b00' }}
      >
        Удалить клуб
      </button>
    </div>
  );
};

export default AdminClubDetailPage;
