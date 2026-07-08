import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { relaxTips } from '../utils/mockData';
import { RiHeartPulseLine, RiSendPlaneLine, RiRobot2Line } from 'react-icons/ri';

const breathStages = [
  { label: 'Inhale', duration: 4000, scale: 1.5, color: '#22c55e' },
  { label: 'Hold', duration: 7000, scale: 1.5, color: '#3b82f6' },
  { label: 'Exhale', duration: 8000, scale: 1, color: '#a855f7' },
];

const mentalBotResponses = [
  "Take a deep breath. You're doing wonderfully! 💙",
  "Remember: progress, not perfection. One step at a time. 🌟",
  "Try the 4-7-8 breathing technique. It works in minutes! 🌬️",
  "You're stronger than you think. I believe in you! 💪",
  "A 5-minute walk can boost your mood significantly. 🚶",
  "Journaling your thoughts can reduce anxiety by 40%. ✍️",
];

export default function MentalHealth() {
  const { t, addNotification } = useApp();
  const [breathing, setBreathing] = useState(false);
  const [breathStage, setBreathStage] = useState(0);
  const [breathScale, setBreathScale] = useState(1);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi there! I'm your mental wellness companion. How are you feeling today? 💙" },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    let timeout;
    if (breathing) {
      const runStage = (idx) => {
        const stage = breathStages[idx];
        setBreathStage(idx);
        setBreathScale(stage.scale);
        timeout = setTimeout(() => runStage((idx + 1) % breathStages.length), stage.duration);
      };
      runStage(0);
    } else {
      setBreathScale(1);
      setBreathStage(0);
    }
    return () => clearTimeout(timeout);
  }, [breathing]);

  const sendMentalMsg = (text = input) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const resp = mentalBotResponses[Math.floor(Math.random() * mentalBotResponses.length)];
      setMessages(prev => [...prev, { role: 'bot', text: resp }]);
      setTyping(false);
    }, 1000);
  };

  const currentStage = breathStages[breathStage];

  return (
    <Layout title={t('mental')}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Breathing Exercise */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card text-center">
            <h3 className="text-white font-semibold mb-2 flex items-center justify-center gap-2">
              <RiHeartPulseLine className="text-pink-400" /> Guided Breathing
            </h3>
            <p className="text-gray-400 text-sm mb-6">Reduce stress with mindful breathing</p>

            <div className="relative flex items-center justify-center h-56 mb-6">
              {/* Outer rings */}
              {[1.8, 2.0, 2.2].map((s, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-white/5"
                  animate={breathing ? { scale: [s, s * breathScale / 1.5, s], opacity: [0.3, 0.1, 0.3] } : {}}
                  transition={{ duration: currentStage?.duration / 1000 || 4, ease: 'easeInOut', repeat: Infinity }}
                  style={{ width: 60, height: 60 }}
                />
              ))}

              {/* Main breathe circle */}
              <motion.div
                className="relative w-28 h-28 rounded-full flex items-center justify-center cursor-pointer"
                animate={{ scale: breathing ? breathScale * 0.7 : 1 }}
                transition={{ duration: breathing ? currentStage?.duration / 1000 : 0.3, ease: 'easeInOut' }}
                style={{ background: `radial-gradient(circle, ${breathing ? currentStage?.color : '#a855f7'}30, ${breathing ? currentStage?.color : '#a855f7'}10)`, border: `2px solid ${breathing ? currentStage?.color : '#a855f7'}60` }}
                onClick={() => setBreathing(!breathing)}
              >
                <div className="text-center">
                  {breathing ? (
                    <>
                      <p className="text-2xl font-bold text-white">{currentStage?.label}</p>
                      <p className="text-xs text-gray-300">{currentStage?.duration / 1000}s</p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400">Tap to<br />Begin</p>
                  )}
                </div>
              </motion.div>
            </div>

            <p className="text-gray-400 text-sm mb-4">
              {breathing ? `${currentStage?.label}...` : '4-7-8 Breathing Technique'}
            </p>

            <button
              onClick={() => setBreathing(!breathing)}
              className={`btn-primary ${breathing ? '!from-red-600 !to-rose-600' : ''}`}
            >
              {breathing ? 'Stop Exercise' : 'Start Breathing'}
            </button>
          </motion.div>

          {/* Mental Health Chatbot */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card flex flex-col h-full">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <RiRobot2Line className="text-purple-400" /> Wellness Companion
            </h3>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-64 mb-4 pr-1">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
                  {m.role === 'bot' && <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-sm flex-shrink-0">💙</div>}
                  <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${m.role === 'bot' ? 'glass border border-white/10 text-gray-200' : 'bg-gradient-to-br from-purple-600 to-blue-600 text-white'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-sm">💙</div>
                  <div className="glass border border-white/10 px-3 py-2 rounded-xl">
                    <div className="flex gap-1"><span className="w-2 h-2 bg-gray-400 rounded-full dot1" /><span className="w-2 h-2 bg-gray-400 rounded-full dot2" /><span className="w-2 h-2 bg-gray-400 rounded-full dot3" /></div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 flex-wrap mb-3">
              {["I'm anxious", "Need motivation", "Breathing help"].map(s => (
                <button key={s} onClick={() => sendMentalMsg(s)} className="text-xs px-3 py-1 rounded-full glass border border-pink-500/30 text-pink-300 hover:bg-pink-500/10">{s}</button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                className="input-field flex-1 py-2 text-sm"
                placeholder="How are you feeling?"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMentalMsg()}
              />
              <button onClick={() => sendMentalMsg()} className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white flex-shrink-0">
                <RiSendPlaneLine size={16} />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Relaxation Tips */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="text-white font-semibold mb-4">🧘 Relaxation Techniques</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {relaxTips.map((tip, i) => (
              <motion.div
                key={tip.title} whileHover={{ scale: 1.05, y: -4 }}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card text-center cursor-pointer hover:border-purple-500/40"
              >
                <div className="text-3xl mb-2">{tip.icon}</div>
                <p className="text-white text-xs font-semibold">{tip.title}</p>
                <p className="text-gray-400 text-xs mt-1">{tip.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
