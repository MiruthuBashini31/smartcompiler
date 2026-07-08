// Central API client — connects React frontend to FastAPI backend
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

// ─── Token helpers ────────────────────────────────────────────────────────────
const getToken = () => localStorage.getItem('ms_access_token');
const getRefresh = () => localStorage.getItem('ms_refresh_token');
const setTokens = (access, refresh) => {
  localStorage.setItem('ms_access_token', access);
  if (refresh) localStorage.setItem('ms_refresh_token', refresh);
};
const clearTokens = () => {
  localStorage.removeItem('ms_access_token');
  localStorage.removeItem('ms_refresh_token');
};

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  // Token expired → try refresh
  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${getToken()}`;
      const retry = await fetch(`${BASE_URL}${path}`, { ...options, headers });
      if (!retry.ok) throw new Error((await retry.json()).detail || 'Request failed');
      return retry.json();
    }
    clearTokens();
    window.location.href = '/';
    throw new Error('Session expired');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Network error' }));
    throw new Error(err.detail || 'Request failed');
  }

  // Handle empty responses (204 No Content etc.)
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

async function tryRefresh() {
  const refresh = getRefresh();
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.access_token, data.refresh_token);
    return true;
  } catch {
    return false;
  }
}

// File upload helper (no Content-Type header — let browser set multipart boundary)
async function apiUpload(path, formData) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(err.detail || 'Upload failed');
  }
  return res.json();
}

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: async (data) => {
    const res = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) });
    setTokens(res.access_token, res.refresh_token);
    return res;
  },
  logout: async () => {
    try { await apiFetch('/auth/logout', { method: 'POST' }); } catch {}
    clearTokens();
  },
  me: () => apiFetch('/auth/me'),
  forgotPassword: (email) => apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, new_password) => apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, new_password }) }),
  changePassword: (data) => apiFetch('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
  isLoggedIn: () => !!getToken(),
};

// ─── Student ──────────────────────────────────────────────────────────────────
export const studentAPI = {
  getProfile: () => apiFetch('/student/profile'),
  updateProfile: (data) => apiFetch('/student/profile', { method: 'PUT', body: JSON.stringify(data) }),
  getDashboard: () => apiFetch('/student/dashboard'),
  getProgress: (period = 'weekly') => apiFetch(`/student/progress?period=${period}`),
  getStreak: () => apiFetch('/student/streak'),
  getBadges: () => apiFetch('/student/badges'),
  getLeaderboard: () => apiFetch('/student/leaderboard'),
};

// ─── Teacher ──────────────────────────────────────────────────────────────────
export const teacherAPI = {
  getDashboard: () => apiFetch('/teacher/dashboard'),
  getClass: (page = 1) => apiFetch(`/teacher/class?page=${page}`),
  getEmotions: (period = 'today') => apiFetch(`/teacher/emotions?period=${period}`),
  getAlerts: () => apiFetch('/teacher/alerts'),
  getReports: () => apiFetch('/teacher/reports'),
};

// ─── Emotion ──────────────────────────────────────────────────────────────────
export const emotionAPI = {
  detectFromImage: (imageBlob, sessionId) => {
    const fd = new FormData();
    fd.append('file', imageBlob, 'frame.jpg');
    const qs = sessionId ? `?session_id=${sessionId}` : '';
    return apiUpload(`/emotion/image${qs}`, fd);
  },
  getHistory: (limit = 20) => apiFetch(`/emotion/history?limit=${limit}`),
};

// ─── Voice ────────────────────────────────────────────────────────────────────
export const voiceAPI = {
  detectFromAudio: (audioBlob, filename = 'audio.wav') => {
    const fd = new FormData();
    fd.append('file', audioBlob, filename);
    return apiUpload('/emotion/audio', fd);
  },
};

// ─── AI Chat ──────────────────────────────────────────────────────────────────
export const chatAPI = {
  send: (message, session_id, emotion_context, language = 'en') =>
    apiFetch('/chat', { method: 'POST', body: JSON.stringify({ message, session_id, emotion_context, language }) }),
  getSessions: () => apiFetch('/chat/sessions'),
  getHistory: (session_id) => apiFetch(`/chat/history/${session_id}`),
};

// ─── Learning ─────────────────────────────────────────────────────────────────
export const learningAPI = {
  getRecommendations: (limit = 5) => apiFetch(`/learning/recommendations?limit=${limit}`),
  generateQuiz: (data) => apiFetch('/learning/quiz/generate', { method: 'POST', body: JSON.stringify(data) }),
  submitQuiz: (data) => apiFetch('/learning/quiz/submit', { method: 'POST', body: JSON.stringify(data) }),
  generateNotes: (data) => apiFetch('/learning/notes/generate', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── Analytics ────────────────────────────────────────────────────────────────
export const analyticsAPI = {
  get: (period = 'weekly') => apiFetch(`/analytics?period=${period}`),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: (page = 1, unread_only = false) => apiFetch(`/notifications?page=${page}&unread_only=${unread_only}`),
  markRead: (ids) => apiFetch('/notifications/mark-read', { method: 'POST', body: JSON.stringify(ids || []) }),
};

// ─── Reports ──────────────────────────────────────────────────────────────────
export const reportsAPI = {
  download: async (period = 'weekly', format = 'pdf') => {
    const token = getToken();
    const res = await fetch(`${BASE_URL}/reports/download?period=${period}&format=${format}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Download failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindsync_report_${period}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// ─── Documents / RAG ─────────────────────────────────────────────────────────
export const documentsAPI = {
  upload: (pdfFile) => {
    const fd = new FormData();
    fd.append('file', pdfFile, pdfFile.name);
    return apiUpload('/documents/upload', fd);
  },
  query: (query, document_ids, language = 'en') =>
    apiFetch('/documents/query', { method: 'POST', body: JSON.stringify({ query, document_ids, language }) }),
  list: () => apiFetch('/documents'),
};

// ─── Settings ─────────────────────────────────────────────────────────────────
export const settingsAPI = {
  get: () => apiFetch('/settings'),
  update: (data) => apiFetch('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};

// ─── WebSocket helpers ────────────────────────────────────────────────────────
export const createWebSocket = (path) => {
  const token = getToken();
  return new WebSocket(`${WS_URL}${path}?token=${token}`);
};

export const wsEndpoints = {
  emotion: () => createWebSocket('/ws/emotion'),
  audio: () => createWebSocket('/ws/audio'),
  chat: () => createWebSocket('/ws/chat'),
  notifications: () => createWebSocket('/ws/notifications'),
  teacherDashboard: () => createWebSocket('/ws/teacher/dashboard'),
};
