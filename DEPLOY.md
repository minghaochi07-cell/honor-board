# 欣芝妍荣誉激励看板 - 部署指南

## 🚀 推荐平台：Railway（最简单）

### 步骤一：注册 Railway 账号
1. 访问 https://railway.app
2. 点击 "Start a New Project"
3. 用 GitHub 或 Google 账号登录

### 步骤二：创建项目
1. 点击 "Deploy from GitHub repo"
2. 选择你的项目仓库（需要先上传到 GitHub）
3. 或者选择 "Empty Project" → "Add Service" → "Web Service"

### 步骤三：配置环境变量（可选）
- Railway 会自动设置 PORT 环境变量
- 不需要手动配置

### 步骤四：获取在线地址
- 部署完成后，在 Settings → Domains 中获取在线地址
- 格式类似：https://your-app-name.up.railway.app

---

## 🎯 备选平台：Render

### 步骤一：注册 Render 账号
1. 访问 https://render.com
2. 点击 "Get Started"
3. 用 GitHub 或 GitLab 账号登录

### 步骤二：创建 Web Service
1. 点击 "New +" → "Web Service"
2. 选择 "Deploy from GitHub repo"
3. 选择你的项目仓库

### 步骤三：配置
- **Name**: honor-board（自定义）
- **Environment**: Node
- **Build Command**: 留空（不需要）
- **Start Command**: node server.js

### 步骤四：部署
- 点击 "Create Web Service"
- 等待部署完成
- 获取在线地址：https://your-app-name.onrender.com

---

## 📤 上传代码到 GitHub

### 方法一：网页上传
1. 访问 https://github.com/new
2. 创建新仓库，命名如：honor-board
3. 点击 "uploading an existing file"
4. 将整个 honor-board 文件夹拖入上传

### 方法二：Git 命令行
```bash
cd honor-board
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/honor-board.git
git push -u origin main
```

---

## ⚠️ 注意事项

### Railway 免费额度
- 每月 $5 免费额度
- 对于小型应用完全够用
- 超出后需要绑定信用卡

### Render 免费限制
- 免费服务会在 15 分钟无访问后休眠
- 下次访问需要等待 30-60 秒唤醒
- 适合演示和低频使用

### 数据持久化
- **重要**：当前版本数据保存在本地文件（db.json）
- 云平台重启后数据会丢失
- 如需持久化，建议后续升级使用数据库

---

## 🔧 本地测试

部署前可以先本地测试：
```bash
cd honor-board
node server.js
```

访问 http://localhost:3000 查看效果

---

## 📞 需要帮助？

如果部署过程中遇到问题，请告诉我具体错误信息。
