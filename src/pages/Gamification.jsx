import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { badges } from '../utils/mockData';
import { RiTrophyLine, RiFlashlightLine, RiFlagLine } from 'react-icons/ri';

export default function Gamification() {
  const { user, t, addNotification } = useApp();
  const [showAchievement, setShowAchievement] = useState(null);
  const totalXp = user?.xp || 2450;
  const level = Math.floor(totalXp / 500) + 1;
  const levelProgress = (totalXp % 500) / 500 * 100;

  const claimBadge = (badge) => {
    if (!badge.earned) {
      addNotification('Complete the requirement to unlock this badge!', 'info');
      return;
    }
    setShowAchievement(badge);
    setTimeout(() => setShowAchievement(null), 3000);
  };

  const challenges = [
    { icon: '📚', title: 'Study Streak', desc: 'Study 7 days in a row', progress: 7, total: 7, done: true },
    { icon: '🎯', title: 'Perfect Score', desc: 'Score 100% on any quiz', progress: 1, total: 1, done: true },
    { icon: '⏰', title: 'Early Bird', desc: 'Study before 8 AM (3 days)', progress: 1, total: 3, done: false },
    { icon: '🤝', title: 'Collaborator', desc: 'Join 5 study groups', progress: 2, total: 5, done: false },
    { icon: '🧠', title: 'Knowledge Bank', desc: 'Complete 10 courses', progress: 6, total: 10, done: false },
  ];

  return (
    <Layout title={t('gamification')}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Achievement popup */}
        <AnimatePresence>
          {showAchievement && (
            <motion.div
              initial={{ opacity: 0, y: -50, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -50, scale: 0.8 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 text-center"
            >
              <div className="glass rounded-2xl px-8 py-6 border border-yellow-500/40 shadow-[0_0_40px_rgba(234,179,8,0.3)]">
                <div className="text-5xl mb-2">{showAchievement.emoji}</div>
                <p className="text-yellow-400 font-bold text-lg">{showAchievement.name}</p>
                <p className="text-gray-400 text-sm">Achievement Unlocked! 🎉</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Level card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-r from-yellow-600/10 via-orange-600/10 to-red-600/10 border-yellow-500/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(234,179,8,0.4)]">
                {level >= 5 ? '🏆' : level >= 3 ? '⭐' : '🎯'}
              </div>
              <div>
                <p className="text-gray-400 text-sm">Current Level</p>
                <p className="text-4xl font-bold text-white">Level {level}</p>
              </div>
            </div>
            <div className="flex gap-6 text-center">
              <div><p className="text-2xl font-bold text-yellow-400">{totalXp.toLocaleString()}</p><p className="text-gray-400 text-xs">Total XP</p></div>
              <div><p className="text-2xl font-bold text-orange-400">🔥 {user?.streak}</p><p className="text-gray-400 text-xs">Day Streak</p></div>
              <div><p className="text-2xl font-bold text-purple-400">{badges.filter(b => b.earned).length}</p><p className="text-gray-400 text-xs">Badges</p></div>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Level {level} → Level {level + 1}</span>
              <span>{Math.round(levelProgress)}% to next level</span>
            </div>
            <div className="h-3 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }} animate={{ width: `${levelProgress}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 relative"
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Badges */}
        <div>
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><RiTrophyLine className="text-yellow-400" /> Badges Collection</h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {badges.map((badge, i) => (
              <motion.div
                key={badge.id} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.1, rotate: badge.earned ? 5 : 0 }}
                onClick={() => claimBadge(badge)}
                className={`card text-center cursor-pointer ${badge.earned ? 'border-yellow-500/30 bg-yellow-500/5' : 'opacity-50'}`}
              >
                <div className={`text-4xl mb-2 ${!badge.earned ? 'grayscale' : ''}`}>{badge.earned ? badge.emoji : '🔒'}</div>
                <p className="text-white text-xs font-semibold leading-tight">{badge.name}</p>
                <p className="text-gray-500 text-xs mt-1">{badge.desc}</p>
                {badge.earned && <span className="badge bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs mt-2">Earned</span>}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Daily Challenges */}
        <div>
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><RiFlashlightLine className="text-purple-400" /> Daily Challenges</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {challenges.map((c, i) => (
              <motion.div key={c.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className={`card ${c.done ? 'border-green-500/30 bg-green-500/5' : ''}`}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{c.icon}</span>
                  <div className="flex-1">
                    <p className="text-white font-semibold text-sm">{c.title}</p>
                    <p className="text-gray-400 text-xs">{c.desc}</p>
                  </div>
                  {c.done && <span className="text-green-400 text-xl">✅</span>}
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${(c.progress / c.total) * 100}%` }}
                    transition={{ delay: i * 0.1 + 0.3, duration: 0.8 }}
                    className={`h-full rounded-full ${c.done ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-purple-500 to-blue-500'}`}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">{c.progress}/{c.total} completed</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
