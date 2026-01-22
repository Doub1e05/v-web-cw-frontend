import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getClub, updateClub, updateMember, deleteMember, deleteNews, uploadImage } from "../services/api";
import AddNewsForm from "../components/News/AddNewsForm";
import MembersAccordion from "../components/MembersAccordion";
import { useAuth } from "../context/AuthContext";
import { normalizeImageSrc } from '../utils/imageSrc';
import "./ClubPage.css";

const ClubPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("about");
  const [showAddNewsModal, setShowAddNewsModal] = useState(false);
  const [news, setNews] = useState([]);

  const [manageOpen, setManageOpen] = useState(false);
  const [manageTab, setManageTab] = useState('club');
  const [manageError, setManageError] = useState('');
  const [savingClub, setSavingClub] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [clubForm, setClubForm] = useState({
    name: '',
    city: '',
    latitude: '',
    longitude: '',
    logo: '',
    description: '',
    is_student: 0,
  });

  const [memberEditOpen, setMemberEditOpen] = useState(false);
  const [memberSaving, setMemberSaving] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [memberForm, setMemberForm] = useState({
    id: null,
    full_name: '',
    role: 'participant',
    avatar: '',
    hikes: '',
    achievements: '',
  });

  const canManageThisClub = useMemo(() => {
    if (!user || !club) return false;
    if (user.role === 'admin') return true;
    return (club.members || []).some((m) => m.user_id === user.id && m.role === 'leader');
  }, [user, club]);

  useEffect(() => {
    loadClub();
  }, [id]);

  const loadClub = async () => {
    setLoading(true);
    try {
      const res = await getClub(id);
      // API client returns axios response => data is in res.data
      const data = res.data ?? res;
      setClub(data);
      setNews(data.news || []);
    } catch (err) {
      console.error("Ошибка загрузки клуба:", err.response?.data || err.message);
      setClub(null);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Дата не указана";
    const d = new Date(dateString);
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
  };

  const handleNewsAdded = (created) => {
    if (!created) return;
    // backend may return the created object (res.data) — normalize fields
    const item = {
      ...created,
      text: created.text ?? created.content ?? "",
      date: created.date ?? created.published_at ?? created.created_at,
    };
    setNews((prev) => [item, ...(prev || [])]);
    setShowAddNewsModal(false);
  };

  const openManage = () => {
    if (!club) return;
    setManageError('');
    setManageTab('club');
    setClubForm({
      name: club.name ?? '',
      city: club.city ?? '',
      latitude: club.latitude ?? '',
      longitude: club.longitude ?? '',
      logo: club.logo ?? '',
      description: club.description ?? '',
      is_student: Number(club.is_student ?? 0),
    });
    setManageOpen(true);
  };

  const closeManage = () => {
    setManageOpen(false);
    setManageError('');
    setLogoFile(null);
    setLogoUploading(false);
  };

  const uploadClubLogo = async () => {
    if (!logoFile) return;
    setManageError('');
    setLogoUploading(true);
    try {
      const res = await uploadImage(logoFile);
      const url = res?.url || res?.data?.url;
      if (!url) throw new Error('No url returned');
      setClubForm((p) => ({ ...p, logo: url }));
      setLogoFile(null);
    } catch (e) {
      setManageError(e?.response?.data?.detail || 'Не удалось загрузить лого');
    } finally {
      setLogoUploading(false);
    }
  };

  const toNumberOrUndefined = (v) => {
    if (v === '' || v === null || v === undefined) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  const saveClubInfo = async (e) => {
    e?.preventDefault?.();
    setManageError('');
    setSavingClub(true);
    try {
      const payload = {
        name: clubForm.name,
        city: clubForm.city,
        latitude: toNumberOrUndefined(clubForm.latitude),
        longitude: toNumberOrUndefined(clubForm.longitude),
        logo: clubForm.logo || null,
        description: clubForm.description || null,
        is_student: Number.isFinite(Number(clubForm.is_student)) ? Number(clubForm.is_student) : 0,
      };

      // Remove undefined numeric fields
      Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);

      const updated = await updateClub(id, payload);
      setClub(updated);
      setNews(updated.news || []);
      setManageOpen(false);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setManageError(typeof detail === 'string' ? detail : 'Не удалось сохранить изменения клуба.');
    } finally {
      setSavingClub(false);
    }
  };

  const openMemberEdit = (m) => {
    setMemberError('');
    setMemberForm({
      id: m.id,
      full_name: m.full_name ?? '',
      role: m.role ?? 'participant',
      avatar: m.avatar ?? '',
      hikes: m.hikes ?? '',
      achievements: m.achievements ?? '',
    });
    setMemberEditOpen(true);
  };

  const closeMemberEdit = () => {
    setMemberEditOpen(false);
    setMemberError('');
  };

  const saveMember = async (e) => {
    e?.preventDefault?.();
    if (!memberForm.id) return;
    setMemberError('');
    setMemberSaving(true);
    try {
      const updated = await updateMember(memberForm.id, {
        full_name: memberForm.full_name,
        role: memberForm.role,
        avatar: memberForm.avatar || null,
        hikes: memberForm.hikes,
        achievements: memberForm.achievements,
      });
      setClub((prev) => ({
        ...prev,
        members: (prev.members || []).map((m) => (m.id === updated.id ? updated : m)),
      }));
      setMemberEditOpen(false);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setMemberError(typeof detail === 'string' ? detail : 'Не удалось сохранить участника.');
    } finally {
      setMemberSaving(false);
    }
  };

  const handleMemberDeleted = async (memberId) => {
    try {
      await deleteMember(memberId);
      setClub(prev => ({
        ...prev,
        members: prev.members.filter(m => m.id !== memberId)
      }));
    } catch (err) {
      console.error("Ошибка удаления участника:", err);
    }
  };

  const handleNewsDeleted = async (newsId) => {
    try {
      await deleteNews(newsId);
      setNews(prev => prev.filter(n => n.id !== newsId));
      setClub(prev => ({
        ...prev,
        news: prev.news.filter(n => n.id !== newsId)
      }));
    } catch (err) {
      console.error("Ошибка удаления новости:", err);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader">
          <div className="loader-circle"></div>
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="not-found">
        <div className="not-found-content">
          <h2>Клуб не найден</h2>
          <button className="back-button" onClick={() => navigate(-1)}>← Назад</button>
        </div>
      </div>
    );
  }

  return (
    <div className="club-page">
      <div className="club-page-header">
        <button className="club-page-back-button" onClick={() => navigate(-1)}>← Назад</button>
        <div className="club-page-header-main">
          <div className="club-page-avatar">
            <img
              src={normalizeImageSrc(club.logo) || '/images/avatars/default.png'}
              alt={club.name}
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
            />
          </div>
          <div className="club-page-info">
            <h1 className="club-page-title">
              {club.name}{' '}
              {club.is_student === 1 && (
                <span className="student-badge" title="Студенческий клуб">🎓</span>
              )}
            </h1>
            <div className="club-page-meta">
              <div className="club-page-meta-badge location"><span className="club-page-meta-icon">📍</span>{club.city}</div>
              <div className="club-page-meta-badge members"><span className="club-page-meta-icon">👥</span>{club.members?.length || 0} участников</div>
              <div className="club-page-meta-badge active"><span className="club-page-meta-icon">📰</span>{news.length} новостей</div>
            </div>
          </div>
        </div>
      </div>

      <div className="club-page-tabs">
        <div className="club-page-tabs-container">
          <button className={`club-page-tab ${activeTab === "about" ? "active" : ""}`} onClick={() => setActiveTab("about")}>О клубе</button>
          <button className={`club-page-tab ${activeTab === "news" ? "active" : ""}`} onClick={() => setActiveTab("news")}>
            Новости <span className="club-page-tab-count">{news.length}</span>
          </button>
          <button className={`club-page-tab ${activeTab === "members" ? "active" : ""}`} onClick={() => setActiveTab("members")}>
            Участники <span className="club-page-tab-count">{club.members?.length || 0}</span>
          </button>
        </div>
      </div>

      <div className="tabs-content">
        {activeTab === "about" && (
          <div className="tab-pane">
            <div className="content-section">
              <div className="section-header-with-action">
                <h2 className="section-title">Описание клуба</h2>
                {canManageThisClub && (
                  <button className="action-button invite" onClick={openManage}>
                    <span className="action-icon">⚙️</span> Управление клубом
                  </button>
                )}
              </div>
              <div className="description-box">
                <p className="description-text">{club.description || "Описание отсутствует."}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "news" && (
          <div className="tab-pane">
            <div className="content-section">
              <div className="section-header-with-action">
                <h2 className="section-title">Новости клуба</h2>
                {canManageThisClub && (
                  <button
                    className="action-button add"
                    onClick={() => setShowAddNewsModal(true)}
                  >
                    <span className="action-icon">＋</span> Добавить новость
                  </button>
                )}
              </div>

      {news && news.length > 0 ? (
        <div className="news-container">
          {news.map((item) => {
            const imageSrc = normalizeImageSrc(item.image);
            return (
              <div key={item.id} className="news-card">
                <div className="news-header">
                  <div className="news-author">
                    <div className="news-author-avatar">
                      <img
                        src={normalizeImageSrc(club.logo) || '/images/avatars/default.png'}
                        alt={club.name}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
                      />
                    </div>
                    <div className="news-author-meta">
                      <span className="news-author-name">{club.name}</span>
                      <span className="news-date">{formatDate(item.date)}</span>
                    </div>
                  </div>
                  {canManageThisClub && (
                    <button
                      className="delete-news-button"
                      onClick={() => handleNewsDeleted(item.id)}
                    >
                      Удалить
                    </button>
                  )}
                </div>

                <div className="news-image">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt="Иллюстрация новости"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
                    />
                  ) : (
                    <div className="news-image-placeholder">📰</div>
                  )}
                </div>

                <p className="news-text">{item.text || "Текст новости отсутствует"}</p>
              </div>
            );
          })}
        </div>
      ) : (
                <div className="empty-state">
                  <div className="empty-icon">📰</div>
                  <h3>Новостей пока нет</h3>
                  <p>Будьте первым, кто опубликует новость!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "members" && (
          <div className="tab-pane">
            <div className="content-section">
              <div className="section-header-with-action">
                <h2 className="section-title">Участники</h2>
                {canManageThisClub && (
                  <button className="action-button invite" onClick={openManage}>
                    <span className="action-icon">⚙️</span> Управление клубом
                  </button>
                )}
              </div>
              <MembersAccordion members={club.members || []} />
            </div>
          </div>
        )}
      </div>

      {/* Модалка для добавления новости */}
      {canManageThisClub && showAddNewsModal && (
        <div className="modal-overlay" onClick={() => setShowAddNewsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Добавить новость</h3>
            <AddNewsForm clubId={id} onAdd={handleNewsAdded} />
          </div>
        </div>
      )}

      {/* Модалка управления клубом */}
      {canManageThisClub && manageOpen && (
        <div className="modal-overlay" onClick={closeManage}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Управление клубом</h3>

            <div className="club-page-tabs" style={{ padding: 0, borderBottom: 'none' }}>
              <div className="club-page-tabs-container" style={{ margin: 0, padding: 0 }}>
                <button className={`club-page-tab ${manageTab === 'club' ? 'active' : ''}`} onClick={() => setManageTab('club')}>
                  Данные клуба
                </button>
                <button className={`club-page-tab ${manageTab === 'members' ? 'active' : ''}`} onClick={() => setManageTab('members')}>
                  Участники
                </button>
              </div>
            </div>

            {manageError && <div className="modal-error" style={{ marginTop: 12 }}>{manageError}</div>}

            {manageTab === 'club' && (
              <form className="modal-form" onSubmit={saveClubInfo} style={{ marginTop: 12 }}>
                <div className="modal-row">
                  <label className="modal-label">Название</label>
                  <input className="modal-input" value={clubForm.name} onChange={(e) => setClubForm((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="modal-row">
                  <label className="modal-label">Город</label>
                  <input className="modal-input" value={clubForm.city} onChange={(e) => setClubForm((p) => ({ ...p, city: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div className="modal-row" style={{ flex: 1 }}>
                    <label className="modal-label">Широта</label>
                    <input className="modal-input" value={clubForm.latitude} onChange={(e) => setClubForm((p) => ({ ...p, latitude: e.target.value }))} />
                  </div>
                  <div className="modal-row" style={{ flex: 1 }}>
                    <label className="modal-label">Долгота</label>
                    <input className="modal-input" value={clubForm.longitude} onChange={(e) => setClubForm((p) => ({ ...p, longitude: e.target.value }))} />
                  </div>
                </div>
                <div className="modal-row">
                  <label className="modal-label">Лого клуба (только файл)</label>
                  <input
                    type="file"
                    className="modal-input"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <button type="button" className="modal-button" onClick={uploadClubLogo} disabled={!logoFile || logoUploading}>
                      {logoUploading ? 'Загрузка…' : 'Загрузить'}
                    </button>
                    {clubForm.logo && (
                      <img
                        src={normalizeImageSrc(clubForm.logo) || '/images/avatars/default.png'}
                        alt="logo"
                        style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', border: '1px solid #e2e8f0' }}
                        onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = '/images/avatars/default.png'; }}
                      />
                    )}
                  </div>
                </div>
                <div className="modal-row">
                  <label className="modal-label">Описание</label>
                  <textarea className="modal-textarea" value={clubForm.description} onChange={(e) => setClubForm((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="modal-row">
                  <label className="modal-label">Студенческий (0/1)</label>
                  <input className="modal-input" value={clubForm.is_student} onChange={(e) => setClubForm((p) => ({ ...p, is_student: e.target.value }))} />
                </div>

                <div className="modal-actions">
                  <button type="button" className="modal-button cancel" onClick={closeManage}>Закрыть</button>
                  <button type="submit" className="modal-button primary" disabled={savingClub}>{savingClub ? 'Сохранение…' : 'Сохранить'}</button>
                </div>
              </form>
            )}

            {manageTab === 'members' && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(club.members || []).map((m) => (
                    <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 12, border: '1px solid #e6eef8', borderRadius: 12, padding: 10 }}>
                      <img
                        src={normalizeImageSrc(m.avatar) || '/images/avatars/default.png'}
                        alt={m.full_name}
                        style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.full_name}</div>
                        <div style={{ fontSize: 13, color: '#64748b' }}>{m.role === 'leader' ? 'Руководитель' : 'Участник'}</div>
                      </div>
                      <button type="button" className="modal-button cancel" onClick={() => openMemberEdit(m)}>Редактировать</button>
                      <button type="button" className="modal-button primary" onClick={() => handleMemberDeleted(m.id)}>Удалить</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Модалка редактирования участника */}
      {canManageThisClub && memberEditOpen && (
        <div className="modal-overlay" onClick={closeMemberEdit}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Редактировать участника</h3>
            {memberError && <div className="modal-error">{memberError}</div>}
            <form className="modal-form" onSubmit={saveMember} style={{ marginTop: 12 }}>
              <div className="modal-row">
                <label className="modal-label">ФИО</label>
                <input className="modal-input" value={memberForm.full_name} onChange={(e) => setMemberForm((p) => ({ ...p, full_name: e.target.value }))} />
              </div>
              <div className="modal-row">
                <label className="modal-label">Роль (participant/leader)</label>
                <input className="modal-input" value={memberForm.role} onChange={(e) => setMemberForm((p) => ({ ...p, role: e.target.value }))} />
              </div>
              <div className="modal-row">
                <label className="modal-label">Аватар</label>
                <div style={{ fontSize: 13, color: '#64748b' }}>
                  Аватар загружается через профиль пользователя (файлом).
                </div>
              </div>
              <div className="modal-row">
                <label className="modal-label">Походы</label>
                <textarea className="modal-textarea" value={memberForm.hikes} onChange={(e) => setMemberForm((p) => ({ ...p, hikes: e.target.value }))} />
              </div>
              <div className="modal-row">
                <label className="modal-label">Достижения</label>
                <textarea className="modal-textarea" value={memberForm.achievements} onChange={(e) => setMemberForm((p) => ({ ...p, achievements: e.target.value }))} />
              </div>
              <div className="modal-actions">
                <button type="button" className="modal-button cancel" onClick={closeMemberEdit}>Отмена</button>
                <button type="submit" className="modal-button primary" disabled={memberSaving}>{memberSaving ? 'Сохранение…' : 'Сохранить'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClubPage;
