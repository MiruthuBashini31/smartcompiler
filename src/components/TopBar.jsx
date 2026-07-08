import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import {
  RiSunLine, RiMoonLine, RiGlobalLine, RiBellLine,
  RiWifiOffLine, RiMenuLine,
} from 'react-icons/ri';

const langs = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ta', label: 'Tamil', flag: '🇮🇳' },
  { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
];

export default function TopBar({ title }) {
  const { darkMode, setDarkMode, language, setLanguage, notifications, offlineMode, setSidebarOpen, sidebarOpen } = useApp();
  const [showLang, setShowLang] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  return (
    <header className="sticky top-0 z-10 glass-dark border-b border-white/10 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex glass p-2 rounded-xl text-purple-400 hover:text-purple-300"
        >
          <RiMenuLine size={18} />
        </button>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {offlineMode && (
          <span className="badge bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            <RiWifiOffLine className="mr-1" /> Offline
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="relative glass p-2 rounded-xl text-gray-400 hover:text-white transition-colors"
          >
            <RiBellLine size={18} />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                {notifications.length}
              </span>
            )}
          </button>
        </div>

        {/* Language */}
        <div className="relative">
          <button
            onClick={() => setShowLang(!showLang)}
            className="glass p-2 rounded-xl text-gray-400 hover:text-white transition-colors flex items-center gap-1 text-sm"
          >
            <RiGlobalLine size={18} />
            <span className="hidden sm:block uppercase">{language}</span>
          </button>
          <AnimatePresence>
            {showLang && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-40 glass-dark rounded-xl border border-white/10 overflow-hidden shadow-xl z-50"
              >
                {langs.map(l => (
                  <button
                    key={l.code}
                    onClick={() => { setLanguage(l.code); setShowLang(false); }}
                    className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-purple-500/20 transition-colors ${language === l.code ? 'text-purple-400' : 'text-gray-300'}`}
                  >
                    <span>{l.flag}</span> {l.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dark mode */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="glass p-2 rounded-xl text-gray-400 hover:text-white transition-colors"
        >
          {darkMode ? <RiSunLine size={18} /> : <RiMoonLine size={18} />}
        </button>
      </div>
    </header>
  );
}
