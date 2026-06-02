import React, { useState } from 'react';
import { Routes, Route, Link, useLocation, Navigate, Outlet } from 'react-router-dom';
import { MessageSquare, Video, FileText, Map, CheckSquare, Sparkles, ChevronLeft, ChevronRight, LogIn, LogOut, Shield, Zap, Target, Book } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from './pages/validate/context/AuthContext.jsx';

import ChatbotApp from './pages/chatbot/App.jsx';
import MockInterviewApp from './pages/mockinterview/App.jsx';
import NotesApp from './pages/notes/App.jsx';
import RoadmapApp from './pages/roadmap/App.jsx';
import TestApp from './pages/test/App.jsx';

import Login from './pages/validate/components/Login.jsx';
import Signup from './pages/validate/components/Signup.jsx';
import VerifyOtp from './pages/validate/components/VerifyOtp.jsx';
import AdminPortal from './pages/admin/AdminPortal.jsx';

import './App.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-primary">
        <div className="loader-spin" style={{ width: '40px', height: '40px', borderColor: 'var(--accent-glow)', borderTopColor: 'var(--accent-primary)' }}></div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-primary">
        <div className="loader-spin" style={{ width: '40px', height: '40px', borderColor: 'var(--accent-glow)', borderTopColor: 'var(--accent-primary)' }}></div>
      </div>
    );
  }
  return !user ? children : <Navigate to="/dashboard" />;
};

function DashboardLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'AI Chatbot', path: '/chatbot', icon: <MessageSquare size={20} />, desc: 'Intelligent conversational assistant' },
    { name: 'Mock Interview', path: '/mockinterview', icon: <Video size={20} />, desc: 'Practice interviews with AI' },
    { name: 'Smart Notes', path: '/notes', icon: <FileText size={20} />, desc: 'Generate notes from videos' },
    { name: 'Career Roadmap', path: '/roadmap', icon: <Map size={20} />, desc: 'Personalized learning paths' },
    { name: 'Skill Test', path: '/test', icon: <CheckSquare size={20} />, desc: 'Evaluate your technical skills' },
  ];

  if (user?.role === 'ROLE_ADMIN') {
    navItems.push({ 
      name: 'Admin Portal', 
      path: '/admin', 
      icon: <Shield size={20} />, 
      desc: 'Manage users and platform databases' 
    });
  }

  return (
    <div className="flex h-screen bg-gradient-premium overflow-hidden">
      
      {/* Abstract Background Blobs */}
      <div className="blob bg-indigo-600/20 w-96 h-96 top-[-10%] left-[-10%]"></div>
      <div className="blob bg-purple-600/20 w-96 h-96 bottom-[-10%] right-[-10%]" style={{ animationDelay: '2s' }}></div>

      {/* Sidebar - Glassmorphism */}
      <motion.aside 
        initial={{ width: 280 }}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="relative z-20 flex flex-col bg-[#0f111a]/80 backdrop-blur-2xl border-r border-white/5 h-full shadow-[4px_0_24px_rgba(0,0,0,0.5)]"
      >
        <div className="p-6 flex items-center justify-between border-b border-white/5 h-20">
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 overflow-hidden"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <Sparkles className="text-white" size={18} />
                </div>
                <h1 className="text-xl font-bold text-white tracking-tight whitespace-nowrap">
                  SkillBoosterAI
                </h1>
              </motion.div>
            )}
          </AnimatePresence>
          
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            {isSidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-1 mt-2">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className="group relative flex items-center p-3 rounded-xl transition-all duration-300 outline-none"
                title={!isSidebarOpen ? item.name : ""}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavBg"
                    className="absolute inset-0 bg-indigo-500/15 rounded-xl border border-indigo-500/30 shadow-[inset_0_0_12px_rgba(99,102,241,0.2)]"
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                
                <div className="absolute inset-0 bg-white/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className={`relative z-10 flex items-center gap-4 ${isActive ? 'text-indigo-400' : 'text-gray-400 group-hover:text-gray-200'}`}>
                  <div className={`p-2 rounded-lg transition-colors ${isActive ? 'bg-indigo-500/20 text-indigo-300' : 'text-gray-400 group-hover:text-gray-300'}`}>
                    {item.icon}
                  </div>
                  <AnimatePresence>
                    {isSidebarOpen && (
                      <motion.div 
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className="flex flex-col overflow-hidden whitespace-nowrap"
                      >
                        <span className={`font-medium ${isActive ? 'text-white' : ''}`}>{item.name}</span>
                        <span className="text-[10px] text-gray-500 truncate">{item.desc}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* Active Indicator Line */}
                {isActive && (
                   <motion.div 
                     layoutId="activeIndicator"
                     className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.8)]"
                   />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-white/5">
           <div className={`flex items-center gap-3 p-3 rounded-xl bg-black/20 border border-white/5 transition-all ${!isSidebarOpen ? 'justify-center' : ''}`}>
              {user ? (
                <>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg shrink-0 relative">
                    {user.email ? user.email[0].toUpperCase() : 'U'}
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#12121a] rounded-full"></div>
                  </div>
                  {isSidebarOpen && (
                    <div className="overflow-hidden flex-1">
                      <p className="text-sm font-semibold text-white truncate">{user.email || 'User'}</p>
                      <button onClick={logout} className="text-xs text-gray-400 hover:text-red-400 transition-colors truncate flex items-center gap-1.5 mt-1">
                        <LogOut size={12} /> Log Out
                      </button>
                    </div>
                  )}
                </>
              ) : null}
           </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 overflow-hidden flex flex-col bg-[#050508]/40">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#0a0a0f] to-transparent z-10 pointer-events-none opacity-80"></div>
        
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 lg:p-10 scroll-smooth">
          <Outlet />
        </div>
      </main>
      <ToastContainer theme="dark" position="bottom-right" toastStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '12px' }} />
    </div>
  );
}

