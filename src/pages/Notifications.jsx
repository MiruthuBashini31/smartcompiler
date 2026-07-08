import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { RiBellLine, RiAlertLine, RiTrophyLine, RiHeartPulseLine, RiTimeLine, RiDeleteBin2Line } from 'react-icons/ri';

const notifTypes = [
  { type: 'warning', icon: <RiAlertLine />, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
  { type: 'success', icon: <RiTrophyLine />, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
  { type: 'info', icon: <RiHeartPulseLine />, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
  { type: 'reminder', icon: <RiTimeLine />, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
];

const sampleNotifications = [
  { id: 1, type: 'warning', title: 'Stress Detected', body: 'High stress levels detected. Consider taking a 5-minute break.', time: '2 min ago', read: false },
  { id: 2, type: 'success', title: 'Achievement Unlocked!', body: 'You earned the "7-Day Streak" badge! 🔥', time: '1 hour ago', read: false },
  { id: 3, type: 'info', title: 'Break Reminder', body: 'You have been studying for 50 minutes. Time for a short break!', time: '2 hours ago', read: true },
  { id: 4, type: 'reminder', title: 'Quiz Due Tomorrow', body: 'Your Machine Learning quiz is due tomorrow at 11:59 PM.', time: '3 hours ago', read: true },
  { id: 5, type: 'success', title: 'Course Completed!', body: 'You completed Python Basics with 90% score! Well done!', time: 'Yesterday', read: true },
  { id: 6, type: 'warning', title: 'Low Engagement', body: 'Your focus level has dropped. Try the breathing exercise.', time: 'Yesterday', read: true },
];

export default function Notifications() {
  const { t, addNotification } = useApp();
  const [notifs, setNotifs] = useState(sampleNotifications);
  const [filter, setFilter] = useState('all');

  const markAllRead = () => setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  const deleteNotif = (id) => setNotifs(prev => prev.filter(n => n.id !== id));
  const markRead = (id) => setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const filtered = filter === 'all' ? notifs : filter === 'unread' ? notifs.filter(n => !n.read) : notifs.filter(n => n.type === filter);
  const unreadCount = notifs.filter(n => !n.read).length;

  const getTypeInfo = (type) => notifTypes.find(t => t.type === type) || notifTypes[2];

  const testNotifications = [
    { msg: '⚠️ High stress detected! Take a break.', type: 'warning' },
    { msg: '🏆 Achievement unlocked: Study Champion!', type: 'success' },
    { msg: '⏰ Break time! You have studied for 50 minutes.', type: 'info' },
  ];

  return (
    <Layout title={t('notifications')}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <RiBellLine className="text-purple-400 text-xl" />
            <h3 className="text-white font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <span className="badge bg-red-500/20 text-red-400 border border-red-500/30">{unreadCount} new</span>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={markAllRead} className="btn-secondary text-xs py-2 px-4">Mark all read</button>
            <button onClick={() => setNotifs([])} className="px-4 py-2 rounded-xl text-xs text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors">
              Clear all
            </button>
          </div>
        </div>

        {/* Test notifications */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">🧪 Test Notifications</h3>
          <div className="flex flex-wrap gap-2">
            {testNotifications.map((n, i) => (
              <button key={i} onClick={() => addNotification(n.msg, n.type)}
                className="text-xs px-3 py-2 rounded-xl glass border border-white/10 text-gray-300 hover:border-purple-500/40 hover:text-white transition-all">
                {n.msg.split('!')[0]}...
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {['all', 'unread', 'warning', 'success', 'info', 'reminder'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${filter === f ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : 'glass border border-white/10 text-gray-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>

        {/* Notifications list */}
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-12">
                <div className="text-5xl mb-3">🔔</div>
                <p className="text-gray-400">No notifications here!</p>
              </motion.div>
            ) : filtered.map(n => {
              const typeInfo = getTypeInfo(n.type);
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  onClick={() => markRead(n.id)}
                  className={`card flex items-start gap-4 cursor-pointer border ${typeInfo.bg} ${!n.read ? 'opacity-100' : 'opacity-70'}`}
                >
                  <div className={`text-xl mt-0.5 flex-shrink-0 ${typeInfo.color}`}>{typeInfo.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-semibold text-sm">{n.title}</p>
                      {!n.read && <span className="w-2 h-2 bg-purple-400 rounded-full flex-shrink-0" />}
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed">{n.body}</p>
                    <p className="text-gray-500 text-xs mt-1">{n.time}</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); deleteNotif(n.id); }}
                    className="text-gray-500 hover:text-red-400 transition-colors flex-shrink-0 p-1"
                  >
                    <RiDeleteBin2Line size={16} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
