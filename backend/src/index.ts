import express from 'express';
import { Server } from 'socket.io';
import http from 'http';
import sensitiveRoutes from './routes/sensitiveRoutes';
import userService from './services/UserService';
import messageService from './services/MessageService';
import sensitiveFilterService from './services/SensitiveFilterService';
import { JoinEventData, SendMessageEventData } from './types';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由配置
app.use('/api/sensitive', sensitiveRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// WebSocket 连接处理
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // 加入事件处理
  socket.on('join', (data: JoinEventData) => {
    try {
      const { nickname } = data;
      
      // 昵称验证
      if (!nickname || nickname.trim() === '') {
        socket.emit('error', {
          error: '昵称不能为空',
          code: 400
        });
        return;
      }

      // 检查昵称是否已存在
      if (userService.isNicknameExists(nickname)) {
        socket.emit('error', {
          error: '昵称已被使用',
          code: 409
        });
        return;
      }

      // 添加用户
      const user = userService.addUser(socket.id, nickname);
      
      // 发送历史消息
      const historyMessages = messageService.getHistoryMessages();
      socket.emit('history', historyMessages);
      
      // 发送在线用户列表
      const onlineUsers = userService.getOnlineUsers();
      io.emit('userList', onlineUsers);
      
      // 发送系统消息
      const systemMessage = messageService.addMessage('系统', `${nickname} 加入了聊天室`, 'system');
      io.emit('systemMessage', systemMessage);
      
      console.log(`${nickname} joined the chat`);
    } catch (error) {
      console.error('Join event error:', error);
      socket.emit('error', {
        error: '加入聊天室失败',
        code: 500
      });
    }
  });

  // 发送消息事件处理
  socket.on('sendMessage', (data: SendMessageEventData) => {
    try {
      const user = userService.getUser(socket.id);
      
      if (!user) {
        socket.emit('error', {
          error: '用户未登录',
          code: 401
        });
        return;
      }

      const { content } = data;
      
      if (!content || content.trim() === '') {
        socket.emit('error', {
          error: '消息内容不能为空',
          code: 400
        });
        return;
      }

      // 敏感词过滤
      const filteredContent = sensitiveFilterService.filterSensitiveWords(content);
      
      // 添加消息
      const message = messageService.addMessage(user.nickname, filteredContent);
      
      // 广播消息
      io.emit('sendMessage', message);
      
      console.log(`${user.nickname}: ${filteredContent}`);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', {
        error: '发送消息失败',
        code: 500
      });
    }
  });

  // 断开连接处理
  socket.on('disconnect', () => {
    try {
      const user = userService.removeUser(socket.id);
      
      if (user) {
        // 发送在线用户列表
        const onlineUsers = userService.getOnlineUsers();
        io.emit('userList', onlineUsers);
        
        // 发送系统消息
        const systemMessage = messageService.addMessage('系统', `${user.nickname} 离开了聊天室`, 'system');
        io.emit('systemMessage', systemMessage);
        
        console.log(`${user.nickname} left the chat`);
      }
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  });
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Sensitive words API: http://localhost:${PORT}/api/sensitive`);
});

export { app, server, io };