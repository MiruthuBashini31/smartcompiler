export const emotions = [
  { emoji: '😊', label: 'Happy', color: '#22c55e', bg: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/40' },
  { emoji: '😕', label: 'Confused', color: '#f59e0b', bg: 'from-yellow-500/20 to-orange-500/20', border: 'border-yellow-500/40' },
  { emoji: '😓', label: 'Stressed', color: '#ef4444', bg: 'from-red-500/20 to-rose-500/20', border: 'border-red-500/40' },
  { emoji: '😴', label: 'Tired', color: '#6366f1', bg: 'from-indigo-500/20 to-purple-500/20', border: 'border-indigo-500/40' },
  { emoji: '🤔', label: 'Focused', color: '#3b82f6', bg: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/40' },
  { emoji: '😎', label: 'Confident', color: '#14b8a6', bg: 'from-teal-500/20 to-cyan-500/20', border: 'border-teal-500/40' },
];

export const voiceTones = [
  { label: 'Calm', color: '#22c55e', icon: '🎵', desc: 'Relaxed breathing detected' },
  { label: 'Stressed', color: '#ef4444', icon: '⚡', desc: 'High pitch tension detected' },
  { label: 'Frustrated', color: '#f59e0b', icon: '🌊', desc: 'Irregular patterns detected' },
  { label: 'Excited', color: '#a855f7', icon: '✨', desc: 'Elevated energy detected' },
];

export const weeklyData = [
  { day: 'Mon', stress: 45, focus: 72, progress: 60 },
  { day: 'Tue', stress: 62, focus: 58, progress: 65 },
  { day: 'Wed', stress: 38, focus: 85, progress: 78 },
  { day: 'Thu', stress: 70, focus: 45, progress: 55 },
  { day: 'Fri', stress: 30, focus: 90, progress: 88 },
  { day: 'Sat', stress: 25, focus: 78, progress: 82 },
  { day: 'Sun', stress: 20, focus: 92, progress: 91 },
];

export const monthlyData = Array.from({ length: 30 }, (_, i) => ({
  day: `D${i + 1}`,
  stress: Math.floor(Math.random() * 60) + 20,
  focus: Math.floor(Math.random() * 50) + 40,
  progress: Math.floor(Math.random() * 40) + 50,
}));

export const students = [
  { id: 1, name: 'Priya S.', emotion: '😊', status: 'focused', stress: 20, engagement: 90 },
  { id: 2, name: 'Rahul M.', emotion: '😓', status: 'stressed', stress: 85, engagement: 35 },
  { id: 3, name: 'Sneha K.', emotion: '🤔', status: 'confused', stress: 55, engagement: 65 },
  { id: 4, name: 'Arjun V.', emotion: '😎', status: 'confident', stress: 15, engagement: 95 },
  { id: 5, name: 'Divya R.', emotion: '😴', status: 'tired', stress: 60, engagement: 40 },
  { id: 6, name: 'Karan T.', emotion: '😊', status: 'focused', stress: 25, engagement: 85 },
  { id: 7, name: 'Ananya P.', emotion: '😕', status: 'confused', stress: 50, engagement: 60 },
  { id: 8, name: 'Vikram N.', emotion: '😓', status: 'stressed', stress: 80, engagement: 30 },
];

export const topics = [
  { id: 1, title: 'Machine Learning Basics', icon: '🤖', category: 'AI', difficulty: 'Medium', progress: 65, color: 'from-purple-500 to-blue-500' },
  { id: 2, title: 'Data Structures', icon: '🏗️', category: 'CS', difficulty: 'Hard', progress: 40, color: 'from-blue-500 to-cyan-500' },
  { id: 3, title: 'Neural Networks', icon: '🧠', category: 'AI', difficulty: 'Hard', progress: 25, color: 'from-pink-500 to-rose-500' },
  { id: 4, title: 'Web Development', icon: '🌐', category: 'Dev', difficulty: 'Easy', progress: 80, color: 'from-teal-500 to-green-500' },
  { id: 5, title: 'Statistics & Probability', icon: '📊', category: 'Math', difficulty: 'Medium', progress: 55, color: 'from-orange-500 to-yellow-500' },
  { id: 6, title: 'Python Programming', icon: '🐍', category: 'Dev', difficulty: 'Easy', progress: 90, color: 'from-green-500 to-emerald-500' },
];

export const aiResponses = {
  default: ["I'm here to help you learn! What topic interests you today? 🎯", "Great question! Let me break that down for you. 💡", "Based on your current emotion, I suggest taking a 5-minute break. 🧘"],
  stressed: ["I notice you might be feeling stressed. Let's slow down and tackle one thing at a time. 💙", "Take a deep breath! You're doing great. Want to try a quick mindfulness exercise? 🌟"],
  confused: ["Let me explain that differently! Sometimes a fresh perspective helps a lot. 🔍", "No worries! Confusion is part of the learning process. Let's break it down step by step. 📚"],
  happy: ["Your positive energy is amazing! Let's channel that into some challenging topics! ⚡", "Love your enthusiasm! Ready to level up? Let's explore something new! 🚀"],
};

export const badges = [
  { id: 1, emoji: '🔥', name: 'Streak Master', desc: '7-day streak', earned: true },
  { id: 2, emoji: '⭐', name: 'Star Learner', desc: '100 lessons done', earned: true },
  { id: 3, emoji: '🏆', name: 'Champion', desc: 'Top 10%', earned: true },
  { id: 4, emoji: '🧠', name: 'Brain Power', desc: 'Perfect quiz score', earned: false },
  { id: 5, emoji: '💎', name: 'Diamond', desc: '30-day streak', earned: false },
  { id: 6, emoji: '🚀', name: 'Rocket', desc: 'Complete 5 courses', earned: false },
];

export const relaxTips = [
  { icon: '🌬️', title: '4-7-8 Breathing', desc: 'Inhale 4s, hold 7s, exhale 8s' },
  { icon: '🚶', title: 'Quick Walk', desc: 'A 5-min walk boosts mood by 30%' },
  { icon: '💧', title: 'Hydrate', desc: 'Drink water to reduce cortisol' },
  { icon: '🎵', title: 'Music Therapy', desc: 'Lo-fi beats reduce stress effectively' },
  { icon: '✍️', title: 'Journaling', desc: 'Write 3 things you are grateful for' },
  { icon: '😴', title: 'Power Nap', desc: '20-min nap restores focus by 34%' },
];

export const getRandomEmotion = () => emotions[Math.floor(Math.random() * emotions.length)];
export const getRandomTone = () => voiceTones[Math.floor(Math.random() * voiceTones.length)];
