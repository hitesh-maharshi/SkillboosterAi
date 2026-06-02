import React from 'react';
import { Plus, MessageSquare, User, Settings, LogOut } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ chats, currentChatId, onSelectChat, onNewChat }) => {
  return (
    <div className="sidebar">
      <button className="new-chat-btn" onClick={onNewChat}>
        <Plus size={18} />
        New Chat
      </button>

      <div className="chats-history">
        <div className="history-label">Recent Chats</div>
        {chats.length === 0 ? (
          <div className="empty-history">No history yet</div>
        ) : (
          chats.map((chat) => (
            <div 
              key={chat.chatId} 
              className={`chat-item ${currentChatId === chat.chatId ? 'active' : ''}`}
              onClick={() => onSelectChat(chat.chatId)}
            >
              <MessageSquare size={16} />
              <span className="chat-title">{chat.chatId}</span>
            </div>
          ))
        )}
      </div>

      
    </div>
  );
};

export default Sidebar;
