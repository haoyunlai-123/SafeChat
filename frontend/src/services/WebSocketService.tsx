import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message, User } from '../types';

interface WebSocketContextType {
  socket: Socket | null;
  connect: (nickname: string) => void;
  disconnect: () => void;
  sendMessage: (content: string) => void;
  messages: Message[];
  users: User[];
  isConnected: boolean;
  error: string | null;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = (nickname: string) => {
    try {
      const newSocket = io('http://localhost:5000', {
        transports: ['websocket'],
      });

      newSocket.on('connect', () => {
        console.log('Connected to WebSocket server');
        setIsConnected(true);
        newSocket.emit('join', { nickname });
      });

      // 接收历史消息
      newSocket.on('history', (historyMessages: Message[]) => {
        setMessages(historyMessages);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from WebSocket server');
        setIsConnected(false);
      });

      newSocket.on('systemMessage', (message: Message) => {
        setMessages(prev => [...prev, message]);
      });

      newSocket.on('userList', (userList: User[]) => {
        setUsers(userList);
      });

      newSocket.on('sendMessage', (message: Message) => {
        setMessages(prev => [...prev, message]);
      });

      newSocket.on('error', (err: any) => {
        console.error('WebSocket error:', err);
        setError(err.message || 'WebSocket connection error');
      });

      setSocket(newSocket);
    } catch (err) {
      console.error('Failed to connect to WebSocket server:', err);
      setError('Failed to connect to server');
    }
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
      setMessages([]);
      setUsers([]);
    }
  };

  const sendMessage = (content: string) => {
    if (socket && isConnected) {
      socket.emit('sendMessage', { content });
    }
  };

  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [socket]);

  const value = {
    socket,
    connect,
    disconnect,
    sendMessage,
    messages,
    users,
    isConnected,
    error,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};