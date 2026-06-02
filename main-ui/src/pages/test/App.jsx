import React, { useState } from 'react';
import axios from 'axios';
import './App.css';
import { motion, AnimatePresence } from 'framer-motion';

import { 
  BrainCircuit, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Loader2, 
  RefreshCcw,
  Trophy
} from 'lucide-react';

const App = () => {
  const [step, setStep] = useState('topic'); // 'topic', 'quiz', 'result'
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const generateTest = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('http://localhost:8083/test/generate', topic, {
        headers: { 'Content-Type': 'text/plain' }
      });
      setQuestions(response.data);
      setStep('quiz');
    } catch (err) {
      setError(err.response?.data || 'Failed to generate test. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitTest = async () => {
    // Map answers object to ordered list of answers matching questions order
    const answerList = questions.map((_, index) => answers[index] || "");
    
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post('http://localhost:8083/test/submit', answerList);
      setResults(response.data);
      setStep('result');
    } catch (err) {
      setError(err.response?.data || 'Failed to submit test.');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (qIndex, option) => {
    // Extract the label (A, B, C, D) from the option text
    const labelMatch = option.match(/^\(([A-D])\)/);
    const label = labelMatch ? labelMatch[0] : option;
    
    setAnswers(prev => ({
      ...prev,
      [qIndex]: label
    }));
  };

  const downloadPdf = () => {
    window.open('http://localhost:8083/test/pdf', '_blank');
  };

  const resetTest = () => {
    setStep('topic');
    setTopic('');
    setQuestions([]);
    setAnswers({});
    setResults(null);
  };

  return (
    <div className="test-page-container">
      <div className="test-page-header">
        <BrainCircuit className="header-icon" size={24} />
        <h2>AI Skill Test</h2>
      </div>
      <p className="test-page-desc">Enter any topic and let AI generate a customized test to assess your technical expertise.</p>

      <AnimatePresence mode="wait">
        
        {/* STEP 1: TOPIC INPUT */}
        {step === 'topic' && (
          <motion.div 
            key="topic"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card"
          >

            <div className="input-group">
              <label>What do you want to be tested on?</label>
              <input 
                type="text" 
                className="input-control" 
                placeholder="e.g. Quantum Physics, Java Programming, World History..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && generateTest()}
              />
            </div>

            {error && (
              <div style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              onClick={generateTest}
              disabled={loading || !topic}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />}
              {loading ? 'Generating Test...' : 'Generate Test'}
            </button>
          </motion.div>
        )}

        {/* STEP 2: QUIZ INTERFACE */}
        {step === 'quiz' && (
          <motion.div 
            key="quiz"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.5rem' }}>Topic: <span style={{ color: 'var(--accent-tertiary)' }}>{topic}</span></h2>
              <div className="badge badge-info">{questions.length} Questions</div>
            </div>

            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }}
              ></div>
            </div>

            {questions.map((q, qIndex) => (
              <div key={qIndex} className="question-card">
                <h3 style={{ marginBottom: '1rem', fontWeight: '500' }}>
                  {qIndex + 1}. {q.question}
                </h3>
                <div className="options-grid">
                  {q.options.map((option, oIndex) => (
                    <div key={oIndex} className="option-item">
                      <input 
                        type="radio" 
                        id={`q${qIndex}o${oIndex}`} 
                        name={`q${qIndex}`} 
                        onChange={() => handleOptionChange(qIndex, option)}
                        checked={answers[qIndex] === (option.match(/^\(([A-D])\)/)?.[0] || option)}
                      />
                      <label htmlFor={`q${qIndex}o${oIndex}`} className="option-label">
                        {option}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem', position: 'sticky', bottom: '2rem', padding: '1rem', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(10px)', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
              <button className="btn btn-secondary" onClick={resetTest}>Cancel</button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                onClick={submitTest}
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
                {loading ? 'Submitting...' : 'Submit Final Answers'}
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: RESULTS */}
        {step === 'result' && results && (
          <motion.div 
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card"
          >
            <div className="result-header">
              <Trophy size={64} style={{ color: '#fbbf24', marginBottom: '1rem' }} />
              <div className="score-display">
                {results.filter(r => r.userAnswer === r.correctAnswer).length} / {results.length}
              </div>
              <h2>Quiz Completed!</h2>
              <p style={{ color: 'var(--text-muted)' }}>Topic: {topic}</p>
            </div>

            <div style={{ margin: '2rem 0' }}>
              <button 
                className="btn btn-primary" 
                style={{ width: '100%', marginBottom: '1rem' }}
                onClick={downloadPdf}
              >
                <Download size={18} />
                Download Result PDF
              </button>
              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={resetTest}>
                <RefreshCcw size={18} />
                Take Another Test
              </button>
            </div>

            <div style={{ marginTop: '3rem' }}>
              <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Review Answers</h3>
              {results.map((res, index) => (
                <div key={index} style={{ marginBottom: '1.5rem', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', borderLeft: `4px solid ${res.userAnswer === res.correctAnswer ? 'var(--success)' : 'var(--error)'}` }}>
                  <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>{index + 1}. {res.question}</p>
                  <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Your Answer: </span>
                      <span style={{ color: res.userAnswer === res.correctAnswer ? 'var(--success)' : 'var(--error)' }}>
                        {res.userAnswer || 'Skipped'}
                      </span>
                    </div>
                    {res.userAnswer !== res.correctAnswer && (
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Correct: </span>
                        <span style={{ color: 'var(--success)' }}>{res.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

      </AnimatePresence>
      
      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default App;
