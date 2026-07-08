import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { voiceTones, getRandomTone } from '../utils/mockData';
import { RiMicLine, RiMicOffLine, RiStopCircleLine } from 'react-icons/ri';

export default function VoiceDetection() {
  const { micOn, addNotification, t } = useApp();
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState(null);
  const [bars, setBars] = useState(Array(20).fill(4));
  const [analyzing, setAnalyzing] = useState(false);
  const animRef = useRef(null);
  const resultRef = useRef(null);

  const animateBars = () => {
    animRef.current = setInterval(() => {
      setBars(prev => prev.map(() => recording ? Math.floor(Math.random() * 60) + 4 : 4));
    }, 80);
  };

  const startRecording = () => {
    if (!micOn) { addNotification('Microphone is disabled in Privacy settings', 'warning'); return; }
    setRecording(true);
    setResult(null);
    animateBars();
    resultRef.current = setTimeout(() => {
      setRecording(false);
      setAnalyzing(true);
      clearInterval(animRef.current);
      setBars(Array(20).fill(4));
      setTimeout(() => {
        const tone = getRandomTone();
        setResult(tone);
        setAnalyzing(false);
        if (tone.label === 'Stressed' || tone.label === 'Frustrated') {
          addNotification(`${tone.icon} ${tone.label} voice detected! Consider a break.`, 'warning');
        }
      }, 2000);
    }, 5000);
  };

  const stopRecording = () => {
    setRecording(false);
    clearInterval(animRef.current);
    clearTimeout(resultRef.current);
    setBars(Array(20).fill(4));
  };

  useEffect(() => {
    if (recording) animateBars();
    return () => { clearInterval(animRef.current); clearTimeout(resultRef.current); };
  }, [recording]);

  const toneColor = result ? voiceTones.find(v => v.label === result.label)?.color : '#a855f7';

  return (
    <Layout title={t('voice')}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mic Visualizer */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
            <h3 className="text-white font-semibold mb-6">Voice Input</h3>

            {/* Waveform */}
            <div className="flex items-end justify-center gap-1 h-24 mb-6">
              {bars.map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ height: h }}
                  transition={{ duration: 0.1 }}
                  className="w-2 rounded-full"
                  style={{
                    background: recording
                      ? `linear-gradient(to top, #a855f7, #3b82f6)`
                      : '#374151',
                    minHeight: 4,
                  }}
                />
              ))}
            </div>

            {/* Mic button */}
            <div className="relative inline-flex">
              {recording && (
                <>
                  <div className="absolute inset-0 rounded-full bg-purple-500/30 animate-ping" />
                  <div className="absolute inset-0 rounded-full bg-purple-500/20 scale-125 animate-pulse-slow" />
                </>
              )}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={recording ? stopRecording : startRecording}
                className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl transition-all ${
                  recording
                    ? 'bg-gradient-to-br from-red-500 to-rose-500 shadow-[0_0_30px_rgba(239,68,68,0.5)]'
                    : 'bg-gradient-to-br from-purple-500 to-blue-500 shadow-[0_0_30px_rgba(168,85,247,0.5)]'
                }`}
              >
                {recording ? <RiStopCircleLine /> : <RiMicLine />}
              </motion.button>
            </div>

            <p className="text-gray-400 text-sm mt-4">
              {recording ? '🔴 Recording... (5s)' : analyzing ? '⚙️ Analyzing voice patterns...' : 'Click to start recording'}
            </p>

            {analyzing && (
              <div className="mt-3 flex justify-center">
                <div className="flex gap-2">
                  {['Pitch', 'Tone', 'Pattern'].map(l => (
                    <span key={l} className="badge bg-purple-500/20 text-purple-400 border border-purple-500/30 animate-pulse">{l}</span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Result */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key={result.label}
                  initial={{ opacity: 0, scale: 0.8, rotateY: -90 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="card border-2 text-center py-8"
                  style={{ borderColor: `${result.color}60` }}
                >
                  <div className="text-6xl mb-3">{result.icon}</div>
                  <p className="text-4xl font-bold" style={{ color: result.color }}>{result.label}</p>
                  <p className="text-gray-400 text-sm mt-2">{result.desc}</p>
                  <div className="mt-4 p-3 rounded-xl bg-white/5 text-sm text-gray-300">
                    {result.label === 'Calm' && 'Your voice shows steady breathing patterns. Excellent emotional regulation!'}
                    {result.label === 'Stressed' && 'High pitch and irregular breathing detected. Try the 4-7-8 breathing technique.'}
                    {result.label === 'Frustrated' && 'Voice tension detected. Step away for 5 minutes to reset.'}
                    {result.label === 'Excited' && 'Positive high energy! Channel this into your learning session.'}
                  </div>
                </motion.div>
              ) : (
                <div className="card text-center py-12">
                  <div className="text-6xl mb-4">🎤</div>
                  <p className="text-gray-400">Record your voice to detect emotional tone</p>
                </div>
              )}
            </AnimatePresence>

            {/* Tone options */}
            <div className="card">
              <h3 className="text-white font-semibold mb-3">Voice Tones</h3>
              <div className="space-y-2">
                {voiceTones.map(tone => (
                  <div
                    key={tone.label}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${result?.label === tone.label ? 'bg-white/10 border-white/20' : 'border-white/5'}`}
                  >
                    <span className="text-2xl">{tone.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium" style={{ color: tone.color }}>{tone.label}</p>
                      <p className="text-xs text-gray-500">{tone.desc}</p>
                    </div>
                    {result?.label === tone.label && (
                      <span className="badge bg-white/10 text-white border border-white/20">Detected</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
