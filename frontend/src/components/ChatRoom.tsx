import React, { useState, useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { useWebSocket } from '../services/WebSocketService';
import Message from './Message';

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #f5f5f5;
`;

const ChatHeader = styled.div`
  background-color: #646cff;
  color: white;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const ChatTitle = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 500;
`;

const UserCount = styled.div`
  font-size: 14px;
  opacity: 0.9;
`;

const ChatBody = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
`;

const MessagesContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const MessagesList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px 0;
  background-color: white;
`;

const InputContainer = styled.div`
  padding: 16px;
  background-color: white;
  border-top: 1px solid #e2e8f0;
  display: flex;
  gap: 10px;
`;

const MessageInput = styled.input`
  flex: 1;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  font-size: 14px;
  &:focus {
    outline: none;
    border-color: #646cff;
    box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2);
  }
`;

const SendButton = styled.button`
  padding: 0 20px;
  background-color: #646cff;
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  &:hover {
    background-color: #535bf2;
  }
  &:disabled {
    background-color: #cccccc;
    cursor: not-allowed;
  }
`;

const UsersSidebar = styled.div`
  width: 200px;
  background-color: #f8fafc;
  border-left: 1px solid #e2e8f0;
  padding: 16px;
  overflow-y: auto;
`;

const UsersTitle = styled.h3`
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
`;

const UserList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const UserItem = styled.li`
  display: flex;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
  color: #334155;
`;

const UserAvatar = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
  margin-right: 8px;
`;

interface ChatRoomProps {
  currentUser: string;
  onLogout: () => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ currentUser, onLogout }) => {
  const [message, setMessage] = useState('');
  const { sendMessage, messages, users, isConnected, disconnect } = useWebSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (message.trim() && isConnected) {
      sendMessage(message.trim());
      setMessage('');
      // 发送后重新聚焦输入框
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleLogout = () => {
    disconnect();
    onLogout();
  };

  return (
    <ChatContainer>
      <ChatHeader>
        <ChatTitle>SafeChat - 智能消息审核聊天室</ChatTitle>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <UserCount>在线用户: {users.length}</UserCount>
          <button 
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid white',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            退出
          </button>
        </div>
      </ChatHeader>
      <ChatBody>
        <MessagesContainer>
          <MessagesList>
            {messages.map((msg) => (
              <Message key={msg.id} message={msg} currentUser={currentUser} />
            ))}
            <div ref={messagesEndRef} />
          </MessagesList>
          <InputContainer>
            <MessageInput
              ref={inputRef}
              type="text"
              placeholder="输入消息..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!isConnected}
              autoFocus
            />
            <SendButton
              onClick={handleSendMessage}
              disabled={!message.trim() || !isConnected}
            >
              发送
            </SendButton>
          </InputContainer>
        </MessagesContainer>
        <UsersSidebar>
          <UsersTitle>在线用户</UsersTitle>
          <UserList>
            {users.map((user) => (
              <UserItem key={user.socketId}>
                <UserAvatar>
                  {user.nickname.charAt(0).toUpperCase()}
                </UserAvatar>
                {user.nickname}
              </UserItem>
            ))}
          </UserList>
        </UsersSidebar>
      </ChatBody>
    </ChatContainer>
  );
};

export default ChatRoom;