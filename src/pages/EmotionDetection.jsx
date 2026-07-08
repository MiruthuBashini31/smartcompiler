import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { emotions, getRandomEmotion } from '../utils/mockData';
import { emotionAPI } from '../utils/api';
import { RiCameraLine, RiStopCircleLine, RiRefreshLine } from 'react-icons/ri';

export default function EmotionDetection() {
  const { setCurrentEmotion, addNotification, cameraOn, t, backendOnline, user } = useApp();
  const [detecting, setDetecting] = useState(false);
  const [detected, setDetected] = useState(null);
  const [history, setHistory] = useState([]);
  const [scanProgress, setScanProgress] = useState(0);
  const intervalRef = useRef(null);
  const scanRef = useRef(null);
  const sessionRef = useRef(`sess_${Date.now()}`);

  const startDetection = () => {
    if (!cameraOn) { addNotification('Camera is disabled in Privacy settings', 'warning'); return; }
    setDetecting(true);
    setScanProgress(0);
    scanRef.current = setInterval(() => setScanProgress(p => (p >= 100 ? 100 : p + 2)), 60);
    intervalRef.current = setInterval(async () => {
      // Try real backend detection if available, else use mock
      let e;
      if (backendOnline && user?.id !== 'demo') {
        try {
          // Simulate canvas capture (real app would use getUserMedia)
          const canvas = document.createElement('canvas');
          canvas.width = 64; canvas.height = 64;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#888'; ctx.fillRect(0, 0, 64, 64);
          const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg'));
          const res = await emotionAPI.detectFromImage(blob, sessionRef.current);
          e = emotions.find(em => em.label.toLowerCase() === res.emotion) || getRandomEmotion();
          e = { ...e, confidence: res.confidence, stress_score: res.stress_score, focus_score: res.focus_score };
        } catch { e = getRandomEmotion(); }
      } else {
        e = getRandomEmotion();
      }
      setDetected(e);
      setCurrentEmotion(e);
      setHistory(prev => [{ ...e, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 4)]);
      if (e.label === 'Stressed') addNotification('⚠️ Stress detected! Consider a break.', 'warning');
      if (e.label === 'Confused') addNotification('💡 Confusion detected! AI tutor activated.', 'info');
    }, 3000);
  };

  const stopDetection = () => {
    setDetecting(false);
    clearInterval(intervalRef.current);
    clearInterval(scanRef.current);
  };

  useEffect(() => () => { clearInterval(intervalRef.current); clearInterval(scanRef.current); }, []);

  return (
    <Layout title={t('emotion')}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Webcam UI */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <RiCameraLine className="text-purple-400" /> Webcam Feed (Simulated)
            </h3>
            <div
              className="relative rounded-2xl overflow-hidden aspect-video flex items-center justify-center"
              style={{
                background: detected
                  ? `linear-gradient(135deg, ${detected.color}15, ${detected.color}05)`
                  : 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(59,130,246,0.1))',
                border: `2px solid ${detected?.color || '#a855f7'}40`,
              }}
            >
              {/* Face simulation */}
              <div className="relative">
                <motion.div
                  animate={detecting ? { scale: [1, 1.02, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-48 h-48 rounded-full glass flex items-center justify-center text-8xl"
                >
                  {detecting ? (detected?.emoji || '🙂') : '📷'}
                </motion.div>

                {/* Scan lines */}
                {detecting && (
                  <motion.div
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="absolute left-0 right-0 h-0.5 opacity-70"
                    style={{ background: `linear-gradient(90deg, transparent, ${detected?.color || '#a855f7'}, transparent)` }}
                  />
                )}

                {/* Corner brackets */}
                {['top-0 left-0 border-t-2 border-l-2', 'top-0 right-0 border-t-2 border-r-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map((cls, i) => (
                  <div key={i} className={`absolute w-6 h-6 ${cls}`} style={{ borderColor: detected?.color || '#a855f7' }} />
                ))}
              </div>

              {/* Status badge */}
              <div className="absolute top-3 left-3">
                <span className={`badge text-xs ${detecting ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-gray-500/20 text-gray-400 border border-gray-500/40'}`}>
                  {detecting ? '● LIVE' : '○ OFFLINE'}
                </span>
              </div>

              {/* Scan progress */}
              {detecting && (
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Analyzing...</span><span>{Math.min(scanProgress, 100)}%</span>
                  </div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full" style={{ width: `${scanProgress}%`, background: detected?.color || '#a855f7' }} />
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-3 mt-4">
              {!detecting ? (
                <button onClick={startDetection} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <RiCameraLine /> Start Detection
                </button>
              ) : (
                <button onClick={stopDetection} className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-semibold hover:from-red-500 hover:to-rose-500 transition-all flex items-center justify-center gap-2">
                  <RiStopCircleLine /> Stop
                </button>
              )}
              <button onClick={() => { setDetected(null); setHistory([]); }} className="btn-secondary flex items-center gap-2">
                <RiRefreshLine /> Reset
              </button>
            </div>
          </motion.div>

          {/* Result panel */}
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {detected ? (
                <motion.div
                  key={detected.label}
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  className={`card border ${detected.border} bg-gradient-to-br ${detected.bg}`}
                >
                  <h3 className="text-white font-semibold mb-3">Detected Emotion</h3>
                  <div className="flex items-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-7xl"
                    >{detected.emoji}</motion.div>
                    <div>
                      <p className="text-3xl font-bold" style={{ color: detected.color }}>{detected.label}</p>
                      <p className="text-gray-400 text-sm mt-1">Confidence: {Math.floor(Math.random() * 20) + 80}%</p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-white/5 text-sm text-gray-300">
                    {detected.label === 'Stressed' && '⚡ High stress detected. Consider taking a short break or a breathing exercise.'}
                    {detected.label === 'Confused' && '💡 Confusion patterns detected. AI recommends re-watching the last lesson segment.'}
                    {detected.label === 'Happy' && '🎉 Great emotional state! Perfect time for challenging topics.'}
                    {detected.label === 'Tired' && '😴 Fatigue detected. A 20-min power nap can restore focus by 34%.'}
                    {detected.label === 'Focused' && '🎯 Deep focus mode! Optimal for complex problem-solving tasks.'}
                    {detected.label === 'Confident' && '🚀 High confidence! Great time to tackle new challenges.'}
                  </div>
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-12">
                  <div className="text-6xl mb-4">👁️</div>
                  <p className="text-gray-400">Start detection to analyze emotions</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* All emotions grid */}
            <div className="card">
              <h3 className="text-white font-semibold mb-3">Emotion Spectrum</h3>
              <div className="grid grid-cols-3 gap-2">
                {emotions.map(e => (
                  <div key={e.label}
                    className={`p-3 rounded-xl text-center border transition-all ${detected?.label === e.label ? `${e.border} bg-gradient-to-br ${e.bg}` : 'border-white/10 bg-white/5'}`}
                  >
                    <div className="text-2xl">{e.emoji}</div>
                    <p className="text-xs mt-1" style={{ color: detected?.label === e.label ? e.color : '#9ca3af' }}>{e.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* History */}
            {history.length > 0 && (
              <div className="card">
                <h3 className="text-white font-semibold mb-3">Detection History</h3>
                <div className="space-y-2">
                  {history.map((h, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <span className="text-xl">{h.emoji}</span>
                      <span style={{ color: h.color }}>{h.label}</span>
                      <span className="text-gray-500 ml-auto text-xs">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
