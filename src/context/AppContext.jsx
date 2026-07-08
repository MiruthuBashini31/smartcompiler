import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, studentAPI, notificationsAPI } from '../utils/api';

const AppContext = createContext();

const translations = {
  en: {
    dashboard: 'Dashboard', learning: 'Adaptive Learning', emotion: 'Emotion Detection',
    voice: 'Voice Analysis', chat: 'AI Chat', mental: 'Mental Health', teacher: 'Teacher View',
    reports: 'Reports', gamification: 'Achievements', privacy: 'Privacy', integrations: 'Integrations',
    notifications: 'Notifications', welcome: 'Welcome back', focusLevel: 'Focus Level',
    stressLevel: 'Stress Level', progress: 'Progress', logout: 'Logout',
  },
  ta: {
    dashboard: 'டாஷ்போர்டு', learning: 'தகவமைப்பு கற்றல்', emotion: 'உணர்வு கண்டறிதல்',
    voice: 'குரல் பகுப்பாய்வு', chat: 'AI அரட்டை', mental: 'மன நலம்', teacher: 'ஆசிரியர் பார்வை',
    reports: 'அறிக்கைகள்', gamification: 'சாதனைகள்', privacy: 'தனியுரிமை', integrations: 'ஒருங்கிணைப்புகள்',
    notifications: 'அறிவிப்புகள்', welcome: 'மீண்டும் வரவேற்கிறோம்', focusLevel: 'கவனம்',
    stressLevel: 'மன அழுத்தம்', progress: 'முன்னேற்றம்', logout: 'வெளியேறு',
  },
  hi: {
    dashboard: 'डैशबोर्ड', learning: 'अनुकूली शिक्षा', emotion: 'भावना पहचान',
    voice: 'आवाज विश्लेषण', chat: 'AI चैट', mental: 'मानसिक स्वास्थ्य', teacher: 'शिक्षक दृश्य',
    reports: 'रिपोर्ट', gamification: 'उपलब्धियां', privacy: 'गोपनीयता', integrations: 'एकीकरण',
    notifications: 'सूचनाएं', welcome: 'वापस स्वागत है', focusLevel: 'फोकस स्तर',
    stressLevel: 'तनाव स्तर', progress: 'प्रगति', logout: 'लॉग आउट',
  },
};

// Check if backend is available
const BACKEND_AVAILABLE = import.meta.env.VITE_API_URL !== undefined || window.location.hostname === 'localhost';

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('ms_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ms_dark') !== 'false');
  const [language, setLanguage] = useState(() => localStorage.getItem('ms_lang') || 'en');
  const [offlineMode, setOfflineMode] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [currentEmotion, setCurrentEmotion] = useState({ emoji: '😊', label: 'Happy', color: '#22c55e', bg: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/40' });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  // Persist preferences
  useEffect(() => { if (user) localStorage.setItem('ms_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('ms_dark', darkMode); }, [darkMode]);
  useEffect(() => { localStorage.setItem('ms_lang', language); }, [language]);

  // Check backend health on mount
  useEffect(() => {
    fetch((import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '') + '/health')
      .then(r => r.ok && setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  // Load dashboard data when logged in
  useEffect(() => {
    if (user && backendOnline && authAPI.isLoggedIn()) {
      studentAPI.getDashboard()
        .then(data => {
          setDashboardData(data);
          // Sync user data from backend
          if (data.user) {
            setUser(prev => ({ ...prev, ...data.user, xp: data.xp, streak: data.streak, level: data.level, badges: data.badges?.map(b => b.emoji) || prev?.badges }));
          }
        })
        .catch(() => {}); // silent fail — use local data
    }
  }, [user?.id, backendOnline]);

  const t = (key) => translations[language]?.[key] || translations.en[key] || key;

  const addNotification = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  const login = useCallback(async (formData) => {
    // Try real backend first
    if (backendOnline) {
      try {
        const res = await authAPI.login({ email: formData.email, password: formData.password });
        const me = await authAPI.me();
        const userData = {
          id: me.id, name: me.name, email: me.email, role: me.role,
          avatar: me.avatar || '👨💻', streak: 0, badges: ['🔥', '⭐'], xp: 0,
        };
        setUser(userData);
        localStorage.setItem('ms_user', JSON.stringify(userData));
        addNotification('Welcome back! 🎉', 'success');
        return;
      } catch (err) {
        // If it's a credentials error, re-throw
        if (err.message?.includes('credentials') || err.message?.includes('Invalid')) {
          throw err;
        }
        // Otherwise fall through to demo mode
      }
    }
    // Demo / offline mode fallback
    const demoUser = { id: 'demo', name: formData.name || 'Alex Johnson', email: formData.email, role: 'student', avatar: '👨💻', streak: 7, badges: ['🔥', '⭐', '🏆'], xp: 2450 };
    setUser(demoUser);
    localStorage.setItem('ms_user', JSON.stringify(demoUser));
    addNotification('Welcome back! 🎉 (Demo mode)', 'success');
  }, [backendOnline, addNotification]);

  const register = useCallback(async (formData) => {
    if (backendOnline) {
      await authAPI.register(formData); // throws on error
      return;
    }
    // Demo mode — just set user directly
    const demoUser = { id: 'demo', name: formData.name, email: formData.email, role: formData.role || 'student', avatar: '👨💻', streak: 0, badges: [], xp: 0 };
    setUser(demoUser);
    localStorage.setItem('ms_user', JSON.stringify(demoUser));
  }, [backendOnline]);

  const logout = useCallback(async () => {
    if (backendOnline && authAPI.isLoggedIn()) {
      try { await authAPI.logout(); } catch {}
    }
    setUser(null);
    setDashboardData(null);
    localStorage.removeItem('ms_user');
    localStorage.removeItem('ms_access_token');
    localStorage.removeItem('ms_refresh_token');
  }, [backendOnline]);

  return (
    <AppContext.Provider value={{
      user, login, register, logout,
      darkMode, setDarkMode,
      language, setLanguage,
      offlineMode, setOfflineMode,
      cameraOn, setCameraOn,
      micOn, setMicOn,
      anonymousMode, setAnonymousMode,
      notifications, addNotification,
      currentEmotion, setCurrentEmotion,
      sidebarOpen, setSidebarOpen,
      backendOnline, dashboardData,
      t,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
