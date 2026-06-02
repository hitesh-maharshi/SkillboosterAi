import React, { useEffect, useRef } from 'react';
import Message from './Message';
import InputArea from './InputArea';
import './ChatWindow.css';

const ChatWindow = ({ messages, onSendMessage, isLoading }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chat-window">
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="welcome-screen">
            <h1>How can I help you today?</h1>
            <p>Start a conversation with your AI assistant.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <Message 
              key={index} 
              role={msg.role} 
              content={msg.content} 
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <InputArea onSendMessage={onSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default ChatWindow;
