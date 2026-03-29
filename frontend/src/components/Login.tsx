import React, { useState, useRef, useEffect } from 'react';
import styled from '@emotion/styled';
import { useWebSocket } from '../services/WebSocketService';

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  background-color: #f5f5f5;
`;

const LoginForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
  max-width: 400px;
  padding: 30px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  text-align: center;
  color: #333;
  margin-bottom: 10px;
`;

const Input = styled.input`
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  &:focus {
    outline: none;
    border-color: #646cff;
    box-shadow: 0 0 0 2px rgba(100, 108, 255, 0.2);
  }
  &.error {
    border-color: #ef4444;
  }
`;

const Button = styled.button`
  padding: 12px;
  background-color: #646cff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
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

const ErrorMessage = styled.div`
  color: #ef4444;
  font-size: 14px;
  text-align: center;
  min-height: 20px;
`;

interface LoginProps {
  onLoginSuccess: (nickname: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const { connect, isConnected, error: wsError } = useWebSocket();
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动聚焦输入框
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // 监听WebSocket错误
  useEffect(() => {
    if (wsError) {
      setError(wsError);
    }
  }, [wsError]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nickname.trim()) {
      setError('昵称不能为空');
      inputRef.current?.focus();
      return;
    }

    setError('');
    connect(nickname.trim());
    onLoginSuccess(nickname.trim());
  };

  return (
    <LoginContainer>
      <LoginForm onSubmit={handleSubmit}>
        <Title>SafeChat</Title>
        <h3>智能消息审核聊天室</h3>
        <Input
          ref={inputRef}
          type="text"
          placeholder="请输入昵称"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          disabled={isConnected}
          className={error ? 'error' : ''}
          autoFocus
        />
        <ErrorMessage>{error}</ErrorMessage>
        <Button type="submit" disabled={isConnected || !nickname.trim()}>
          {isConnected ? '连接中...' : '进入聊天室'}
        </Button>
      </LoginForm>
    </LoginContainer>
  );
};

export default Login;