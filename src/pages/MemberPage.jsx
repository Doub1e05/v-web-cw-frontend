import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMember, updateMember } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const MemberPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [member, setMember] = useState(null);
  const [activeTab, setActiveTab] = useState('official');
  const [draft, setDraft] = useState({ official_hikes: '', unofficial_hikes: '', about: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getMember(id);
        if (!mounted) return;
        const m = res.data ?? res;
        setMember(m);
        setDraft({
          official_hikes: m?.official_hikes || '',
          unofficial_hikes: m?.unofficial_hikes || '',
          about: m?.about || '',
        });

        // Default to an editable tab for non-admins.
        if (user?.role !== 'admin') {
          setActiveTab('unofficial');
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => { mounted = false; };
  }, [id, user?.role]);

  const isAdmin = user?.role === 'admin';
  const isSelf = Boolean(
    user?.id && Number.isFinite(Number(member?.user_id)) && Number(user.id) === Number(member.user_id)
  );

  if (!member) return <div>Загрузка...</div>;

  const avatar = normalizeImageSrc(member.avatar);

  const canEditOfficial = isAdmin;
  const canEditPersonal = isAdmin || isSelf;

  const tabConfig = [
    { key: 'official', title: 'Официальные походы', canEdit: canEditOfficial },
    { key: 'unofficial', title: 'Неофициальные походы', canEdit: canEditPersonal },
    { key: 'about', title: 'О себе', canEdit: canEditPersonal },
  ];

  const current = tabConfig.find((t) => t.key === activeTab) || tabConfig[0];
  const currentValue =
    activeTab === 'official'
      ? draft.official_hikes
      : activeTab === 'unofficial'
        ? draft.unofficial_hikes
        : draft.about;

  const onSaveTab = async () => {
    setStatus('');
    setError('');
    setSaving(true);
    try {
      const payload =
        activeTab === 'official'
          ? { official_hikes: draft.official_hikes }
          : activeTab === 'unofficial'
            ? { unofficial_hikes: draft.unofficial_hikes }
            : { about: draft.about };
      const updated = await updateMember(member.id, payload);
      const m = updated?.data ?? updated;
      setMember(m);
      setDraft({
        official_hikes: m?.official_hikes || '',
        unofficial_hikes: m?.unofficial_hikes || '',
        about: m?.about || '',
      });
      setStatus('Сохранено');
    } catch (e2) {
      setError(e2?.response?.data?.detail || 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="member-page">
      <div className="member-header">
        <img
          className="member-page-avatar"
          src={avatar || '/images/avatars/default.png'}
          alt={member.full_name}
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
        />
        <div className="member-info">
          <h2>{member.full_name}</h2>
        </div>
      </div>
      
      <div className="member-details">
        <h3>Детали участника</h3>
        <p><strong>Роль:</strong> {member.role === 'leader' ? 'Руководитель' : 'Участник'}</p>
        <p><strong>Походы:</strong> {member.hikes || 'Информация о походах отсутствует'}</p>
        <p><strong>Достижения:</strong> {member.achievements || 'Достижения отсутствуют'}</p>

        <div style={{ marginTop: 16 }}>
          <h3 style={{ marginBottom: 10 }}>Профиль</h3>

          {status && <div style={{ marginBottom: 10, color: '#0a7' }}>{status}</div>}
          {error && <div style={{ marginBottom: 10, color: '#b00' }}>{error}</div>}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {tabConfig.map((t) => (
              <button
                key={t.key}
                type="button"
                className={t.key === activeTab ? 'nav-btn primary' : 'nav-btn'}
                onClick={() => {
                  setStatus('');
                  setError('');
                  setActiveTab(t.key);
                }}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {current.canEdit ? (
              <textarea
                rows={8}
                value={currentValue}
                onChange={(e) => {
                  const v = e.target.value;
                  setDraft((p) =>
                    activeTab === 'official'
                      ? { ...p, official_hikes: v }
                      : activeTab === 'unofficial'
                        ? { ...p, unofficial_hikes: v }
                        : { ...p, about: v }
                  );
                }}
              />
            ) : (
              <div style={{ whiteSpace: 'pre-wrap', opacity: 0.9 }}>
                {currentValue || 'Пусто'}
              </div>
            )}

            {current.canEdit && (
              <button type="button" className="nav-btn" onClick={onSaveTab} disabled={saving}>
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
            )}
          </div>
        </div>
      </div>
      
      <button 
        onClick={() => window.history.back()} 
        className="back-button"
      >
        ← Назад
      </button>
    </div>
  );
};

export default MemberPage;