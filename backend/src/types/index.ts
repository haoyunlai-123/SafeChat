// 用户数据结构
export interface User {
  socketId: string; // Socket 连接 ID
  nickname: string; // 用户昵称
  joinedAt: Date;   // 加入时间
}

// 消息数据结构
export interface Message {
  id: string;       // 消息 ID
  nickname: string; // 发送者昵称
  content: string;  // 消息内容
  timestamp: Date;  // 发送时间
  type: 'normal' | 'system'; // 消息类型（普通/系统）
}

// 敏感词 Trie 树结构
export interface TrieNode {
  isEnd: boolean;              // 是否为敏感词结束
  children: Record<string, TrieNode>; // 子节点
}

// WebSocket 事件类型
export type WebSocketEvent = 
  | 'connect'
  | 'disconnect'
  | 'join'
  | 'sendMessage'
  | 'userList'
  | 'systemMessage'
  | 'history'
  | 'error';

// 加入事件数据
export interface JoinEventData {
  nickname: string;
}

// 发送消息事件数据
export interface SendMessageEventData {
  content: string;
}

// 敏感词响应数据
export interface SensitiveWordResponse {
  words: string[];
  total: number;
}

// 错误响应数据
export interface ErrorResponse {
  error: string;
  code: number;
}