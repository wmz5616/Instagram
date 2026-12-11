# Instagram Web Clone (2026 Prism Edition)

[中文](#中文说明) | [English](#english-documentation)

---

## 中文说明

基于 **Next.js 15 App Router**、**React 19**、**TypeScript**、**Tailwind CSS v4**、**Prisma** 与 **MySQL 8.0** 构建的 Instagram 全栈 Web 应用，对齐 2026 官方 Prism 界面设计与交互体验，支持桌面端与移动端自适应布局。

### 核心特性

- **2026 Prism 界面与原生图标**：支持深色 / 浅色外观切换、桌面端与移动端完整响应式布局、全套原生 SVG 图标。
- **完整核心业务模块**：
  - **首页信息流与快拍**：支持单图、多图轮播、Reels 短视频、24 小时快拍查看、点赞、嵌套评论、收藏与转发分享。
  - **Reels 短视频流 (`/reels`)**：支持垂直吸附滚动、原生 MP4 音画播放、静音切换与移动端全屏沉浸模式。
  - **探索与实时搜索 (`/explore`)**：支持用户与话题实时检索、近期搜索记录持久化。
  - **实时私信 (`/direct/inbox`)**：支持会话列表、顶部便签行、消息表情回应与基于 SSE 的实时更新。
  - **完整设置中心 (`/accounts/edit` 等)**：涵盖编辑主页、语言偏好设置、主页隐私、通知、密友名单与已拉黑账户管理。
  - **2026 双栏登录与注册 (`/login`, `/register`)**：支持已保存主页快捷继续、账号密码登录与动态随机轮换展示卡片。
- **多语言支持（5 套语言包）**：支持简体中文 (`zh-CN`)、繁体中文 (`zh-TW`)、English (`en`)、日本語 (`ja`)、한국어 (`ko`)，用户语言偏好实时保存至 MySQL。
- **全量数据库持久化**：全部用户、帖子、媒体资源、Reels、快拍、点赞、评论、收藏、私信、通知与隐私设置均存储于本地 MySQL (`Instagram`)，零硬编码业务数据。

### 技术栈

- **前端框架**：Next.js 15 (App Router) + React 19 + TypeScript 5
- **样式体系**：Tailwind CSS v4 + CSS 变量主题系统
- **数据层与 ORM**：Prisma 6 + MySQL 8.0
- **认证与安全**：JWT (`jose`) + HttpOnly Cookie + `bcryptjs` 密码哈希
- **实时通信**：Server-Sent Events (SSE)

### 快速开始

1. **配置环境变量**：
   ```bash
   cp .env.example .env
   ```
   编辑 `.env`，将 `DATABASE_URL` 修改为你的本地 MySQL 8.0 连接地址（数据库名称：`Instagram`）。

2. **安装依赖并同步数据库**：
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

3. **启动服务**：
   ```bash
   # 开发模式
   npm run dev

   # 生产构建与启动
   npm run build
   npm run start
   ```

启动后在浏览器访问 `http://localhost:3000`。

---

## English Documentation

A full-stack Instagram web application built with **Next.js 15 App Router**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma**, and **MySQL 8.0**, matching the 2026 Prism interface across desktop and mobile viewports.

### Features

- **2026 Prism UI & Native SVGs**: Dark and Light themes, responsive desktop and mobile layouts, and a complete native SVG icon set.
- **Core Instagram Modules**:
  - **Home Feed & Stories**: Single-photo posts, multi-photo carousels, Reels, 24-hour Stories viewer, likes, nested comments, bookmarks, and post sharing.
  - **Reels Player (`/reels`)**: Vertical snap-scrolling feed with native MP4 playback, mute toggle, and edge-to-edge mobile presentation.
  - **Explore & Live Search (`/explore`)**: Real-time user and hashtag search with persisted recent search history.
  - **Real-Time Direct Messages (`/direct/inbox`)**: Conversation threads, notes bar, message likes, and SSE-driven live updates.
  - **Settings Center (`/accounts/edit`, etc.)**: Edit profile, language preferences, account privacy, notifications, close friends, and blocked accounts.
  - **2026 Split-Screen Auth (`/login`, `/register`)**: Saved profile continuation, standard credential sign-in, and database-driven randomized showcase cards on every refresh.
- **Internationalization (5 Locales)**: Simplified Chinese (`zh-CN`), Traditional Chinese (`zh-TW`), English (`en`), Japanese (`ja`), and Korean (`ko`), persisted per user in MySQL.
- **Database-Driven Persistence**: All users, posts, media, reels, stories, likes, comments, bookmarks, direct messages, notifications, and preferences are persisted in MySQL (`Instagram`) with zero hardcoded business data.

### Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript 5
- **Styling**: Tailwind CSS v4 with CSS custom property theming
- **Database & ORM**: Prisma 6 + MySQL 8.0
- **Authentication**: JWT (`jose`), HttpOnly cookies, and `bcryptjs`
- **Realtime**: Server-Sent Events (SSE)

### Quick Start

1. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` in `.env` with your local MySQL 8.0 credentials (database name: `Instagram`).

2. **Install dependencies and initialize the database**:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

3. **Run the server**:
   ```bash
   # Development
   npm run dev

   # Production
   npm run build
   npm run start
   ```

Open `http://localhost:3000` in your browser.
