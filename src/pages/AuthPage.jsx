import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { RiEyeLine, RiEyeOffLine, RiRobot2Line, RiWifiLine, RiWifiOffLine } from 'react-icons/ri';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const { login, register, backendOnline, addNotification } = useApp();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email.includes('@')) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Min 6 characters';
    if (!form.password.match(/\d/)) e.password = 'Password must contain at least one digit';
    if (!isLogin && !form.name.trim()) e.name = 'Name required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      if (isLogin) {
        await login({ email: form.email, password: form.password });
        navigate('/dashboard');
      } else {
        await register({ name: form.name, email: form.email, password: form.password, role: form.role });
        addNotification('Account created! Please check your email to verify.', 'success');
        setIsLogin(true);
        setForm(f => ({ ...f, password: '' }));
      }
    } catch (err) {
      setApiError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async () => {
    setLoading(true);
    setApiError('');
    try {
      await login({ name: 'Alex Johnson', email: 'demo@mindsync.ai', password: 'demo1234' });
      navigate('/dashboard');
    } catch {
      // demo always works — login fallback handles it
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] bg-grid flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated bg orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-teal-600/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="inline-flex w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-teal-500 items-center justify-center mb-4 shadow-[0_0_40px_rgba(168,85,247,0.5)]"
          >
            <RiRobot2Line className="text-4xl text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold neon-text">MindSync AI</h1>
          <p className="text-gray-400 mt-1">Emotion-Aware Learning Platform</p>

          {/* Backend status pill */}
          <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-semibold border ${backendOnline ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'}`}>
            {backendOnline
              ? <><RiWifiLine /> Backend Connected</>
              : <><RiWifiOffLine /> Demo Mode (No Backend)</>}
          </div>
        </div>

        <div className="card p-8 neon-border">
          {/* Toggle */}
          <div className="flex bg-white/5 rounded-xl p-1 mb-6">
            {['Login', 'Sign Up'].map((tab, i) => (
              <button
                key={tab}
                onClick={() => { setIsLogin(i === 0); setErrors({}); setApiError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${isLogin === (i === 0) ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* API Error Banner */}
          <AnimatePresence>
            {apiError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
              >
                ⚠️ {apiError}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence>
              {!isLogin && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <input
                    className="input-field" placeholder="Full Name"
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {!isLogin && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <select
                    className="input-field"
                    value={form.role}
                    onChange={e => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                  </select>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <input
                className="input-field" type="email" placeholder="Email address"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="relative">
              <input
                className="input-field pr-12" type={showPass ? 'text' : 'password'} placeholder="Password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                {showPass ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
              </button>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading
                ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
                : isLogin ? '🚀 Sign In' : '✨ Create Account'}
            </button>
          </form>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-gray-500 text-xs">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <button onClick={demoLogin} disabled={loading} className="btn-secondary w-full mt-4 text-sm">
            🎮 Try Demo Account (No signup needed)
          </button>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          AI-powered • Emotion-aware • Privacy-first
          {!backendOnline && ' • Running in demo mode'}
        </p>
      </motion.div>
    </div>
  );
}
