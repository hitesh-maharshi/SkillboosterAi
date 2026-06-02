import React, { useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Sparkles, ChevronRight, Terminal } from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:8083/roadmapp/roadmap'; // Updated to 8082

function App() {
  const [topic, setTopic] = useState('');
  const [roadmap, setRoadmap] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateRoadmap = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setRoadmap('');
    setError('');

    try {
      const response = await axios.post(API_URL, { topic });
      setRoadmap(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to generate roadmap. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="roadmap-page-container">
      <div className="roadmap-page-header">
        <Sparkles className="header-icon" size={24} />
        <h2>AI Career Roadmap</h2>
      </div>
      <p className="roadmap-page-desc">
        Enter a skill or technology to generate a complete learning pathway.
      </p>

      <motion.form 
        className="search-container"
        onSubmit={generateRoadmap}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="search-wrapper">
          <input 
            type="text" 
            className="search-input" 
            placeholder="What do you want to learn? (e.g. Java Microservices)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="search-button" disabled={loading || !topic.trim()}>
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <Search size={20} />
                <span>Generate</span>
              </>
            )}
          </button>
        </div>
      </motion.form>

      <AnimatePresence>
        {loading && (
          <motion.div 
            className="roadmap-container"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ minHeight: '300px' }}
          >
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="loading-shimmer" style={{ width: `${Math.random() * 30 + 70}%` }}></div>
            ))}
          </motion.div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="error-box"
          >
            {error}
          </motion.div>
        )}

        {roadmap && !loading && (
          <motion.div 
            className="roadmap-container"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="markdown-content">
              <ReactMarkdown>{roadmap}</ReactMarkdown>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
