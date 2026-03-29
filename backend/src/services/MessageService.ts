import { Message } from '../types';
import { v4 as uuidv4 } from 'uuid';

class MessageService {
  private messages: Message[];
  private maxMessages: number;

  constructor(maxMessages: number = 100) {
    this.messages = [];
    this.maxMessages = maxMessages;
  }

  /**
   * 添加消息
   */
  addMessage(nickname: string, content: string, type: 'normal' | 'system' = 'normal'): Message {
    const message: Message = {
      id: uuidv4(),
      nickname,
      content,
      timestamp: new Date(),
      type
    };

    this.messages.push(message);
    
    // 控制消息数量
    if (this.messages.length > this.maxMessages) {
      this.messages.shift();
    }

    return message;
  }

  /**
   * 获取历史消息
   */
  getHistoryMessages(limit: number = 50): Message[] {
    return this.messages.slice(-limit);
  }

  /**
   * 获取所有消息
   */
  getAllMessages(): Message[] {
    return this.messages;
  }

  /**
   * 清空消息
   */
  clearMessages(): void {
    this.messages = [];
  }

  /**
   * 获取消息数量
   */
  getMessageCount(): number {
    return this.messages.length;
  }
}

export default new MessageService();