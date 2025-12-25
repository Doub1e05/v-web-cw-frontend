import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getMember } from '../services/api';
import { normalizeImageSrc } from '../utils/imageSrc';

const MemberPage = () => {
  const { id } = useParams();
  const [member, setMember] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await getMember(id);
        if (!mounted) return;
        setMember(res.data ?? res);
      } catch (e) {
        console.error(e);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  if (!member) return <div>Загрузка...</div>;

  const avatar = normalizeImageSrc(member.avatar);

  return (
    <div className="member-page">
      <div className="member-header">
        <img
          className="member-avatar"
          src={avatar || '/images/avatars/default.png'}
          alt={member.name}
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
        />
        <div className="member-info">
          <h2>{member.name}</h2>
          <p>{member.club_name}</p>
        </div>
      </div>
      
      <div className="member-details">
        <h3>Детали участника</h3>
        <p><strong>Роль:</strong> {member.role === 'leader' ? 'Руководитель' : 'Участник'}</p>
        <p><strong>Походы:</strong> {member.hikes || 'Информация о походах отсутствует'}</p>
        <p><strong>Достижения:</strong> {member.achievements || 'Достижения отсутствуют'}</p>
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