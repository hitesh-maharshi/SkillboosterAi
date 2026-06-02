import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, PlaySquare, BookOpen, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('topic'); // 'topic' or 'youtube'
  const [topic, setTopic] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const generateTopicNotes = async () => {
    if (!topic) return;
    setLoading(true);
    setNotes('');
    try {
      const response = await fetch('http://localhost:8083/note/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ topic, level }),
      });
      const data = await response.json();
      if (data.success) {
        setNotes(data.response);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate notes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateYoutubeNotes = async () => {
    if (!youtubeUrl) return;
    setLoading(true);
    setNotes('');
    try {
      const response = await fetch('http://localhost:8083/note/generate-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ youtube_url: youtubeUrl }),
      });
      const data = await response.json();
      if (data.notes) {
        setNotes(data.notes);
      } else {
        alert(data.detail || 'Could not fetch transcript');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate notes from YouTube.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(notes);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="notes-page-container">
      <div className="notes-page-header">
        <Sparkles className="header-icon" size={28} />
        <h2>AI Smart Notes</h2>
      </div>
      <p className="notes-page-desc">
        Generate detailed study guides from topics or YouTube video transcripts.
      </p>

      <div className="glass-card">
          <div className="tabs">
            <button 
              className={`tab-btn ${activeTab === 'topic' ? 'active' : ''}`}
              onClick={() => { setActiveTab('topic'); setNotes(''); }}
            >
              <BookOpen size={18} style={{ marginRight: '8px' }} />
              Topic to Notes
            </button>
            <button 
              className={`tab-btn ${activeTab === 'youtube' ? 'active' : ''}`}
              onClick={() => { setActiveTab('youtube'); setNotes(''); }}
            >
              <PlaySquare size={18} style={{ marginRight: '8px' }} />
              YouTube to Notes
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'topic' ? (
              <motion.div
                key="topic"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="input-group">
                  <label>What do you want to learn?</label>
                  <input 
                    type="text" 
                    placeholder="e.g. React Hooks, Quantum Computing, etc."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label>Complexity Level</label>
                  <select 
                    value={level} 
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <button 
                  className="btn-generate" 
                  onClick={generateTopicNotes}
                  disabled={loading || !topic}
                >
                  {loading ? <div className="spinner" /> : <Sparkles size={20} />}
                  {loading ? 'Generating...' : 'Create Study Notes'}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="youtube"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="input-group">
                  <label>YouTube Video URL</label>
                  <input 
                    type="text" 
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                  />
                </div>
                <button 
                  className="btn-generate" 
                  onClick={generateYoutubeNotes}
                  disabled={loading || !youtubeUrl}
                >
                  {loading ? <div className="spinner" /> : <PlaySquare size={20} />}
                  {loading ? 'Summarizing...' : 'Summarize Video'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {notes && (
          <motion.div 
            className="result-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>Generated Resources</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={copyToClipboard} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: '500', transition: 'var(--transition)' }}>
                    {copied ? <Check size={18} color="var(--success)" /> : <Copy size={18} />}
                    {copied ? <span style={{ color: 'var(--success)' }}>Copied</span> : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="notes-container">
                <ReactMarkdown>{notes}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}
    </div>
  );
}

export default App;
