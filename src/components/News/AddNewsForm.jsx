import React, { useState } from "react";
import { createNews } from "../../services/api";
import './AddNewsForm.css';

export default function AddNewsForm({ clubId, onAdd }) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!content.trim()) {
      setError("Заполните текст новости");
      return;
    }
    try {
      setLoading(true);
      const payload = {
        text: content,
        date: new Date().toISOString(),
        // сохраняем прямо dataURL (base64), чтобы картинка реально отображалась без отдельного upload-сервера
        image: imageDataUrl || null
      };
      const created = await createNews(clubId, payload);
      if (onAdd) onAdd(created);
      setContent("");
      setImage(null);
      setImagePreview("");
      setImageDataUrl("");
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
