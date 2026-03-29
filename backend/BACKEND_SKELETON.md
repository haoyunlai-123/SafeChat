# SafeChat 后端项目骨架说明

## 项目结构

```
backend/
├── src/
│   ├── config/          # 配置文件目录
│   ├── types/           # TypeScript 类型定义目录
│   │   └── index.ts     # 类型定义文件
│   ├── server/          # 服务器相关代码
│   ├── services/        # 业务逻辑服务
│   ├── routes/          # API 路由
│   ├── utils/           # 工具函数
│   └── index.ts         # 应用入口文件
├── package.json         # 项目配置和依赖
├── tsconfig.json        # TypeScript 编译配置
└── BACKEND_SKELETON.md  # 后端骨架说明文件
```

## 技术栈

- **运行环境**：Node.js 16.x+
- **开发语言**：TypeScript 5.x
- **Web 框架**：Express 4.x
- **实时通信**：Socket.io 4.x
- **数据存储**：内存存储（可选 SQLite）
- **敏感词过滤**：Trie 树实现
- **构建工具**：TypeScript 编译器

## 核心依赖

| 依赖 | 版本 | 用途 |
|------|------|------|
| express | ^4.19.2 | Web 框架 |
| socket.io | ^4.7.5 | WebSocket 服务端 |
| typescript | ^5.6.2 | TypeScript 支持 |
| ts-node | ^10.9.2 | TypeScript 运行时 |
| @types/express | ^4.17.21 | Express 类型定义 |
| @types/socket.io | ^3.0.2 | Socket.io 类型定义 |
| uuid | ^10.0.0 | 生成唯一 ID |
| @types/uuid | ^10.0.0 | UUID 类型定义 |

## 核心模块

### 1. 服务器初始化模块
- Express 服务器配置
- Socket.io 初始化
- 路由配置
- 中间件设置

### 2. WebSocket 处理模块
- 连接管理
- 事件处理（加入、离开、发送消息）
- 消息广播
- 系统消息发送

### 3. 敏感词过滤模块
- Trie 树构建与管理
- 敏感词检测算法
- 敏感词管理 API

### 4. 用户管理模块
- 在线用户维护
- 昵称验证
- 用户状态更新
- 在线用户列表管理

### 5. 消息存储模块
- 内存消息队列
- 消息数量控制（最多 100 条）
- 历史消息加载
- 消息过期自动清理

### 6. API 路由模块
- 敏感词管理 API
- 健康检查 API
- 系统状态 API

## WebSocket 事件

| 事件名 | 方向 | 说明 |
|--------|------|------|
| `connection` | 接收 | 客户端连接 |
| `disconnect` | 接收 | 客户端断开连接 |
| `join` | 接收 | 用户加入聊天室 |
| `sendMessage` | 接收 | 发送消息 |
| `userList` | 发送 | 更新在线用户列表 |
| `systemMessage` | 发送 | 系统消息 |
| `history` | 发送 | 历史消息 |
| `error` | 发送 | 错误信息 |

## API 接口

### 1. 敏感词管理 API
- `GET /api/sensitive`：获取当前敏感词列表
- `POST /api/sensitive`：添加新敏感词
- `DELETE /api/sensitive/:word`：删除敏感词

### 2. 健康检查 API
- `GET /health`：检查服务器状态

## 开发流程

1. 安装依赖：`npm install`
2. 开发模式启动：`npm run dev`
3. 构建生产版本：`npm run build`
4. 启动生产服务：`npm start`

## 环境配置

### 端口配置
- 默认端口：5000
- 可通过环境变量 `PORT` 自定义

### CORS 配置
- 默认允许所有跨域请求
- 生产环境建议配置具体的前端域名

## 数据结构

### 1. 用户数据结构
```typescript
interface User {
  socketId: string; // Socket 连接 ID
  nickname: string; // 用户昵称
  joinedAt: Date;   // 加入时间
}
```

### 2. 消息数据结构
```typescript
interface Message {
  id: string;       // 消息 ID
  nickname: string; // 发送者昵称
  content: string;  // 消息内容
  timestamp: Date;  // 发送时间
  type: 'normal' | 'system'; // 消息类型（普通/系统）
}
```

### 3. 敏感词 Trie 树结构
```typescript
interface TrieNode {
  isEnd: boolean;              // 是否为敏感词结束
  children: Record<string, TrieNode>; // 子节点
}
```

## 关键技术点

### 1. Trie 树敏感词过滤
- 高效的字符串匹配算法
- 支持大小写不敏感匹配
- 支持动态更新敏感词库

### 2. WebSocket 实时通信
- 事件驱动的消息传递
- 连接状态管理
- 消息广播与私有消息

### 3. 内存消息存储
- 环形缓冲区实现（最多 100 条消息）
- 消息过期自动清理
- 历史消息加载优化

### 4. 用户状态管理
- 在线用户列表维护
- 昵称重复检测
- 断开连接处理

## 部署方案

### 本地开发部署
1. 安装依赖：`npm install`
2. 启动服务：`npm run dev`
3. 服务运行在 `http://localhost:5000`

### 生产环境部署
1. 构建项目：`npm run build`
2. 启动服务：`npm start`
3. 建议使用 PM2 管理进程
4. 配置 Nginx 反向代理
5. 配置 SSL 证书

## 扩展性

### 1. 多房间支持
- 扩展 Socket.io 房间功能
- 房间列表管理
- 用户房间切换

### 2. 私聊功能
- 基于 Socket.io 私有消息
- 私聊界面设计
- 私聊历史记录

### 3. 持久化存储
- 集成 SQLite 或其他数据库
- 消息持久化
- 用户数据存储

### 4. 性能优化
- 消息队列优化
- 敏感词过滤性能优化
- 连接管理优化

## 注意事项

- 确保 Node.js 版本 >= 16.x
- 开发环境中使用 `npm run dev` 启动
- 生产环境中使用 `npm start` 启动
- 定期清理内存消息队列，避免内存泄漏
- 生产环境中配置合适的 CORS 策略
- 敏感词库需要定期更新和维护
