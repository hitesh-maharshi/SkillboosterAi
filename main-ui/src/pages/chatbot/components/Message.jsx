import React from 'react';
import { User, Bot } from 'lucide-react';
import './Message.css';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const Message = ({ role, content }) => {
  const isUser = role === 'USER';

  return (
    <motion.div 
      className={`message-wrapper ${isUser ? 'user' : 'assistant'}`}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="message-content-container">
        <div className={`avatar ${isUser ? 'user-avatar' : 'bot-avatar'}`}>
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>
        <div className="message-text">
          <div className="sender-name">{isUser ? 'You' : 'AI Assistant'}</div>
          <div className="content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <SyntaxHighlighter
                      style={vscDarkPlus}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Message;
