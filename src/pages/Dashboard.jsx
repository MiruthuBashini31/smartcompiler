import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { weeklyData, getRandomEmotion } from '../utils/mockData';
import { studentAPI, analyticsAPI } from '../utils/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { RiBrainLine, RiHeartPulseLine, RiTrophyLine, RiTimeLine, RiArrowUpLine, RiArrowDownLine, RiFlashlightLine, RiWifiLine, RiWifiOffLine } from 'react-icons/ri';

const StatCard = ({ icon: Icon, label, value, change, color, delay }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="card group hover:-translate-y-1 transition-transform">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${color}`}>
        <Icon className="text-white text-xl" />
      </div>
      <span className={`flex items-center gap-1 text-xs font-semibold ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {change >= 0 ? <RiArrowUpLine /> : <RiArrowDownLine />} {Math.abs(change)}%
      </span>
    </div>
    <p className="text-gray-400 text-sm">{label}</p>
    <p className="text-3xl font-bold text-white mt-1">{value}</p>
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 border border-white/10 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map(p => <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}%</p>)}
    </div>
  );
};

export default function Dashboard() {
  const { user, currentEmotion, setCurrentEmotion, addNotification, t, backendOnline, dashboardData } = useApp();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const [chartData, setChartData] = useState(weeklyData);
  const [stats, setStats] = useState({ focus: 84, stress: 32, progress: 67, studyHours: 4.2 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const tick = setInterval(() => setTime(new Date()), 1000);
    const emoTick = setInterval(() => {
      const e = getRandomEmotion();
      setCurrentEmotion(e);
      if (e.label === 'Stressed') addNotification('⚠️ Stress detected! Take a break.', 'warning');
    }, 30000);
    return () => { clearInterval(tick); clearInterval(emoTick); };
  }, []);

  // Load analytics from backend
  useEffect(() => {
    if (backendOnline && user?.id !== 'demo') {
      setLoading(true);
      analyticsAPI.get('weekly')
        .then(data => {
          if (data.data_points?.length) {
            setChartData(data.data_points.map(d => ({
              day: d.date?.slice(5) || d.day,
              focus: d.avg_focus || 0,
              stress: d.avg_stress || 0,
              progress: d.study_minutes ? Math.min(d.study_minutes / 5, 100) : 0,
            })));
          }
          if (data.summary) {
            setStats({
              focus: data.summary.avg_focus || 84,
              stress: data.summary.avg_stress || 32,
              progress: Math.round((dashboardData?.xp || 0) / 75) || 67,
              studyHours: ((data.summary.total_study_minutes || 252) / 60).toFixed(1),
            });
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [backendOnline, user?.id]);

  const quickActions = [
    { label: 'Detect Emotion', icon: '🎥', path: '/emotion', color: 'from-purple-500 to-blue-500' },
    { label: 'AI Chat', icon: '💬', path: '/chat', color: 'from-blue-500 to-teal-500' },
    { label: 'Mental Health', icon: '🧘', path: '/mental', color: 'from-teal-500 to-green-500' },
    { label: 'My Progress', icon: '📊', path: '/reports', color: 'from-pink-500 to-rose-500' },
  ];

  const xp = dashboardData?.xp ?? user?.xp ?? 2450;
  const streak = dashboardData?.streak ?? user?.streak ?? 7;
  const badges = dashboardData?.badges?.length ? dashboardData.badges : (user?.badges || ['🔥', '⭐', '🏆']);

  return (
    <Layout title={t('dashboard')}>
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Backend status banner */}
        {!backendOnline && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm">
            <RiWifiOffLine /> Running in demo mode — start the backend for live AI features
          </motion.div>
        )}

        {/* Welcome card */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="card bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-teal-600/20 border-purple-500/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-gray-400 text-sm">{time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mt-1">
                {t('welcome')}, <span className="neon-text">{user?.name?.split(' ')[0]}!</span> 👋
              </h2>
              <p className="text-gray-400 mt-1">
                You're on a <span className="text-orange-400 font-bold">🔥 {streak}-day</span> streak · <span className="text-purple-400">⚡ {xp.toLocaleString()} XP</span>
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-white">{time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-gray-400 text-xs">Current Time</p>
              </div>
              <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className={`px-4 py-3 rounded-xl border ${currentEmotion.border} bg-gradient-to-br ${currentEmotion.bg} text-center`}>
                <div className="text-3xl">{currentEmotion.emoji}</div>
                <p className="text-xs mt-1 font-semibold" style={{ color: currentEmotion.color }}>{currentEmotion.label}</p>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={RiBrainLine} label={t('focusLevel')} value={`${stats.focus}%`} change={12} color="from-purple-500 to-blue-500" delay={0.1} />
          <StatCard icon={RiHeartPulseLine} label={t('stressLevel')} value={`${stats.stress}%`} change={-8} color="from-rose-500 to-pink-500" delay={0.2} />
          <StatCard icon={RiTrophyLine} label={t('progress')} value={`${stats.progress}%`} change={5} color="from-teal-500 to-cyan-500" delay={0.3} />
          <StatCard icon={RiTimeLine} label="Study Time" value={`${stats.studyHours}h`} change={18} color="from-orange-500 to-yellow-500" delay={0.4} />
        </div>

        {/* Chart + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card lg:col-span-2">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <RiFlashlightLine className="text-yellow-400" /> Weekly Overview
              {backendOnline && <span className="badge bg-green-500/20 text-green-400 border border-green-500/30 text-xs ml-auto"><RiWifiLine className="inline mr-1" />Live</span>}
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="focus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="stress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="focus" name="Focus" stroke="#a855f7" fill="url(#focus)" strokeWidth={2} />
                <Area type="monotone" dataKey="stress" name="Stress" stroke="#ef4444" fill="url(#stress)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="space-y-3">
            <h3 className="text-white font-semibold">Quick Actions</h3>
            {quickActions.map((a) => (
              <motion.button key={a.path} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => navigate(a.path)}
                className="w-full flex items-center gap-3 p-3 rounded-xl glass border border-white/10 hover:border-purple-500/30 transition-all">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center text-lg`}>{a.icon}</div>
                <span className="text-white font-medium text-sm">{a.label}</span>
              </motion.button>
            ))}
          </motion.div>
        </div>

        {/* Badges */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card">
          <h3 className="text-white font-semibold mb-4">🏆 Recent Badges</h3>
          <div className="flex flex-wrap gap-3">
            {badges.slice(0, 3).map((b, i) => (
              <motion.div key={i} whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-14 h-14 rounded-2xl glass border border-yellow-500/30 flex items-center justify-center text-2xl cursor-pointer">
                {b}
              </motion.div>
            ))}
            {[...Array(3)].map((_, i) => (
              <div key={i} className="w-14 h-14 rounded-2xl glass border border-white/10 flex items-center justify-center text-2xl text-gray-600">🔒</div>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
