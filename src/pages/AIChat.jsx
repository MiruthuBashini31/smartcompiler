import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { aiResponses } from '../utils/mockData';
import { chatAPI } from '../utils/api';
import { RiSendPlaneLine, RiRobot2Line, RiUserLine, RiDeleteBin2Line, RiWifiLine, RiWifiOffLine } from 'react-icons/ri';

const suggestions = [
  "I'm feeling stressed about my exam 😓",
  "Can you explain neural networks?",
  "I'm confused about this topic",
  "Generate a Python quiz for me",
  "Give me a study plan for today",
];

const detectSentiment = (msg) => {
  const lower = msg.toLowerCase();
  if (['stressed', 'anxious', 'worried', 'panic'].some(w => lower.includes(w))) return 'stressed';
  if (['confused', 'understand', 'explain', 'how'].some(w => lower.includes(w))) return 'confused';
  if (['great', 'happy', 'love', 'amazing', 'excited'].some(w => lower.includes(w))) return 'happy';
  return 'default';
};

const getMockResponse = (msg) => {
  const sentiment = detectSentiment(msg);
  const pool = [...(aiResponses[sentiment] || []), ...aiResponses.default];
  return pool[Math.floor(Math.random() * pool.length)];
};

export default function AIChat() {
  const { currentEmotion, t, user, backendOnline } = useApp();
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([
    { id: 1, role: 'ai', text: `Hey ${user?.name?.split(' ')[0]}! 👋 I'm your AI learning companion powered by Groq LLaMA. I detect your emotions and adapt my responses. How are you feeling today?`, time: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  const sendMessage = async (text = input) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text: text.trim(), time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    setError('');

    try {
      let aiText, newSessionId;

      if (backendOnline && user?.id !== 'demo') {
        // Real Groq-powered backend call
        const res = await chatAPI.send(text.trim(), sessionId, currentEmotion.label.toLowerCase(), user?.language || 'en');
        aiText = res.reply;
        newSessionId = res.session_id;
        if (!sessionId) setSessionId(newSessionId);
      } else {
        // Demo fallback
        await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
        aiText = getMockResponse(text);
      }

      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: aiText, time: new Date() }]);
    } catch (err) {
      setError('Failed to get response. Check your connection.');
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: '⚠️ Connection issue. Please try again.', time: new Date() }]);
    } finally {
      setTyping(false);
    }
  };

  const clearChat = () => {
    setSessionId(null);
    setMessages([{ id: Date.now(), role: 'ai', text: "Chat cleared! How can I help you today? 🎓", time: new Date() }]);
  };

  const fmt = (d) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <Layout title={t('chat')}>
      <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col">
        {/* Header */}
        <div className="card mb-4 flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <RiRobot2Line className="text-white text-xl" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">MindSync AI Tutor</p>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-gray-400 text-xs">
                  {backendOnline ? (
                    <><RiWifiLine className="inline mr-1 text-green-400" />Groq LLaMA · Emotion: {currentEmotion.emoji} {currentEmotion.label}</>
                  ) : (
                    <><RiWifiOffLine className="inline mr-1 text-yellow-400" />Demo mode · Emotion: {currentEmotion.emoji} {currentEmotion.label}</>
                  )}
                </span>
              </div>
            </div>
          </div>
          <button onClick={clearChat} className="text-gray-400 hover:text-red-400 transition-colors p-2 rounded-xl hover:bg-red-500/10">
            <RiDeleteBin2Line size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 card overflow-y-auto mb-4 space-y-4 p-4">
          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm ${msg.role === 'ai' ? 'bg-gradient-to-br from-purple-500 to-blue-500' : 'bg-gradient-to-br from-teal-500 to-green-500'}`}>
                  {msg.role === 'ai' ? <RiRobot2Line className="text-white" /> : <RiUserLine className="text-white" />}
                </div>
                <div className={`max-w-[75%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-gradient-to-br from-purple-600 to-blue-600 text-white rounded-tr-sm' : 'glass border border-white/10 text-gray-100 rounded-tl-sm'}`}>
                    {msg.text}
                  </div>
                  <span className="text-gray-500 text-xs mt-1 px-1">{fmt(msg.time)}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                <RiRobot2Line className="text-white text-sm" />
              </div>
              <div className="glass border border-white/10 px-4 py-3 rounded-2xl rounded-tl-sm">
                <div className="flex gap-1 items-center h-5">
                  <span className="w-2 h-2 bg-gray-400 rounded-full dot1" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full dot2" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full dot3" />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-red-400 text-xs mb-2 px-1">⚠️ {error}</motion.p>
          )}
        </AnimatePresence>

        {/* Suggestions */}
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          {suggestions.map(s => (
            <button key={s} onClick={() => sendMessage(s)}
              className="flex-shrink-0 text-xs px-3 py-2 rounded-full glass border border-white/10 text-gray-300 hover:border-purple-500/40 hover:text-purple-300 transition-all whitespace-nowrap">
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="card p-3 flex gap-3 items-end">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
            placeholder={backendOnline ? "Ask Groq LLaMA anything... (Shift+Enter for new line)" : "Ask anything... (demo mode)"}
            rows={1} className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm outline-none resize-none max-h-32 leading-6"
          />
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => sendMessage()} disabled={!input.trim() || typing}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white disabled:opacity-40 flex-shrink-0">
            <RiSendPlaneLine size={18} />
          </motion.button>
        </div>
      </div>
    </Layout>
  );
}
