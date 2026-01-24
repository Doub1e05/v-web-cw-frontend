import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8002",
  timeout: 10000,
});

// Добавляем интерцептор для JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Axios v1 may use AxiosHeaders which prefers .set()
    if (config.headers && typeof config.headers.set === 'function') {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Простое in-memory кеширование для списка клубов
let clubsCache = null;
let clubsCacheTime = 0;
const CACHE_TTL = 1000 * 60; // 1 мин

export function invalidateClubsCache() {
  clubsCache = null;
  clubsCacheTime = 0;
}

// --- Auth API ---
export async function login(email, password) {
  const formData = new FormData();
  formData.append('username', email); // FastAPI OAuth2 expects 'username'
  formData.append('password', password);
  const res = await api.post("/auth/token", formData);
  return res.data;
}

export async function register(data) {
  const res = await api.post("/auth/register", data);
  return res.data;
}

export async function getMe() {
  const res = await api.get("/users/me");
  return res.data;
}

export async function updateMe(payload) {
  const res = await api.patch("/users/me", payload);
  return res.data;
}

export async function uploadMyAvatar(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function getUsers({ q = '', skip = 0, limit = 100 } = {}) {
  const res = await api.get("/users", { params: { q: q || undefined, skip, limit } });
  return res.data;
}

export async function getUserById(userId) {
  const res = await api.get(`/users/${userId}`);
  return res.data;
}

export async function updateUserAdmin(userId, payload) {
  const res = await api.patch(`/users/${userId}`, payload);
  return res.data;
}

export async function deleteUserAdmin(userId) {
  const res = await api.delete(`/users/${userId}`);
  return res.data;
}

export async function resetUserPasswordAdmin(userId, password) {
  const res = await api.post(`/users/${userId}/reset_password`, { password });
  return res.data;
}

export async function assignUserToClub(userId, { clubId, role = 'participant' }) {
  const res = await api.post(`/users/${userId}/assign_club`, null, {
    params: { club_id: clubId, role },
  });
  return res.data;
}

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post("/upload/image", formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data; // { url: "..." }
}

export async function joinClub(clubId) {
  const res = await api.post(`/clubs/${clubId}/join`);
  return res.data;
}

// --- Existing API ---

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

export async function createClubAdmin(payload) {
  const res = await api.post('/clubs', payload);
  invalidateClubsCache();
  return res.data;
}

// Добавлен метод для получения участника
export async function getMember(id) {
  return api.get(`/members/${id}`);
}

export async function getMyMember() {
  return api.get('/members/me');
}

export async function updateMyMember(data) {
  const res = await api.patch('/members/me', data);
  return res.data;
}

export async function createNews(clubId, data) {
  const payload = {
    title: data.title ?? "",
    text: data.text ?? data.content ?? "",
    date: data.date ?? new Date().toISOString(),
    image: data.image ?? null,
  };
  const res = await api.post(`/clubs/${clubId}/news`, payload);
  return res.data;
}

export async function updateClub(clubId, data) {
  const res = await api.patch(`/clubs/${clubId}`, data);
  return res.data;
}

export async function deleteClubAdmin(clubId) {
  const res = await api.delete(`/clubs/${clubId}`);
  invalidateClubsCache();
  return res.data;
}

export async function updateMember(memberId, data) {
  const res = await api.patch(`/members/${memberId}`, data);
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
