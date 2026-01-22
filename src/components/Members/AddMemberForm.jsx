import React, { useState } from "react";
import { createMember } from "../../services/api";

export default function AddMemberForm({ clubId, onAdd }) {
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("participant");
  const [hikes, setHikes] = useState("");
  const [achievements, setAchievements] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarDataUrl, setAvatarDataUrl] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        setAvatarDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError("Заполните ФИО участника");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        full_name: fullName,
        role,
        hikes: hikes || null,
        achievements: achievements || null,
        // сохраняем прямо dataURL (base64), чтобы аватарка реально отображалась без отдельного upload-сервера
        avatar: avatarDataUrl || null
      };
      const created = await createMember(clubId, payload);
      if (onAdd) onAdd(created);
      setFullName("");
      setRole("participant");
      setHikes("");
      setAchievements("");
      setAvatar(null);
      setAvatarPreview("");
      setAvatarDataUrl("");
    } catch (err) {
      console.error("createMember error:", err.response?.data || err.message);
      setError(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="modal-form" onSubmit={handleSubmit}>
      <div className="modal-row">
        <label className="modal-label">ФИО</label>
        <input
          className="modal-input"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Полное имя участника"
          required
        />
      </div>

      <div className="modal-row">
        <label className="modal-label">Роль</label>
        <select
          className="modal-input"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="participant">Участник</option>
          <option value="leader">Руководитель</option>
        </select>
      </div>

      <div className="modal-row">
        <label className="modal-label">Походы</label>
        <textarea
          className="modal-textarea"
          value={hikes}
          onChange={(e) => setHikes(e.target.value)}
          placeholder="Список походов через запятую"
          rows={3}
        />
      </div>

      <div className="modal-row">
        <label className="modal-label">Достижения</label>
        <textarea
          className="modal-textarea"
          value={achievements}
          onChange={(e) => setAchievements(e.target.value)}
          placeholder="Достижения и разряды"
          rows={3}
        />
      </div>

      <div className="modal-row">
        <label className="modal-label">Аватарка</label>
        <input
          type="file"
          className="modal-input"
          accept="image/*"
          onChange={handleAvatarChange}
        />
        {avatarPreview && (
          <div className="image-preview">
            <img src={avatarPreview} alt="Предпросмотр" style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '8px' }} />
          </div>
        )}
      </div>

      {error && <div className="modal-error">{typeof error === "string" ? error : JSON.stringify(error)}</div>}

      <div className="modal-actions">
        <button type="submit" className="modal-button primary" disabled={loading}>
          {loading ? "Добавление..." : "Добавить участника"}
        </button>
      </div>
    </form>
  );
}
