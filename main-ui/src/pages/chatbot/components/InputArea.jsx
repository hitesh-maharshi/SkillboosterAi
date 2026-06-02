import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import './InputArea.css';

const InputArea = ({ onSendMessage, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSendMessage(prompt);
      setPrompt('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [prompt]);

  return (
    <div className="input-area-container">
      <form className="input-form" onSubmit={handleSubmit}>
        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            rows="1"
            placeholder="Message Chatbot..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className={`send-btn ${!prompt.trim() || isLoading ? 'disabled' : ''}`}
            disabled={!prompt.trim() || isLoading}
          >
            <Send size={18} />
          </button>
        </div>
        <div className="input-footer">
          Chatbot can make mistakes. Check important info.
        </div>
      </form>
    </div>
  );
};

export default InputArea;
