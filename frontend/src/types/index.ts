// 用户类型
export interface User {
  socketId: string;
  nickname: string;
  joinedAt: Date;
}

// 消息类型
export interface Message {
  id: string;
  nickname: string;
  content: string;
  timestamp: Date;
  type: 'normal' | 'system';
}

// WebSocket事件类型
export type WebSocketEvent = 
  | 'connect'
  | 'disconnect'
  | 'join'
  | 'sendMessage'
  | 'userList'
  | 'systemMessage';

// 登录状态类型
export interface LoginState {
  isLoggedIn: boolean;
  nickname: string;
  error: string | null;
}

// 聊天状态类型
export interface ChatState {
  messages: Message[];
  users: User[];
  isLoading: boolean;
  error: string | null;
}