import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { invalidateClubsCache, updateMe, uploadMyAvatar } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const ProfilePage = () => {
  const { user, loading, refreshMe } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || '');
    setAvatar(user.avatar || '');
  }, [user]);

  const previewSrc = useMemo(() => normalizeImageSrc(avatar) || '/images/avatars/default.png', [avatar]);

  const onUploadAvatar = async () => {
    if (!avatarFile) return;
    setStatus('');
    setError('');
    setUploading(true);
    try {
      const updated = await uploadMyAvatar(avatarFile);
      setAvatar(updated?.avatar || '');
      setAvatarFile(null);
      invalidateClubsCache();
      await refreshMe();
      setStatus('Аватар обновлён');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось загрузить аватар');
    } finally {
      setUploading(false);
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    setStatus('');
    setError('');
    try {
      await updateMe({ full_name: fullName, avatar });
      invalidateClubsCache();
      await refreshMe();
      setStatus('Сохранено');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сохранить профиль');
    }
  };

  if (loading) return <div style={{ padding: 24 }}>Загрузка...</div>;
  if (!user) return null;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
      <h2 style={{ marginBottom: 12 }}>Профиль</h2>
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
          <div style={{ fontWeight: 600 }}>{user.full_name || user.email}</div>
          <div style={{ opacity: 0.7 }}>{user.email}</div>
        </div>
      </div>

      <form onSubmit={onSave} style={{ display: 'grid', gap: 12 }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>ФИО</span>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>Аватар (URL или /static/...)</span>
          <input value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="/static/images/..." />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span>Загрузить аватар (файл)</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
          />
        </label>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="nav-btn"
            onClick={onUploadAvatar}
            disabled={!avatarFile || uploading}
          >
            {uploading ? 'Загрузка…' : 'Загрузить файл'}
          </button>

          <button type="submit" className="nav-btn primary" style={{ width: 'fit-content' }}>
            Сохранить
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
