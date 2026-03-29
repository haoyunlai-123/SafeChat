# SafeChat 前端技术文档

## 1. 项目概述

SafeChat 前端采用 React + TypeScript + Vite 技术栈，使用 Socket.io Client 实现 WebSocket 实时通信，@emotion/styled 实现 CSS-in-JS 样式管理。

## 2. 项目结构

```
frontend/
├── src/
│   ├── components/
│   │   ├── Login.tsx           # 登录组件
│   │   ├── ChatRoom.tsx        # 聊天室主组件
│   │   └── Message.tsx         # 消息渲染组件
│   ├── services/
│   │   └── WebSocketService.tsx # WebSocket 服务封装
│   ├── types/
│   │   └── index.ts            # TypeScript 类型定义
│   ├── App.tsx                 # 应用根组件
│   ├── main.tsx                # 应用入口
│   ├── index.css               # 全局样式
│   └── App.css                 # App 组件样式
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## 3. 核心功能实现

### 3.1 WebSocket 服务实现 (WebSocketService.tsx)

使用 React Context API 封装 Socket.io 客户端，实现全局状态共享。

**Context 创建：**

```typescript
const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);
```

**核心状态管理：**

- `socket: Socket | null` - Socket.io 实例
- `messages: Message[]` - 消息列表
- `users: User[]` - 在线用户列表
- `isConnected: boolean` - 连接状态
- `error: string | null` - 错误信息

**连接实现：**

```typescript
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
```

**消息发送实现：**

```typescript
const sendMessage = (content: string) => {
  if (socket && isConnected) {
    socket.emit('sendMessage', { content });
  }
};
```

**断开连接实现：**

```typescript
const disconnect = () => {
  if (socket) {
    socket.disconnect();
    setSocket(null);
    setIsConnected(false);
    setMessages([]);
    setUsers([]);
  }
};
```

**Hook 封装：**

```typescript
export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};
```

### 3.2 登录组件实现 (Login.tsx)

**状态管理：**

```typescript
const [nickname, setNickname] = useState('');
const [error, setError] = useState('');
const { connect, isConnected, error: wsError } = useWebSocket();
const inputRef = useRef<HTMLInputElement>(null);
```

**自动聚焦实现：**

```typescript
// 自动聚焦输入框
useEffect(() => {
  inputRef.current?.focus();
}, []);
```

**错误处理：**

```typescript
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
```

**样式实现 (@emotion/styled)：**

```typescript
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

const ErrorMessage = styled.div`
  color: #ef4444;
  font-size: 14px;
  text-align: center;
  min-height: 20px;
`;
```

### 3.3 聊天室组件实现 (ChatRoom.tsx)

**状态与引用：**

```typescript
const [message, setMessage] = useState('');
const { sendMessage, messages, users, isConnected, disconnect } = useWebSocket();
const messagesEndRef = useRef<HTMLDivElement>(null);
const inputRef = useRef<HTMLInputElement>(null);
```

**自动滚动实现：**

```typescript
const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
};

useEffect(() => {
  scrollToBottom();
}, [messages]);
```

**消息发送：**

```typescript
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
```

**布局结构：**

```typescript
<ChatContainer>
  <ChatHeader>
    <ChatTitle>SafeChat - 智能消息审核聊天室</ChatTitle>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <UserCount>在线用户: {users.length}</UserCount>
      <button onClick={handleLogout}>退出</button>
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
            <UserAvatar>{user.nickname.charAt(0).toUpperCase()}</UserAvatar>
            {user.nickname}
          </UserItem>
        ))}
      </UserList>
    </UsersSidebar>
  </ChatBody>
</ChatContainer>
```

### 3.4 消息组件实现 (Message.tsx)

**类型判断与条件渲染：**

```typescript
const isSystem = message.type === 'system';
const isOwn = !isSystem && message.nickname === currentUser;
```

**系统消息渲染：**

```typescript
if (isSystem) {
  return (
    <MessageContainer isSystem={true}>
      <SystemMessage>
        {message.content}
        <Timestamp>{moment(message.timestamp).format('HH:mm')}</Timestamp>
      </SystemMessage>
    </MessageContainer>
  );
}
```

**用户消息样式（动态样式）：**

```typescript
const UserMessage = styled.div<{ isOwn: boolean }>`
  display: flex;
  flex-direction: ${props => props.isOwn ? 'row-reverse' : 'row'};
  align-items: flex-start;
  max-width: 70%;
`;

const MessageContent = styled.div<{ isOwn: boolean }>`
  background-color: ${props => props.isOwn ? '#646cff' : '#e2e8f0'};
  color: ${props => props.isOwn ? 'white' : '#333'};
  border-radius: ${props => props.isOwn 
    ? '18px 4px 18px 18px' 
    : '4px 18px 18px 18px'};
`;
```

**时间格式化 (moment.js)：**

```typescript
<Timestamp>{moment(message.timestamp).format('HH:mm')}</Timestamp>
```

### 3.5 应用根组件实现 (App.tsx)

**状态管理：**

```typescript
const [isLoggedIn, setIsLoggedIn] = useState(false);
const [currentUser, setCurrentUser] = useState('');
```

**登录状态切换：**

```typescript
const handleLoginSuccess = (nickname: string) => {
  setIsLoggedIn(true);
  setCurrentUser(nickname);
};

const handleLogout = () => {
  setIsLoggedIn(false);
  setCurrentUser('');
};
```

**条件渲染：**

```typescript
<WebSocketProvider>
  {isLoggedIn ? (
    <ChatRoom currentUser={currentUser} onLogout={handleLogout} />
  ) : (
    <Login onLoginSuccess={handleLoginSuccess} />
  )}
</WebSocketProvider>
```

## 4. 类型定义 (types/index.ts)

```typescript
export interface User {
  socketId: string;
  nickname: string;
  joinedAt: Date;
}

