import React, { useEffect, useState } from 'react';
import { getClubs } from '../services/api';
import MemberCard from '../components/Member/MemberCard';
import './MembersPage.css';

const MembersPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const response = await getClubs();
      const allMembers = response.data.flatMap(club => 
        (club.members || []).map(member => ({
          ...member,
          clubName: club.name,
          clubId: club.id
        }))
      );
      setMembers(allMembers);
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки участников:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Загрузка участников...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="members-page">
      <div className="page-header">
        <h1 className="page-title">Участники клубов</h1>
        <p className="page-subtitle">
          {members.length} участников в {Array.from(new Set(members.map(m => m.clubName))).length} клубах
        </p>
      </div>

      <div className="members-grid">
        {members.map(member => (
          <MemberCard key={member.id} member={member} />
        ))}
      </div>
    </div>
  );
};

export default MembersPage;