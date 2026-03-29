# 构建阶段
FROM node:16-alpine as build

WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm install --frozen-lockfile

# 复制源代码
COPY . .

# 编译 TypeScript 代码
RUN npm run build

# 运行阶段
FROM node:16-alpine

WORKDIR /app

# 复制编译产物和 package.json
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./

# 安装生产依赖
RUN npm install --frozen-lockfile --only=production

# 暴露端口
EXPOSE 5000

# 启动服务
CMD ["npm", "start"]