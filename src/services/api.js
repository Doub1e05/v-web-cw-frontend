import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 10000,
});

// Простое in-memory кеширование для списка клубов
let clubsCache = null;
let clubsCacheTime = 0;
const CACHE_TTL = 1000 * 60; // 1 мин

export async function getClubs(force = false) {
  const now = Date.now();
  if (!force && clubsCache && now - clubsCacheTime < CACHE_TTL) {
    return { data: clubsCache };
  }
  const res = await api.get("/clubs");
  clubsCache = res.data;
  clubsCacheTime = Date.now();
  return res;
}

export async function getClub(id) {
  return api.get(`/clubs/${id}`);
}

// Добавлен метод для получения участника
export async function getMember(id) {
  return api.get(`/members/${id}`);
}

export async function createNews(clubId, data) {
  const payload = {
    title: data.title,
    text: data.text ?? data.content ?? "",
    date: data.date ?? new Date().toISOString(),
    image: data.image ?? null,
  };
  const res = await api.post(`/clubs/${clubId}/news`, payload);
  return res.data;
}

export async function updateClub(clubId, data) {
  const res = await api.put(`/clubs/${clubId}`, data);
  return res.data;
}

export async function createMember(clubId, data) {
  const res = await api.post(`/clubs/${clubId}/members`, data);
  return res.data;
}

export async function deleteMember(memberId) {
  const res = await api.delete(`/members/${memberId}`);
  return res.data;
}

export async function deleteNews(newsId) {
  const res = await api.delete(`/news/${newsId}`);
  return res.data;
}

export default api;
