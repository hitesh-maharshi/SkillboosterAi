import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Mic, 
  Play, 
  AlertCircle, 
  BarChart3, 
  User, 
  Briefcase, 
  Trophy,
  Loader2,
  ChevronRight,
  Search,
  CheckCircle2,
  MessageSquare,
  PhoneOff,
  Signal,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

const SetupView = ({ 
  formData, 
  setFormData, 
  handleStartInterview, 
  handleDiscoverRoles, 
  isSearchingRoles, 
  suggestedRoles 
}) => {
  const isTopicValidated = suggestedRoles.length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
      className="setup-container"
    >
      <div className="glass-card">
        <div className="card-header">
          <div className="icon-box pulse">
            <Mic size={40} color="#fff" />
          </div>
          <h1>AI Interviewer</h1>
          <p>Master your craft with intelligent mock sessions.</p>
        </div>

        <div className="form-content">
          {/* STEP 1 */}
          <div className="input-group">
            <label><Search size={16} /> STEP 1: DEFINE TOPIC</label>
            <div className="topic-input-wrapper">
              <div className="relative-input">
                <input 
                  type="text" 
                  placeholder="e.g. React, Python, System Design" 
                  value={formData.topic}
                  onChange={(e) => setFormData({...formData, topic: e.target.value})}
                  className={isTopicValidated ? 'validated' : ''}
                />
                {isTopicValidated && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="input-icon-success">
                    <CheckCircle2 size={20} color="var(--success)" />
                  </motion.div>
                )}
              </div>
              <button 
                type="button"
                className="discover-btn" 
                onClick={handleDiscoverRoles}
                disabled={!formData.topic || isSearchingRoles}
              >
                {isSearchingRoles ? <Loader2 size={18} className="spin" /> : <ChevronRight size={18} />}
                {isTopicValidated ? 'Refresh' : 'Validate'}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {isTopicValidated && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="step-2-content"
              >
                <div style={{ margin: '24px 0', borderTop: '1px solid var(--glass-border)' }} />
                
                {/* ROLE SELECTION */}
                <div className="input-group">
                  <label><Briefcase size={16} /> STEP 2: SELECT ROLE</label>
                  <div className="roles-grid">
                    {suggestedRoles.slice(0, 6).map((role, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`role-chip ${formData.role === role ? 'active' : ''}`}
                        onClick={() => setFormData({ ...formData, role })}
                      >
                        {role}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="input-group" style={{ marginTop: '24px' }}>
                  <label><User size={16} /> OR ENTER A CUSTOM ROLE</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Full Stack Developer, Data Scientist" 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  />
                </div>

                <div className="input-group" style={{ marginTop: '24px' }}>
                  <label><BarChart3 size={16} /> EXPERIENCE LEVEL</label>
                  <select 
                    value={formData.level}
                    onChange={(e) => setFormData({...formData, level: e.target.value})}
                  >
                    <option>Entry Level</option>
                    <option>Intermediate</option>
                    <option>Senior</option>
                    <option>Lead Engineer</option>
                  </select>
                </div>

                <motion.button 
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="glow-btn full-width" 
                  style={{ marginTop: '32px' }}
                  onClick={handleStartInterview}
                  disabled={!formData.role}
                >
                  Start Session <Play size={20} fill="currentColor" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

const ActiveView = ({ questions, currentQuestionIdx, timer, onLeave, formData, onSubmitAnswer, isListening, videoRef }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.5 }}
    className="active-container"
  >
    <div className="interview-grid">
      {/* AI Interviewer Side */}
      <div className="video-card ai-side">
        <div className="video-overlay-top">
          <span className="live-tag">AI INTERVIEWER</span>
        </div>
        <img src="/assets/interviewer_v2.png" alt="Interviewer" className="video-content" />
        <div className="status-indicator">
          <div className={`status-dot ${!isListening ? 'speaking' : ''}`}></div>
          <span>{!isListening ? 'Speaking...' : 'Listening...'}</span>
        </div>
      </div>

      {/* User Camera Side */}
      <div className="video-card user-side">
        <div className="video-overlay-top">
          <span className="live-tag user">CANDIDATE (LIVE)</span>
        </div>
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="video-content user-video" 
          style={{ transform: 'scaleX(-1)' }}
        />
        <div className="pip-controls">
          <Signal size={16} color="var(--success)" />
          <span className="timer-overlay-new">{timer.split('h')[1]}</span>
        </div>
      </div>
    </div>

    {/* Controls & Question Panel */}
    <div className="bottom-bar">
      <div className="question-display">
        <span className="q-label">Current Question</span>
        <p className="q-text">
          {questions.length > 0 ? questions[currentQuestionIdx] : "Preparing your question..."}
        </p>
      </div>
      
      <div className="action-panel">
        <button 
          className={`mic-btn ${isListening ? 'active' : ''}`}
          onClick={onSubmitAnswer}
        >
          {isListening ? <CheckCircle2 size={24} /> : <Mic size={24} />}
          <span>{isListening ? 'Submit Answer' : 'Start Answer'}</span>
        </button>
        
        <div className="secondary-actions">
          <button className="icon-btn-small" onClick={() => window.speechSynthesis.speak(new SpeechSynthesisUtterance(questions[currentQuestionIdx]))}>
            <Volume2 size={20} />
          </button>
          <button className="icon-btn-small exit" onClick={onLeave}>
            <PhoneOff size={20} />
          </button>
        </div>
      </div>
    </div>
  </motion.div>
);

const ResultView = ({ interviewResult, onReset }) => {
  const data = typeof interviewResult === 'string' ? { feedback: interviewResult } : interviewResult;
  const score = data?.score || 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="result-container"
    >
      <div className="glass-card result-card">
        <div className="result-header">
          <div className="score-circle">
            <span className="score-value">{score}</span>
            <span className="score-total">/10</span>
          </div>
          <h1>Performance Review</h1>
          <p className="feedback-tagline">Comprehensive AI Evaluation</p>
        </div>

        <div className="result-body">
          <div className="metrics-grid">
            <div className="metric-box strengths">
              <h3><Trophy size={20} /> Key Strengths</h3>
              <ul>
                {data?.strengths?.map((s, i) => <li key={i}>{s}</li>) || <li>Analytical thinking</li>}
              </ul>
            </div>
            <div className="metric-box weaknesses">
              <h3><AlertCircle size={20} /> Areas for Improvement</h3>
              <ul>
                {data?.weaknesses?.map((w, i) => <li key={i}>{w}</li>) || <li>Deep technical dive</li>}
              </ul>
            </div>
          </div>

          <div className="feedback-section">
            <h3><MessageSquare size={20} /> HR Feedback</h3>
            <p>{data?.feedback || "Great performance overall. Focus on refining your system design explanations."}</p>
          </div>
          
          <button type="button" className="glow-btn" onClick={onReset} style={{ margin: '0 auto' }}>
            Try Another Topic <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const App = () => {
  const [view, setView] = useState('setup');
  const [formData, setFormData] = useState({
    topic: '',
    role: '',
    level: 'Intermediate',
    id: 'user_' + Math.random().toString(36).substr(2, 9)
  });
  const [interviewResult, setInterviewResult] = useState(null);
  const [suggestedRoles, setSuggestedRoles] = useState([]);
  const [isSearchingRoles, setIsSearchingRoles] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  const videoRef = React.useRef(null);

  useEffect(() => {
    let stream = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    };

    if (view === 'active') {
      startCamera();
    } else {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [view]);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (view === 'active') {
        const url = '/leave';
        const data = JSON.stringify(formData);
        const blob = new Blob([data], { type: 'application/json' });
        navigator.sendBeacon(url, blob);
        
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [view, formData]);

  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition 
    ? new (window.SpeechRecognition || window.webkitSpeechRecognition)() 
    : null;

  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);

  if (recognition) {
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const result = event.results[current][0].transcript;
      setTranscript(result);
    };

    recognition.onend = () => {
      if (isListening) recognition.start();
    };
  }

  const startListening = async () => {
    setTranscript('');
    setIsListening(true);
    recognition?.start();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      let chunks = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        console.log("📁 MediaRecorder: Audio blob created", audioBlob);
        setAudioChunks([]);
      };

      recorder.start();
      setMediaRecorder(recorder);
    } catch (err) {
      console.error("❌ MediaRecorder Error:", err);
    }
  };

  const stopListening = () => {
    setIsListening(false);
    recognition?.stop();
    
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  };

  const speak = (text, callback) => {
    console.log("🗣️ AI speaking:", text);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      console.log("✅ Speech finished");
      if (callback) callback();
    };
    utterance.onerror = (e) => {
      console.error("❌ Speech error:", e);
      if (callback) callback();
    };
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    let interval = null;
    if (view === 'active') {
      interval = setInterval(() => {
        setSeconds(seconds => seconds + 1);
      }, 1000);
    } else {
      setSeconds(0);
      if (interval) clearInterval(interval);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [view]);

  useEffect(() => {
    if (view === 'active' && questions.length > 0) {
      const currentQ = questions[currentQuestionIdx];
      speak(currentQ, () => {
        setTimeout(startListening, 500);
      });
    }
  }, [view, currentQuestionIdx, questions]);

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}h${mins.toString().padStart(2, '0')}m${secs.toString().padStart(2, '0')}s`;
  };

  const handleDiscoverRoles = async () => {
    if (!formData.topic) return;
    setIsSearchingRoles(true);
    try {
      const response = await axios.post('http://localhost:8083/mock/user', { topic: formData.topic, role: '', level: '', id: '' });
      const rolesArray = response.data.response.split('\n')
        .map(role => role.replace(/^\d+[\).\-\s]*/, '').trim())
        .filter(role => role.length > 0 && role.length < 50);
      setSuggestedRoles(rolesArray);
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setIsSearchingRoles(false);
    }
  };

  const handleStartInterview = async () => {
    setView('active');
    try {
      const startResponse = await axios.post('http://localhost:8083/mock/start-interview', formData);
      setQuestions(startResponse.data.questions);
      setCurrentQuestionIdx(0);
    } catch (error) {
      console.error('Interview Error:', error);
      setView('setup');
    }
  };

  const handleSubmitAnswer = async () => {
    if (!isListening) {
      startListening();
      return;
    }
    
    const finalAnswer = transcript.trim() || "No answer provided";
    stopListening();
    
    try {
      const currentQ = questions[currentQuestionIdx];
      const response = await axios.post('http://localhost:8083/mock/submit-answer', {
        user: formData,
        question: currentQ,
        answer: finalAnswer,
        question_count: currentQuestionIdx + 1
      });

      let updatedQuestions = questions;
      if (response.data.follow_ups && response.data.follow_ups.length > 0) {
        updatedQuestions = [...questions];
        updatedQuestions.splice(currentQuestionIdx + 1, 0, ...response.data.follow_ups);
        setQuestions(updatedQuestions);
      }

      if (currentQuestionIdx + 1 < updatedQuestions.length) {
        setCurrentQuestionIdx(prev => prev + 1);
      } else {
        const scoreResponse = await axios.post('http://localhost:8083/mock/get-score', formData);
        setInterviewResult(scoreResponse.data.response);
        setView('result');
      }
    } catch (error) {
      console.error('❌ Submit Answer Error:', error);
    }
  };

  return (
    <div className="app-wrapper">
      <AnimatePresence mode="wait">
        {view === 'setup' && (
          <SetupView 
            key="setup"
            formData={formData}
            setFormData={setFormData}
            handleStartInterview={handleStartInterview}
            handleDiscoverRoles={handleDiscoverRoles}
            isSearchingRoles={isSearchingRoles}
            suggestedRoles={suggestedRoles}
          />
        )}
        {view === 'active' && (
          <ActiveView 
            key="active"
            questions={questions}
            currentQuestionIdx={currentQuestionIdx}
            timer={formatTime(seconds)}
            formData={formData}
            isListening={isListening}
            onSubmitAnswer={handleSubmitAnswer}
            videoRef={videoRef}
            onLeave={async () => {
              try {
                const response = await axios.post('http://localhost:8083/mock/leave', formData);
                setInterviewResult(response.data.response);
                setView('result');
              } catch (error) {
                console.error("Error during leave:", error);
                setView('setup');
              } finally {
                window.speechSynthesis.cancel();
                stopListening();
              }
            }}
          />
        )}
        {view === 'result' && (
          <ResultView 
            key="result"
            interviewResult={interviewResult}
            onReset={() => {
              setSuggestedRoles([]);
              setView('setup');
            }}
          />
        )}
      </AnimatePresence>
      
      {view === 'active' && isListening && transcript && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ position: 'fixed', bottom: '150px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(15, 23, 42, 0.9)', padding: '12px 24px', borderRadius: '24px', color: 'var(--text-primary)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '16px', backdropFilter: 'blur(10px)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Mic size={16} color="var(--success)" className="pulse" />
            <span style={{ fontStyle: 'italic', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{transcript}</span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default App;
