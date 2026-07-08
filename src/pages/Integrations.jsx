import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { RiGoogleLine, RiVideoLine, RiBookOpenLine, RiCheckboxCircleLine, RiAddCircleLine } from 'react-icons/ri';

const integrations = [
  { name: 'Google Classroom', icon: '🎓', color: 'from-blue-500 to-green-500', connected: true, desc: 'Sync assignments and grades', provider: 'Google' },
  { name: 'Google Meet', icon: '📹', color: 'from-green-500 to-teal-500', connected: true, desc: 'Join virtual classes', provider: 'Google' },
  { name: 'Zoom', icon: '🎥', color: 'from-blue-500 to-indigo-500', connected: false, desc: 'Video conferencing', provider: 'Zoom' },
  { name: 'Canvas LMS', icon: '🖼️', color: 'from-rose-500 to-red-500', connected: false, desc: 'Learning Management System', provider: 'Canvas' },
  { name: 'Moodle', icon: '📦', color: 'from-orange-500 to-amber-500', connected: false, desc: 'Open source LMS', provider: 'Moodle' },
  { name: 'Microsoft Teams', icon: '💼', color: 'from-purple-500 to-indigo-500', connected: false, desc: 'Team collaboration', provider: 'Microsoft' },
];

const upcomingClasses = [
  { subject: 'Machine Learning', time: '10:00 AM', platform: 'Google Meet', color: 'from-green-500 to-teal-500' },
  { subject: 'Data Structures', time: '2:00 PM', platform: 'Zoom', color: 'from-blue-500 to-indigo-500' },
  { subject: 'Web Development', time: '4:30 PM', platform: 'Teams', color: 'from-purple-500 to-pink-500' },
];

export default function Integrations() {
  const { t, addNotification } = useApp();

  return (
    <Layout title={t('integrations')}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Upcoming classes */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><RiVideoLine className="text-blue-400" /> Today's Classes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {upcomingClasses.map((c, i) => (
              <motion.div key={c.subject} whileHover={{ scale: 1.02 }} transition={{ delay: i * 0.1 }}
                className="p-4 rounded-xl glass border border-white/10 hover:border-blue-500/30">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-lg mb-3`}>📡</div>
                <p className="text-white font-semibold text-sm">{c.subject}</p>
                <p className="text-gray-400 text-xs mt-1">⏰ {c.time} · {c.platform}</p>
                <button
                  onClick={() => addNotification(`Joining ${c.subject} on ${c.platform}...`, 'info')}
                  className="mt-3 w-full py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold hover:from-blue-500 hover:to-indigo-500 transition-all"
                >
                  Join Class
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Integrations grid */}
        <div>
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><RiBookOpenLine className="text-purple-400" /> Available Integrations</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.map((item, i) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -3 }}
                className={`card ${item.connected ? 'border-green-500/20 bg-green-500/5' : ''}`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl`}>
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold text-sm">{item.name}</p>
                    <p className="text-gray-400 text-xs">{item.desc}</p>
                  </div>
                  {item.connected && <RiCheckboxCircleLine className="text-green-400 text-xl flex-shrink-0" />}
                </div>
                <button
                  onClick={() => addNotification(item.connected ? `${item.name} is already connected!` : `Connecting to ${item.name}...`, item.connected ? 'success' : 'info')}
                  className={`w-full py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                    item.connected
                      ? 'glass border border-green-500/30 text-green-400 hover:bg-green-500/10'
                      : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-500 hover:to-blue-500'
                  }`}
                >
                  {item.connected ? (<><RiCheckboxCircleLine /> Connected</>) : (<><RiAddCircleLine /> Connect</>)}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
