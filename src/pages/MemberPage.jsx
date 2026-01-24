import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMember } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const MemberPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [member, setMember] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getMember(id);
        if (!mounted) return;
        const m = res.data ?? res;
        setMember(m);
      } catch (e) {
        console.error(e);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const isAdmin = user?.role === 'admin';
  const avatar = useMemo(() => normalizeImageSrc(member?.avatar), [member?.avatar]);
  const canAdminEditUser = Boolean(isAdmin && Number.isFinite(Number(member?.user_id)));

  if (!member) return <div>Загрузка...</div>;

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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ margin: 0 }}>{member.full_name}</h2>
            {canAdminEditUser && (
              <button
                type="button"
                className="nav-btn"
                onClick={() => navigate(`/admin/users/${member.user_id}`)}
                title="Редактировать пользователя"
                style={{ padding: '6px 10px', lineHeight: 1 }}
              >
                ⚙️
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="member-details">
        <p><strong>Роль:</strong> {member.role === 'leader' ? 'Руководитель' : 'Участник'}</p>
        <p><strong>Разряд:</strong> {member.rank || 'без разряда'}</p>
        <p><strong>Достижения:</strong> {member.achievements || 'Достижения отсутствуют'}</p>

        <div style={{ marginTop: 16, display: 'grid', gap: 14 }}>
          <div>
            <h4 style={{ margin: '0 0 6px 0' }}>Официальные походы</h4>
            <div style={{ whiteSpace: 'pre-wrap', opacity: 0.9 }}>
              {member.official_hikes || 'Пусто'}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 6px 0' }}>Неофициальные походы</h4>
            <div style={{ whiteSpace: 'pre-wrap', opacity: 0.9 }}>
              {member.unofficial_hikes || 'Пусто'}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 6px 0' }}>О себе</h4>
            <div style={{ whiteSpace: 'pre-wrap', opacity: 0.9 }}>
              {member.about || 'Пусто'}
            </div>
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