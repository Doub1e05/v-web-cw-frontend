import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getClub, updateClub, deleteMember, deleteNews } from "../services/api";
import AddNewsForm from "../components/News/AddNewsForm";
import AddMemberForm from "../components/Members/AddMemberForm";
import MembersAccordion from "../components/MembersAccordion";
import { normalizeImageSrc } from '../utils/imageSrc';
import "./ClubPage.css";

const ClubPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("about");
  const [showAddNewsModal, setShowAddNewsModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [news, setNews] = useState([]);
  const [editingDescription, setEditingDescription] = useState(false);
  const [descriptionText, setDescriptionText] = useState("");
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);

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

  const handleEditDescription = () => {
    setDescriptionText(club.description || "");
    setEditingDescription(true);
  };

  const handleSaveDescription = async () => {
    try {
      const updated = await updateClub(id, { description: descriptionText });
      setClub(updated);
      setEditingDescription(false);
    } catch (err) {
      console.error("Ошибка сохранения описания:", err);
    }
  };

  const handleCancelEdit = () => {
    setEditingDescription(false);
    setDescriptionText("");
  };

  const handleMemberAdded = (created) => {
    if (!created) return;
    setClub(prev => ({
      ...prev,
      members: [created, ...(prev.members || [])]
    }));
    setShowAddMemberModal(false);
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
      <div className="club-header">
        <button className="back-button-header" onClick={() => navigate(-1)}>← Назад</button>
        <div className="header-main">
          <div className="club-avatar-large">
            <img
              src={normalizeImageSrc(club.logo) || '/images/avatars/default.png'}
              alt={club.name}
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
            />
          </div>
          <div className="club-info-main">
            <h1 className="club-title">{club.name} {club.is_student === 1 && <span className="student-badge-title">🎓 Студенческий</span>}</h1>
            <div className="club-meta">
              <div className="meta-badge location"><span className="meta-icon">📍</span>{club.city}</div>
              <div className="meta-badge members"><span className="meta-icon">👥</span>{club.members?.length || 0} участников</div>
              <div className="meta-badge active"><span className="meta-icon">📰</span>{news.length} новостей</div>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs-navigation">
        <div className="tabs-container">
          <button className={`tab-btn ${activeTab === "about" ? "active" : ""}`} onClick={() => setActiveTab("about")}>О клубе</button>
          <button className={`tab-btn ${activeTab === "news" ? "active" : ""}`} onClick={() => setActiveTab("news")}>
            Новости <span className="tab-count">{news.length}</span>
          </button>
          <button className={`tab-btn ${activeTab === "members" ? "active" : ""}`} onClick={() => setActiveTab("members")}>
            Участники <span className="tab-count">{club.members?.length || 0}</span>
          </button>
        </div>
      </div>

      <div className="tabs-content">
        {activeTab === "about" && (
          <div className="tab-pane">
            <div className="content-section">
              <div className="section-header-with-action">
                <h2 className="section-title">Описание клуба</h2>
                <button
                  className="action-button add"
                  onClick={handleEditDescription}
                >
                  <span className="action-icon">✏️</span> Редактировать описание
                </button>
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
                <button
                  className="action-button add"
                  onClick={() => setShowAddNewsModal(true)}
                >
                  <span className="action-icon">＋</span> Добавить новость
                </button>
              </div>

              {news && news.length > 0 ? (
                <div className="news-container">
                  {news.map((item) => (
                    <div key={item.id} className="news-card">
                      <div className="news-image">
                        {item.image ? <img src={item.image} alt={item.title} /> : <div className="news-image-placeholder">📰</div>}
                        <div className="news-badge">{formatDate(item.date)}</div>
                      </div>
                      <div className="news-content">
                        <div className="news-header">
                          <h3 className="news-title">{item.title}</h3>
                          <button
                            className="delete-news-button"
                            onClick={() => handleNewsDeleted(item.id)}
                          >
                            Удалить
                          </button>
                        </div>
                        <p className="news-text">{item.text}</p>
                      </div>
                    </div>
                  ))}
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
                <button
                  className="action-button add"
                  onClick={() => setShowAddMemberModal(true)}
                >
                  <span className="action-icon">＋</span> Добавить участника
                </button>
              </div>
              <MembersAccordion members={club.members || []} onDelete={handleMemberDeleted} />
            </div>
          </div>
        )}
      </div>

      {/* Модалка для добавления новости */}
      {showAddNewsModal && (
        <div className="modal-overlay" onClick={() => setShowAddNewsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Добавить новость</h3>
            <AddNewsForm clubId={id} onAdd={handleNewsAdded} />
          </div>
        </div>
      )}

      {/* Модалка для добавления участника */}
      {showAddMemberModal && (
        <div className="modal-overlay" onClick={() => setShowAddMemberModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Добавить участника</h3>
            <AddMemberForm clubId={id} onAdd={handleMemberAdded} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ClubPage;