export interface Message {
  id: string;
  nickname: string;
  content: string;
  timestamp: Date;
  type: 'normal' | 'system';
}

export type WebSocketEvent = 
  | 'connect'
  | 'disconnect'
  | 'join'
  | 'sendMessage'
  | 'message'
  | 'systemMessage'
  | 'userList'
  | 'history'
  | 'error';

export interface LoginState {
  isLoggedIn: boolean;
  nickname: string;
  error: string | null;
}

export interface ChatState {
  messages: Message[];
  users: User[];
  isLoading: boolean;
  error: string | null;
}
```

## 5. 新增功能实现

### 5.1 消息发送与接收

**实现方式：**

- 在 `WebSocketService.tsx` 中实现 `sendMessage` 方法，通过 `socket.emit('sendMessage', { content })` 发送消息
- 监听 `sendMessage` 事件接收消息，使用函数式更新 `setMessages(prev => [...prev, message])` 确保状态一致性
- 在 `ChatRoom.tsx` 中实现输入框和发送按钮，支持回车键发送

**关键代码：**

```typescript
// 发送消息
const sendMessage = (content: string) => {
  if (socket && isConnected) {
    socket.emit('sendMessage', { content });
  }
};

// 接收消息
newSocket.on('sendMessage', (message: Message) => {
  setMessages(prev => [...prev, message]);
});
```

### 5.2 在线用户列表展示

**实现方式：**

- 监听 `userList` 事件接收在线用户列表
- 在 `ChatRoom.tsx` 右侧边栏展示用户列表
- 使用 `users.map()` 渲染每个用户，显示头像（昵称首字母）和昵称

**关键代码：**

```typescript
// 接收用户列表
newSocket.on('userList', (userList: User[]) => {
  setUsers(userList);
});

// 渲染用户列表
<UserList>
  {users.map((user) => (
    <UserItem key={user.socketId}>
      <UserAvatar>{user.nickname.charAt(0).toUpperCase()}</UserAvatar>
      {user.nickname}
    </UserItem>
  ))}
</UserList>
```

### 5.3 历史消息加载

**实现方式：**

- 监听 `history` 事件接收历史消息列表
- 用户加入时后端自动发送历史消息
- 直接设置消息列表 `setMessages(historyMessages)`

**关键代码：**

```typescript
// 接收历史消息
newSocket.on('history', (historyMessages: Message[]) => {
  setMessages(historyMessages);
});
```

### 5.4 系统消息展示

**实现方式：**

- 监听 `systemMessage` 事件接收系统消息
- 在 `Message.tsx` 中根据 `message.type === 'system'` 判断系统消息
- 系统消息使用居中灰色背景样式

**关键代码：**

```typescript
// 接收系统消息
newSocket.on('systemMessage', (message: Message) => {
  setMessages(prev => [...prev, message]);
});

// 渲染系统消息
if (isSystem) {
  return (
    <MessageContainer isSystem={true}>
      <SystemMessage>
        {message.content}
        <Timestamp>{moment(message.timestamp).format('HH:mm')}</Timestamp>
      </SystemMessage>
    </MessageContainer>
  );
}
```

### 5.5 用户体验优化

**实现方式：**

- 登录页输入框自动聚焦
- 聊天页输入框自动聚焦
- 发送消息后自动聚焦输入框
- 消息列表自动滚动到底部
- 错误提示样式优化
- 输入框错误状态样式

**关键代码：**

```typescript
// 自动聚焦输入框
useEffect(() => {
  inputRef.current?.focus();
}, []);

// 发送后重新聚焦输入框
const handleSendMessage = () => {
  if (message.trim() && isConnected) {
    sendMessage(message.trim());
    setMessage('');
    inputRef.current?.focus();
  }
};

// 自动滚动到底部
const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
};

useEffect(() => {
  scrollToBottom();
}, [messages]);
```

## 6. 关键技术点

### 6.1 WebSocket 事件通信

| 事件名             | 方向 | 说明              |
| --------------- | -- | --------------- |
| `join`          | 发送 | 用户加入聊天室，发送昵称    |
| `history`       | 接收 | 接收历史消息列表        |
| `sendMessage`   | 发送 | 发送聊天消息          |
| `message`       | 接收 | 接收聊天消息          |
| `systemMessage` | 接收 | 接收系统消息（用户加入/离开） |
| `userList`      | 接收 | 接收在线用户列表        |
| `error`         | 接收 | 接收错误信息          |

### 6.2 状态更新模式

使用函数式更新确保状态一致性：

```typescript
setMessages(prev => [...prev, message]);
```

### 6.3 样式动态绑定

通过 props 传递状态到 styled 组件：

```typescript
const MessageContent = styled.div<{ isOwn: boolean }>`
  background-color: ${props => props.isOwn ? '#646cff' : '#e2e8f0'};
`;

const Input = styled.input`
  &.error {
    border-color: #ef4444;
  }
`;
```

### 6.4 消息区分显示

根据消息类型和发送者区分显示样式：

- 系统消息：居中，灰色背景
- 自己的消息：右侧，蓝色背景，圆角方向不同
- 他人的消息：左侧，灰色背景，圆角方向不同

### 6.5 输入框焦点管理

使用 `useRef` 和 `useEffect` 实现输入框自动聚焦：

```typescript
const inputRef = useRef<HTMLInputElement>(null);

useEffect(() => {
  inputRef.current?.focus();
}, []);
```

## 7. 开发命令

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器 (localhost:3000)
npm run build        # 构建生产版本
npm run preview      # 预览生产构建
npm run lint         # 代码检查
```

## 8. 代理配置

vite.config.ts 中配置 API 代理：

```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false
    }
  }
}
```

