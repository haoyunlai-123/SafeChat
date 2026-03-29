import { User } from '../types';

class UserService {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map<string, User>();
  }

  /**
   * 添加用户
   */
  addUser(socketId: string, nickname: string): User {
    const user: User = {
      socketId,
      nickname,
      joinedAt: new Date()
    };
    this.users.set(socketId, user);
    return user;
  }

  /**
   * 移除用户
   */
  removeUser(socketId: string): User | undefined {
    const user = this.users.get(socketId);
    this.users.delete(socketId);
    return user;
  }

  /**
   * 获取用户
   */
  getUser(socketId: string): User | undefined {
    return this.users.get(socketId);
  }

  /**
   * 检查昵称是否已存在
   */
  isNicknameExists(nickname: string): boolean {
    const lowerNickname = nickname.toLowerCase();
    for (const user of this.users.values()) {
      if (user.nickname.toLowerCase() === lowerNickname) {
        return true;
      }
    }
    return false;
  }

  /**
   * 获取所有在线用户
   */
  getOnlineUsers(): User[] {
    return Array.from(this.users.values());
  }

  /**
   * 获取在线用户数量
   */
  getOnlineUserCount(): number {
    return this.users.size;
  }

  /**
   * 清空所有用户
   */
  clearUsers(): void {
    this.users.clear();
  }
}

export default new UserService();