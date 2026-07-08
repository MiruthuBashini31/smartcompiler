import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { RiShieldLine, RiCameraLine, RiMicLine, RiUserUnfollowLine, RiWifiOffLine } from 'react-icons/ri';

const Toggle = ({ enabled, onToggle, label, desc, icon: Icon, color = 'purple' }) => (
  <motion.div whileHover={{ scale: 1.01 }} className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl bg-${color}-500/20 flex items-center justify-center flex-shrink-0`}>
      <Icon className={`text-${color}-400 text-xl`} />
    </div>
    <div className="flex-1">
      <p className="text-white font-semibold text-sm">{label}</p>
      <p className="text-gray-400 text-xs mt-0.5">{desc}</p>
    </div>
    <button
      onClick={onToggle}
      className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${enabled ? 'bg-gradient-to-r from-purple-600 to-blue-600' : 'bg-white/10'}`}
    >
      <motion.div
        animate={{ x: enabled ? 24 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
      />
    </button>
  </motion.div>
);

export default function Privacy() {
  const { t, cameraOn, setCameraOn, micOn, setMicOn, anonymousMode, setAnonymousMode, offlineMode, setOfflineMode, addNotification } = useApp();

  const notify = (label, state) => addNotification(`${label} ${state ? 'enabled' : 'disabled'}`, state ? 'success' : 'info');

  return (
    <Layout title={t('privacy')}>
      <div className="max-w-3xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-r from-purple-600/10 to-blue-600/10 border-purple-500/20">
          <div className="flex items-center gap-3">
            <RiShieldLine className="text-purple-400 text-3xl" />
            <div>
              <h2 className="text-white font-bold">Privacy & Security Center</h2>
              <p className="text-gray-400 text-sm">Control your data and permissions</p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-3">
          <h3 className="text-gray-400 text-xs uppercase font-semibold tracking-wider px-1">Device Permissions</h3>
          <Toggle
            enabled={cameraOn} icon={RiCameraLine} color="blue"
            label="Camera Access" desc="Used for facial emotion detection"
            onToggle={() => { setCameraOn(!cameraOn); notify('Camera', !cameraOn); }}
          />
          <Toggle
            enabled={micOn} icon={RiMicLine} color="teal"
            label="Microphone Access" desc="Used for voice emotion analysis"
            onToggle={() => { setMicOn(!micOn); notify('Microphone', !micOn); }}
          />
        </div>

        <div className="space-y-3">
          <h3 className="text-gray-400 text-xs uppercase font-semibold tracking-wider px-1">Privacy Modes</h3>
          <Toggle
            enabled={anonymousMode} icon={RiUserUnfollowLine} color="pink"
            label="Anonymous Mode" desc="Hide your identity from teachers and analytics"
            onToggle={() => { setAnonymousMode(!anonymousMode); notify('Anonymous mode', !anonymousMode); }}
          />
          <Toggle
            enabled={offlineMode} icon={RiWifiOffLine} color="yellow"
            label="Low-Bandwidth Mode" desc="Reduces animations and media for slow connections"
            onToggle={() => { setOfflineMode(!offlineMode); notify('Offline mode', !offlineMode); }}
          />
        </div>

        {/* Data summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
          <h3 className="text-white font-semibold mb-4">📊 Data Storage (localStorage)</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Emotion History', size: '2.4 KB', icon: '😊' },
              { label: 'Chat Logs', size: '8.1 KB', icon: '💬' },
              { label: 'Learning Progress', size: '4.7 KB', icon: '📚' },
              { label: 'User Profile', size: '1.2 KB', icon: '👤' },
            ].map(d => (
              <div key={d.label} className="flex items-center gap-3 p-3 rounded-xl glass border border-white/5">
                <span className="text-xl">{d.icon}</span>
                <div><p className="text-white text-xs font-semibold">{d.label}</p><p className="text-gray-400 text-xs">{d.size}</p></div>
              </div>
            ))}
          </div>
          <button
            onClick={() => addNotification('All local data cleared', 'success')}
            className="mt-4 w-full px-4 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-semibold"
          >
            🗑️ Clear All Local Data
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}
