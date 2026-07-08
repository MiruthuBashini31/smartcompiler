import { useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { weeklyData, monthlyData } from '../utils/mockData';
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { RiDownloadLine } from 'react-icons/ri';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 border border-white/10 text-xs">
      <p className="text-gray-400 mb-2 font-semibold">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}%</p>
      ))}
    </div>
  );
};

const radarData = [
  { subject: 'Focus', A: 84 },
  { subject: 'Memory', A: 72 },
  { subject: 'Speed', A: 65 },
  { subject: 'Accuracy', A: 88 },
  { subject: 'Consistency', A: 76 },
  { subject: 'Creativity', A: 90 },
];

export default function Reports() {
  const { t } = useApp();
  const [period, setPeriod] = useState('weekly');
  const data = period === 'weekly' ? weeklyData : monthlyData.slice(0, 12);

  return (
    <Layout title={t('reports')}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Controls */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-2">
            {['weekly', 'monthly'].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${period === p ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : 'glass border border-white/10 text-gray-400 hover:text-white'}`}>
                {p}
              </button>
            ))}
          </div>
          <button className="btn-secondary flex items-center gap-2 text-sm py-2">
            <RiDownloadLine /> Export PDF
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Avg Focus', value: '78%', delta: '+5%', color: '#a855f7' },
            { label: 'Avg Stress', value: '41%', delta: '-12%', color: '#ef4444' },
            { label: 'Avg Progress', value: '73%', delta: '+8%', color: '#22c55e' },
            { label: 'Study Hours', value: '29h', delta: '+3h', color: '#14b8a6' },
          ].map((c, i) => (
            <motion.div key={c.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card">
              <p className="text-gray-400 text-xs mb-1">{c.label}</p>
              <p className="text-2xl font-bold text-white">{c.value}</p>
              <p className="text-xs font-semibold mt-1" style={{ color: c.delta.startsWith('+') ? '#22c55e' : '#ef4444' }}>{c.delta} this {period === 'weekly' ? 'week' : 'month'}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card">
            <h3 className="text-white font-semibold mb-4">📈 Focus & Stress Trends</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="day" stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
                <Line type="monotone" dataKey="focus" name="Focus" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 3 }} />
                <Line type="monotone" dataKey="stress" name="Stress" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
            <h3 className="text-white font-semibold mb-4">📊 Progress Bars</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="day" stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
                <Bar dataKey="progress" name="Progress" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="focus" name="Focus" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card">
            <h3 className="text-white font-semibold mb-4">🕸️ Skill Radar</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff15" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Radar name="Skills" dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
            <h3 className="text-white font-semibold mb-4">🎯 Goals Tracker</h3>
            <div className="space-y-4">
              {[
                { goal: 'Complete ML Course', progress: 65, color: 'from-purple-500 to-blue-500' },
                { goal: 'Daily Study 2h', progress: 85, color: 'from-teal-500 to-cyan-500' },
                { goal: 'Zero Stress Days', progress: 40, color: 'from-green-500 to-emerald-500' },
                { goal: 'Quiz Mastery', progress: 72, color: 'from-pink-500 to-rose-500' },
              ].map((g, i) => (
                <div key={g.goal}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{g.goal}</span>
                    <span className="text-white font-semibold">{g.progress}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${g.progress}%` }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.8 }}
                      className={`h-full rounded-full bg-gradient-to-r ${g.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
