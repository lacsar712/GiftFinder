# GiftFinder (GSB0731)

基于 **PostgreSQL + Express + React + Node.js (PERN)** 的礼物推荐与心愿单全栈应用。支持分类浏览礼物、个性化问卷、心愿单与群组共享，并可通过 Docker Desktop 一键启动。

---

## ✨ 核心特性

- 🎁 **礼物发现与筛选**：按分类、关键词与预算浏览礼物灵感（Etsy API）
- 📝 **个性化问卷**：根据对象、场合与预算生成推荐结果
- 💝 **心愿单管理**：默认清单 + 多场合清单，支持公开 / 共享 / 私密
- 👥 **群组协作**：邀请好友进组，共享心愿单并标记 Reserved / Purchased
- 🔐 **账户体系**：本地用户名密码登录；可选 Google OAuth、CometChat 聊天组件

---

## 📂 项目结构

```text
GiftFinder/
├── client/              # React 前端（Webpack 打包）
├── server/              # Express API、鉴权与 Sequelize 模型
├── script/seed.js       # 演示数据填充
├── public/              # 静态资源与构建产物 bundle.js
├── utils/               # 工具函数
├── Dockerfile           # Node 应用镜像
├── docker-compose.yml   # 应用 + PostgreSQL 编排
└── .env.example         # 本地开发环境变量模板
```

---

## 🚀 启动指引

项目已 Docker 化。请先安装并启动 [Docker Desktop](https://www.docker.com/products/docker-desktop/)。

### 1. 一键构建并启动

```bash
# 1. 切换至项目根目录
cd GiftFinder

# 2. 一键编译与拉起服务（后台常驻）
docker-compose up -d --build
```

首次构建会安装依赖、打包前端，并启动 PostgreSQL 与 Node 服务；容器启动时会自动 seed 演示数据。

### 2. 访问应用

构建完成后，在浏览器打开：

👉 [http://localhost:731](http://localhost:731)

### 3. 可用的测试账号

Seed 脚本会写入以下演示用户（密码均为 `123`）：

| 用户名 | 密码 | 说明 |
| :--- | :--- | :--- |
| `cody` | `123` | 管理员 |
| `murphy` | `123` | 普通用户 |
| `ying` | `123` | 普通用户 |
| `sava` | `123` | 普通用户 |
| `maribel` | `123` | 普通用户 |
| `simon` | `123` | 普通用户 |

也可在登录页自行注册新账号。

### 4. 常用命令

```bash
# 查看运行状态
docker-compose ps

# 查看应用日志
docker-compose logs -f app

# 停止并移除容器（保留数据库卷）
docker-compose down

# 停止并清除数据卷（下次启动会重新 seed）
docker-compose down -v
```

---

## 🛠 技术栈

| 层级 | 技术 |
| :--- | :--- |
| 前端 | React 16、Redux、React Router、MUI |
| 后端 | Node.js、Express、Passport |
| 数据库 | PostgreSQL、Sequelize |
| 外部服务（可选） | Etsy API、Google OAuth、CometChat |
| 部署 | Docker、Docker Compose |

---

## 🔧 本地开发（可选，非 Docker）

若不用 Docker，需本机安装 Node.js 与 PostgreSQL：

```bash
npm install
createdb giftfinder
cp .env.example .env   # 按需填写 JWT 等变量
npm run seed
npm run start:dev
```

本地默认访问 [http://localhost:8080](http://localhost:8080)。

---

## 📄 主要 API

| 方法 | 端点 | 说明 |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | 用户登录 |
| `POST` | `/auth/signup` | 用户注册 |
| `GET` | `/api/gifts` | 按条件检索礼物 |
| `GET/POST` | `/api/wishlist` | 心愿单读写 |
| `GET/POST` | `/api/group` | 群组管理 |
| `GET` | `/api/users` | 用户相关接口 |

---

**说明**：`SEED=true` 时每次应用容器启动会重置并写入演示数据，适合本地演示；正式环境请关闭自动 seed 并妥善保管密钥。Google OAuth / CometChat 未配置时不影响基础登录与心愿单功能。
