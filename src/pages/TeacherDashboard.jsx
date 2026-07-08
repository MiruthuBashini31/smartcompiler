import { useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { students } from '../utils/mockData';
import { RiAlertLine, RiUserLine, RiSignalWifiLine } from 'react-icons/ri';

const stressColor = (v) => {
  if (v < 30) return '#22c55e';
  if (v < 60) return '#f59e0b';
  return '#ef4444';
};

const heatData = Array.from({ length: 8 * 6 }, (_, i) => ({
  val: Math.floor(Math.random() * 100),
  id: i,
}));

export default function TeacherDashboard() {
  const { t } = useApp();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? students : students.filter(s =>
    filter === 'stressed' ? s.stress > 60 : filter === 'low' ? s.engagement < 50 : true
  );

  const alerts = students.filter(s => s.stress > 70 || s.engagement < 40);

  return (
    <Layout title={t('teacher')}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Alerts */}
        {alerts.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="card bg-red-500/10 border-red-500/30">
            <div className="flex items-center gap-2 mb-3">
              <RiAlertLine className="text-red-400 text-xl" />
              <h3 className="text-red-400 font-semibold">⚠️ Attention Required ({alerts.length} students)</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {alerts.map(s => (
                <span key={s.id} className="badge bg-red-500/20 text-red-300 border border-red-500/30 text-xs">
                  {s.emotion} {s.name} — Stress {s.stress}%
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Students', value: students.length, icon: '👥', color: 'from-purple-500 to-blue-500' },
            { label: 'Focused', value: students.filter(s => s.engagement >= 70).length, icon: '🎯', color: 'from-green-500 to-teal-500' },
            { label: 'Need Help', value: alerts.length, icon: '🆘', color: 'from-red-500 to-rose-500' },
            { label: 'Avg Engagement', value: `${Math.round(students.reduce((a, s) => a + s.engagement, 0) / students.length)}%`, icon: '📊', color: 'from-orange-500 to-yellow-500' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card text-center">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-xl mx-auto mb-2`}>{s.icon}</div>
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-gray-400 text-xs mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Emotion Heatmap */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card">
            <h3 className="text-white font-semibold mb-4">🗺️ Emotion Heatmap (Live)</h3>
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(8, 1fr)' }}>
              {heatData.map(cell => (
                <div
                  key={cell.id}
                  title={`Stress: ${cell.val}%`}
                  className="aspect-square rounded-sm cursor-pointer hover:scale-110 transition-transform"
                  style={{ background: stressColor(cell.val), opacity: 0.2 + cell.val / 120 }}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
              <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-green-500" /> Low stress</div>
              <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-yellow-500" /> Moderate</div>
              <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-red-500" /> High stress</div>
            </div>
          </motion.div>

          {/* Student List */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold flex items-center gap-2"><RiUserLine className="text-blue-400" /> Students</h3>
              <div className="flex gap-1">
                {['all', 'stressed', 'low'].map(f => (
                  <button key={f} onClick={() => setFilter(f)} className={`text-xs px-3 py-1 rounded-full transition-all ${filter === f ? 'bg-purple-600 text-white' : 'glass border border-white/10 text-gray-400'}`}>
                    {f === 'all' ? 'All' : f === 'stressed' ? '⚡ Stressed' : '📉 Low Eng.'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {filtered.map((s, i) => (
                <motion.div
                  key={s.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelected(selected?.id === s.id ? null : s)}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${selected?.id === s.id ? 'bg-white/10 border border-white/20' : 'glass border border-white/5 hover:border-white/15'}`}
                >
                  <div className="text-xl">{s.emotion}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{s.name}</p>
                    <div className="flex gap-2 mt-1">
                      <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${s.engagement}%`, background: stressColor(100 - s.engagement) }} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold" style={{ color: stressColor(s.stress) }}>S: {s.stress}%</span>
                    <p className="text-xs text-gray-500">E: {s.engagement}%</p>
                  </div>
                  <RiSignalWifiLine className="text-green-400 flex-shrink-0" size={14} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Selected student detail */}
        {selected && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="card border-purple-500/30 bg-gradient-to-r from-purple-600/10 to-blue-600/10">
            <h3 className="text-white font-semibold mb-3">Student Profile: {selected.name}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Current Emotion', value: `${selected.emotion} ${selected.status}` },
                { label: 'Stress Level', value: `${selected.stress}%`, color: stressColor(selected.stress) },
                { label: 'Engagement', value: `${selected.engagement}%`, color: stressColor(100 - selected.engagement) },
                { label: 'Recommendation', value: selected.stress > 60 ? '🧘 Break needed' : '📚 Continue' },
              ].map(m => (
                <div key={m.label} className="text-center p-3 rounded-xl glass">
                  <p className="text-gray-400 text-xs mb-1">{m.label}</p>
                  <p className="text-white font-semibold text-sm capitalize" style={{ color: m.color }}>{m.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
