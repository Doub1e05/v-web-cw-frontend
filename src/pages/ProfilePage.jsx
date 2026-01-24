import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getClubs, getMyMember, invalidateClubsCache, updateMe, updateMyMember, uploadMyAvatar } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const ProfilePage = () => {
  const { user, loading, refreshMe } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const [clubs, setClubs] = useState([]);
  const [memberLoading, setMemberLoading] = useState(false);
  const [myMember, setMyMember] = useState(null);
  const [clubId, setClubId] = useState('');
  const [memberDraft, setMemberDraft] = useState({ official_hikes: '', unofficial_hikes: '', about: '' });
  const [savingMember, setSavingMember] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || '');
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      setMemberLoading(true);
      try {
        const [clubsRes, memberRes] = await Promise.all([
          getClubs(true),
          getMyMember().catch((e) => {
            if (e?.response?.status === 404) return null;
            throw e;
          }),
        ]);
        if (!mounted) return;

        setClubs(clubsRes?.data || []);

        const m = memberRes ? (memberRes?.data ?? memberRes) : null;
        setMyMember(m);
        setClubId(m?.club_id ? String(m.club_id) : '');
        setMemberDraft({
          official_hikes: m?.official_hikes || '',
          unofficial_hikes: m?.unofficial_hikes || '',
          about: m?.about || '',
        });
      } catch (e2) {
        console.error(e2);
      } finally {
        if (mounted) setMemberLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [user]);

  const previewSrc = useMemo(() => normalizeImageSrc(user?.avatar) || '/images/avatars/default.png', [user?.avatar]);

  const onUploadAvatar = async () => {
    if (!avatarFile) return;
    setStatus('');
    setError('');
    setUploading(true);
    try {
      await uploadMyAvatar(avatarFile);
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
      await updateMe({ full_name: fullName });
      invalidateClubsCache();
      await refreshMe();
      setStatus('Сохранено');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сохранить профиль');
    }
  };

  const onSaveMemberProfile = async () => {
    setStatus('');
    setError('');
    setSavingMember(true);
    try {
      const payload = {
        unofficial_hikes: memberDraft.unofficial_hikes,
        about: memberDraft.about,
      };

      if (user?.role === 'admin') {
        if (!clubId) {
          setError('Выберите клуб');
          return;
        }
        payload.club_id = Number(clubId);
      }
      if (user?.role === 'admin') {
        payload.official_hikes = memberDraft.official_hikes;
      }

      const updated = await updateMyMember(payload);
      setMyMember(updated);
      setStatus('Профиль участника сохранён');
      invalidateClubsCache();
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сохранить профиль участника');
    } finally {
      setSavingMember(false);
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
          <div style={{ opacity: 0.7 }}>{`Разряд: ${user.rank || 'без разряда'}`}</div>
        </div>
      </div>

      <form onSubmit={onSave} style={{ display: 'grid', gap: 12 }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span>ФИО</span>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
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

      <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <h3 style={{ margin: '0 0 12px 0' }}>Профиль участника</h3>

        {memberLoading ? (
          <div style={{ opacity: 0.8 }}>Загрузка…</div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {user?.role === 'admin' ? (
              <label style={{ display: 'grid', gap: 6 }}>
                <span>Клуб</span>
                <select value={clubId} onChange={(e) => setClubId(e.target.value)}>
                  <option value="">— выберите клуб —</option>
                  {clubs.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div style={{ display: 'grid', gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>Клуб</span>
                <div style={{ opacity: 0.9 }}>
                  {clubs.find((c) => String(c.id) === String(myMember?.club_id))?.name || '—'}
                </div>
              </div>
            )}

            <label style={{ display: 'grid', gap: 6 }}>
              <span>Официальные походы</span>
              {user?.role === 'admin' ? (
                <textarea
                  rows={6}
                  value={memberDraft.official_hikes}
                  onChange={(e) => setMemberDraft((p) => ({ ...p, official_hikes: e.target.value }))}
                  placeholder="Напишите про официальные походы…"
                />
              ) : (
                <div style={{ whiteSpace: 'pre-wrap', opacity: 0.9 }}>
                  {memberDraft.official_hikes || 'Пусто'}
                </div>
              )}
            </label>

            <label style={{ display: 'grid', gap: 6 }}>
              <span>Неофициальные походы</span>
              <textarea
                rows={6}
                value={memberDraft.unofficial_hikes}
                onChange={(e) => setMemberDraft((p) => ({ ...p, unofficial_hikes: e.target.value }))}
                placeholder="Напишите про неофициальные походы…"
              />
            </label>

            <label style={{ display: 'grid', gap: 6 }}>
              <span>О себе</span>
              <textarea
                rows={6}
                value={memberDraft.about}
                onChange={(e) => setMemberDraft((p) => ({ ...p, about: e.target.value }))}
                placeholder="Расскажите о себе…"
              />
            </label>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="nav-btn" onClick={onSaveMemberProfile} disabled={savingMember}>
                {savingMember ? 'Сохранение…' : 'Сохранить'}
              </button>
              {myMember && (
                <div style={{ opacity: 0.75, fontSize: 13 }}>
                  Сейчас: клуб #{myMember.club_id}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
