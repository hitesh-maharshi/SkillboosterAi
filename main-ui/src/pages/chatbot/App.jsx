import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../validate/context/AuthContext.jsx';

function App() {
  const { user } = useAuth();
  const userId = user?.id;
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchChats();
    }
  }, [userId]);

  const fetchChats = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`http://localhost:8083/chatapp/chatbot/${userId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setChats(data);
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  const handleSelectChat = async (chatId) => {
    if (!userId) return;
    setCurrentChatId(chatId);
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8083/chatapp/getchats/${chatId}/${userId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setCurrentChatId(uuidv4());
    setMessages([]);
  };

  const onSendMessage = async (prompt) => {
    if (!prompt.trim()) return;

    const isNewChat = !currentChatId;
    const chatId = isNewChat ? prompt.trim().substring(0, 40) : currentChatId;
    
    if (isNewChat) {
      setCurrentChatId(chatId);
    }



    // Add user message to UI immediately
    const userMessage = { 
      role: 'USER', 
      content: prompt
    };
    setMessages((prev) => [...prev, userMessage]);

    // Prepare AI message placeholder
    const aiMessage = { role: 'ASSISTANT', content: '' };
    setMessages((prev) => [...prev, aiMessage]);

    setIsLoading(true);

    try {        //it make into bckend for making cros

      const response = await fetch('http://localhost:8083/chatapp/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ chatId, prompt }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.text();
      
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { 
          role: 'ASSISTANT', 
          content: data 
        };
        return newMessages;
      });
      
      // Refresh chats list to show the new/updated chat
      fetchChats();

    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        chats={chats} 
        currentChatId={currentChatId} 
        onSelectChat={handleSelectChat} 
        onNewChat={handleNewChat} 
      />
      <ChatWindow 
        messages={messages} 
        onSendMessage={onSendMessage} 
        isLoading={isLoading}
      />
    </div>
  );
}

export default App;
