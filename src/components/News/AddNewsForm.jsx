import React, { useState } from "react";
import { createNews } from "../../services/api";
import './AddNewsForm.css';

export default function AddNewsForm({ clubId, onAdd }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !content.trim()) {
      setError("Заполните заголовок и текст новости");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        title,
        text: content,
        date: new Date().toISOString(),
        image: image ? `/images/news/${Date.now()}_${image.name}` : null
      };
      const created = await createNews(clubId, payload);
      if (onAdd) onAdd(created);
      setTitle("");
      setContent("");
      setImage(null);
      setImagePreview("");
    } catch (err) {
      console.error("createNews error:", err.response?.data || err.message);
      setError(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="modal-form" onSubmit={handleSubmit}>
      <div className="modal-row">
        <label className="modal-label">Заголовок</label>
        <input
          className="modal-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Заголовок новости"
        />
      </div>

      <div className="modal-row">
        <label className="modal-label">Текст</label>
        <textarea
          className="modal-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Текст новости"
          rows={6}
        />
      </div>

      <div className="modal-row">
        <label className="modal-label">Изображение</label>
        <input
          type="file"
          className="modal-input"
          accept="image/*"
          onChange={handleImageChange}
        />
        {imagePreview && (
          <div className="image-preview">
            <img src={imagePreview} alt="Предпросмотр" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
          </div>
        )}
      </div>

      {error && <div className="modal-error">{typeof error === "string" ? error : JSON.stringify(error)}</div>}

      <div className="modal-actions">
        <button type="submit" className="modal-button primary" disabled={loading}>
          {loading ? "Отправка..." : "Добавить новость"}
        </button>
      </div>
    </form>
  );
}