function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-premium overflow-x-hidden relative">
      <div className="blob bg-indigo-600/20 w-[600px] h-[600px] absolute top-[-20%] left-[-10%] pointer-events-none"></div>
      <div className="blob bg-purple-600/20 w-[700px] h-[700px] absolute bottom-[-20%] right-[-10%] pointer-events-none" style={{ animationDelay: '2s' }}></div>
      <div className="blob bg-cyan-600/10 w-[500px] h-[500px] absolute top-[40%] left-[60%] pointer-events-none" style={{ animationDelay: '4s' }}></div>
      
      <header className="absolute top-0 left-0 w-full p-6 z-50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Sparkles className="text-white" size={20} />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">SkillBoosterAI</span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-5 py-2 rounded-lg text-gray-300 hover:text-white font-medium transition-colors">Log In</Link>
          <Link to="/signup" className="px-5 py-2 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-colors font-medium hidden sm:block">Sign Up</Link>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col items-center justify-center pt-20">
        <Outlet />
      </main>
      <ToastContainer theme="dark" position="bottom-right" />
    </div>
  );
}

function LandingPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 animate-slide-up flex flex-col items-center justify-center w-full min-h-[80vh]">
      <div className="text-center mb-16 relative w-full flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative inline-block mb-6"
        >
          <div className="absolute inset-0 bg-indigo-500/30 blur-[60px] rounded-full"></div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-medium mb-8 backdrop-blur-md">
            <Zap size={14} className="text-indigo-400" />
            <span>The Next Generation AI Learning Platform</span>
          </div>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-tight mb-8 leading-tight max-w-5xl"
        >
          Accelerate your career with <br/>
          <span className="text-gradient">Intelligent Tools</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto font-light mb-12 leading-relaxed"
        >
          Master new skills, ace your interviews, and chart your career path with our suite of AI-powered ecosystem designed for modern professionals.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 relative z-10"
        >
          <Link to="/signup" className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-500 hover:to-purple-500 transition-all shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_40px_rgba(168,85,247,0.5)] transform hover:-translate-y-1 flex items-center justify-center gap-2">
            Start Learning for Free <ChevronRight size={18} />
          </Link>
          <Link to="/login" className="px-8 py-4 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-colors border border-white/10 backdrop-blur-md flex items-center justify-center">
            Sign in to Workspace
          </Link>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl"
      >
        <div className="glass-card p-6 border border-white/5 hover:border-indigo-500/30 transition-colors group">
          <div className="w-12 h-12 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-4 text-indigo-400 group-hover:scale-110 transition-transform">
            <Video size={24} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">AI Mock Interviews</h3>
          <p className="text-gray-400 text-sm">Practice with a realistic AI recruiter that provides real-time feedback on your answers and body language.</p>
        </div>
        
        <div className="glass-card p-6 border border-white/5 hover:border-purple-500/30 transition-colors group">
          <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4 text-purple-400 group-hover:scale-110 transition-transform">
            <Map size={24} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Career Roadmaps</h3>
          <p className="text-gray-400 text-sm">Generate personalized step-by-step learning paths for any technology or career goal.</p>
        </div>
        
        <div className="glass-card p-6 border border-white/5 hover:border-cyan-500/30 transition-colors group">
          <div className="w-12 h-12 rounded-lg bg-cyan-500/10 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-110 transition-transform">
            <Book size={24} />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Smart Notes</h3>
          <p className="text-gray-400 text-sm">Instantly convert long YouTube videos or complex topics into structured, easy-to-read study guides.</p>
        </div>
      </motion.div>
    </div>
  );
}

function AppWrapper({ children }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass-panel rounded-[24px] overflow-hidden min-h-[85vh] relative shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/10"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>
      <div className="relative z-10 h-full">
        {children}
      </div>
    </motion.div>
  );
}

function App() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
          <Route path="/verify" element={<PublicRoute><VerifyOtp /></PublicRoute>} />
        </Route>

        {/* Protected Dashboard Routes */}
        <Route element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route path="/dashboard" element={<Navigate to="/chatbot" />} />
          <Route path="/chatbot/*" element={<AppWrapper><ChatbotApp /></AppWrapper>} />
          <Route path="/mockinterview/*" element={<AppWrapper><MockInterviewApp /></AppWrapper>} />
          <Route path="/notes/*" element={<AppWrapper><NotesApp /></AppWrapper>} />
          <Route path="/roadmap/*" element={<AppWrapper><RoadmapApp /></AppWrapper>} />
          <Route path="/test/*" element={<AppWrapper><TestApp /></AppWrapper>} />
          <Route path="/admin" element={<AppWrapper><AdminPortal /></AppWrapper>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
}

export default App;
