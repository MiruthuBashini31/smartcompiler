import { useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { topics } from '../utils/mockData';
import { RiPlayCircleLine, RiFileTextLine, RiQuestionLine, RiStarLine } from 'react-icons/ri';

const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

const resources = {
  Videos: { icon: <RiPlayCircleLine />, items: ['Introduction to ML (15min)', 'Visual Guide: Neural Nets', 'Quick Tips: Python OOP'] },
  Notes: { icon: <RiFileTextLine />, items: ['Cheat Sheet: Data Structures', 'Summary: Statistics Basics', 'Formula Sheet: Linear Algebra'] },
  Quizzes: { icon: <RiQuestionLine />, items: ['Quick Quiz: Python Basics (10Q)', 'Challenge: ML Algorithms (20Q)', 'Speed Round: Web Dev (15Q)'] },
};

export default function AdaptiveLearning() {
  const { t, currentEmotion } = useApp();
  const [difficulty, setDifficulty] = useState('All');
  const [activeResource, setActiveResource] = useState('Videos');
  const [selectedTopic, setSelectedTopic] = useState(null);

  const filtered = difficulty === 'All' ? topics : topics.filter(t => t.difficulty === difficulty);

  const recommendation = currentEmotion.label === 'Stressed' ? 'Easy' : currentEmotion.label === 'Focused' ? 'Hard' : 'Medium';

  return (
    <Layout title={t('learning')}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* AI Recommendation Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="card bg-gradient-to-r from-purple-600/20 to-blue-600/20 border-purple-500/30 flex items-center gap-4"
        >
          <div className="text-3xl">{currentEmotion.emoji}</div>
          <div>
            <p className="text-white font-semibold text-sm">AI Personalization Active</p>
            <p className="text-gray-400 text-sm">Based on your <span style={{ color: currentEmotion.color }}>{currentEmotion.label}</span> state, I recommend <span className="text-purple-400 font-semibold">{recommendation}</span> difficulty content today.</p>
          </div>
          <button onClick={() => setDifficulty(recommendation)} className="ml-auto btn-primary text-sm px-4 py-2 whitespace-nowrap">
            Apply
          </button>
        </motion.div>

        {/* Difficulty Selector */}
        <div className="flex gap-2 flex-wrap">
          {difficulties.map(d => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
                difficulty === d
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'glass border border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Topic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((topic, i) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -4 }}
              onClick={() => setSelectedTopic(selectedTopic?.id === topic.id ? null : topic)}
              className={`card cursor-pointer transition-all ${selectedTopic?.id === topic.id ? 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : ''}`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${topic.color} flex items-center justify-center text-2xl mb-3`}>
                {topic.icon}
              </div>
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-white font-semibold text-sm flex-1">{topic.title}</h4>
                <span className={`badge ml-2 text-xs ${
                  topic.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                  topic.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                  'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}>{topic.difficulty}</span>
              </div>
              <span className="badge bg-white/5 text-gray-400 border border-white/10 text-xs">{topic.category}</span>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Progress</span><span>{topic.progress}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${topic.progress}%` }}
                    transition={{ delay: i * 0.07 + 0.3, duration: 0.8 }}
                    className={`h-full rounded-full bg-gradient-to-r ${topic.color}`}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Resources Panel */}
        <div className="card">
          <h3 className="text-white font-semibold mb-4">📚 Learning Resources {selectedTopic && `— ${selectedTopic.title}`}</h3>
          <div className="flex gap-2 mb-4">
            {Object.keys(resources).map(r => (
              <button
                key={r}
                onClick={() => setActiveResource(r)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeResource === r ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : 'glass border border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                {resources[r].icon} {r}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {resources[activeResource].items.map((item, i) => (
              <motion.div
                key={item} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-3 p-3 rounded-xl glass border border-white/10 hover:border-purple-500/30 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white flex-shrink-0">
                  {resources[activeResource].icon}
                </div>
                <p className="text-gray-300 text-xs leading-tight">{item}</p>
                <RiStarLine className="text-gray-600 hover:text-yellow-400 transition-colors ml-auto flex-shrink-0" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
