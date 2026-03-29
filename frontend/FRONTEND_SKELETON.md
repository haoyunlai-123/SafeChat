# SafeChat 前端项目骨架说明

## 项目结构

```
frontend/
├── index.html          # HTML 模板
├── package.json        # 项目配置和依赖
├── tsconfig.json       # TypeScript 编译配置
├── tsconfig.node.json  # Node 环境 TypeScript 配置
├── vite.config.ts      # Vite 构建工具配置
├── src/
│   ├── main.tsx        # React 应用入口
│   ├── App.tsx         # 主组件
│   ├── index.css       # 全局样式
│   ├── App.css         # App 组件样式
│   ├── components/     # 组件目录
│   │   ├── Login.tsx       # 登录组件
│   │   ├── ChatRoom.tsx    # 聊天室主组件
│   │   └── Message.tsx     # 消息渲染组件
│   ├── services/       # 服务目录（如 WebSocket 服务）
│   │   └── WebSocketService.tsx  # WebSocket 服务封装
│   ├── hooks/          # 自定义 Hook 目录
│   ├── types/          # TypeScript 类型定义目录
│   │   └── index.ts        # 类型定义文件
│   └── assets/         # 静态资源目录
```

## 技术栈

- **前端框架**：React 18.x
- **开发语言**：TypeScript 5.x
- **构建工具**：Vite 5.x
- **WebSocket 客户端**：Socket.io Client 4.x
- **时间格式化**：Moment.js 2.x
- **CSS 解决方案**：@emotion/styled 11.x

## 核心组件

### 1. Login 组件
- 昵称输入与验证（不能为空）
- 登录状态管理
- 输入框自动聚焦
- 错误提示与样式
- React Hook 状态管理

### 2. ChatRoom 组件
- 消息列表展示
- 消息输入与发送（支持回车发送）
- 在线用户列表实时展示
- 自动滚动到底部
- 输入框自动聚焦
- 退出功能

### 3. Message 组件
- 消息气泡渲染
- 系统消息展示（居中灰色背景）
- 普通消息展示（左右区分自己/他人）
- 消息时间戳（使用 moment.js 格式化）
- 条件渲染（根据消息类型和用户）

### 4. WebSocket 服务
- 连接管理（连接/断开）
- 事件监听与触发
- 消息发送与接收
- 历史消息接收
- 在线用户列表更新
- 错误处理
- React Context 提供全局状态

## 状态管理

- **用户状态**：登录状态、昵称、在线状态（使用 useState + useContext）
- **消息状态**：消息列表、历史消息（使用 useState）
- **UI 状态**：输入框状态、按钮状态、滚动位置（使用 useState）
- **WebSocket 连接状态**：连接状态、错误信息（使用 useState + useEffect）

## WebSocket 事件

| 事件名 | 方向 | 说明 |
|--------|------|------|
| `join` | 发送 | 用户加入聊天室，发送昵称 |
| `history` | 接收 | 接收历史消息列表 |
| `sendMessage` | 发送 | 发送聊天消息 |
| `message` | 接收 | 接收聊天消息 |
| `systemMessage` | 接收 | 接收系统消息（用户加入/离开） |
| `userList` | 接收 | 接收在线用户列表 |
| `error` | 接收 | 接收错误信息 |

## 已实现功能

### 1. 消息发送与接收功能
- 输入框输入消息内容
- 点击发送按钮或按回车键发送
- 消息通过 WebSocket 发送到后端
- 接收并展示所有用户的消息
- 自己的消息显示在右侧（蓝色背景）
- 他人的消息显示在左侧（灰色背景）

### 2. 在线用户列表展示
- 右侧边栏显示当前在线用户
- 实时更新用户列表
- 显示用户头像（昵称首字母）
- 显示在线用户数量

### 3. 历史消息加载
- 用户加入时自动接收历史消息
- 展示最近的聊天记录
- 历史消息与新消息统一展示

### 4. 系统消息展示
- 用户加入/离开时显示系统提示
- 系统消息居中显示，灰色背景
- 包含时间戳

### 5. 用户体验优化
- 登录页输入框自动聚焦
- 聊天页输入框自动聚焦
- 发送消息后自动聚焦输入框
- 消息列表自动滚动到底部
- 错误提示样式优化
- 输入框错误状态样式

## 开发流程

1. 安装依赖：`npm install`
2. 启动开发服务器：`npm run dev`
3. 构建生产版本：`npm run build`
4. 预览生产构建：`npm run preview`
5. 代码 lint 检查：`npm run lint`

## 代理配置

前端开发服务器已配置代理，将 `/api` 请求代理到 `http://localhost:5000`，与后端服务保持一致。

```typescript
// vite.config.ts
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

## 注意事项

- 确保后端服务运行在 `http://localhost:5000`
- 前端开发服务器运行在 `http://localhost:3000`
- 遵循 React 组件化开发最佳实践
- 使用 TypeScript 类型定义确保类型安全
- 保持代码风格一致，使用 ESLint 进行代码检查
- 消息列表会自动滚动到底部展示最新消息
- 输入框支持回车键快速发送消息
- 登录时需要输入昵称，不能为空
- 后端会校验昵称是否与其他在线用户重名
