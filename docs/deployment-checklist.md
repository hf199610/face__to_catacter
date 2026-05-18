# 面相大师 · 部署检查清单

> 每完成一步告诉我，我帮你验证后再进行下一步

---

## 第一阶段：Git 初始化与提交

### Step 1: 检查 Git 安装
打开终端/命令提示符，运行：
```bash
git --version
```
**期待结果：** 显示 Git 版本号（如 `git version 2.x.x`）

---

### Step 2: 初始化仓库
在项目根目录（`d:\cluaecode\face__to_catacter`）打开终端，运行：
```bash
git init
```
**期待结果：** 显示 `Initialized empty Git repository in d:/cluaecode/face__to_catacter/.git/`

---

### Step 3: 配置 Git 用户信息（如果还没配置过）
```bash
git config --global user.name "你的GitHub用户名"
git config --global user.email "你的GitHub邮箱"
```

---

### Step 4: 添加所有文件到暂存区
```bash
git add .
```

---

### Step 5: 提交所有文件
```bash
git commit -m "feat: 面相大师 v1.0 - 包含5视图的AI面相分析应用"
```

---

### Step 6: 创建 GitHub 仓库
1. 打开 [github.com](https://github.com)
2. 点击右上角 **+** → **New repository**
3. Repository name 填写：`face__to_catacter`（或你喜欢的名字）
4. 选择 **Private**（私有）或 **Public**（公开）
5. **不要**勾选任何初始化选项（我们已经有代码了）
6. 点击 **Create repository**

---

### Step 7: 关联本地仓库与 GitHub
在项目目录终端运行（替换 `你的用户名` 和 `你的仓库名`）：
```bash
git remote add origin https://github.com/你的用户名/你的仓库名.git
```

---

### Step 8: 推送到 GitHub
```bash
git branch -M main
git push -u origin main
```
**期待结果：** 提示输入 GitHub 用户名和 Personal Access Token（见下方获取方式）

---

### Step 9: 启用 GitHub Pages
1. 在 GitHub 仓库页面点击 **Settings**
2. 左侧菜单点击 **Pages**
3. Source 下拉选择：**Deploy from a branch**
4. Branch 下拉选择：**main** 和 **/ (root)**
5. 点击 **Save**
6. 等待 1-2 分钟，页面会显示访问地址：`https://你的用户名.github.io/你的仓库名/`

---

## 第二阶段：部署后验证

### Step 10: 验证部署
在浏览器打开：`https://你的用户名.github.io/你的仓库名/`

**期待结果：** 看到面相大师应用界面

---

## 常见问题

### Q1: 推送时要求用户名密码？
**解决方案：** GitHub 已不支持密码推送，需要使用 Personal Access Token

**获取 Token 步骤：**
1. GitHub 右上角头像 → **Settings**
2. 左侧底部 **Developer settings**
3. **Personal access tokens** → **Tokens (classic)**
4. 点击 **Generate new token**
5. 勾选 **repo** 完全控制权限
6. 生成后**复制 Token**（只显示一次！）
7. 推送时，用户名输入 GitHub 用户名，密码输入 Token（不是密码！）

---

### Q2: GitHub Pages 访问 404？
- 等待 2-5 分钟后再试
- 确认 Settings → Pages 的 Branch 设置正确
- 确认仓库中有 index.html 文件

---

### Q3: 想修改代码后更新？
```bash
git add .
git commit -m "描述你的修改"
git push
```
GitHub Pages 会自动重新部署（1-2分钟）

---

## 需要替换的占位文件

部署前建议替换以下文件（可选，不影响运行）：

| 文件 | 当前状态 | 建议 |
|------|----------|------|
| `assets/logo.png` | 1x1透明占位图 | 替换为你的 logo |
| `assets/wechat-pay.png` | 1x1透明占位图 | 替换为微信赞赏码 |
| `app.js` 第2行 | `WORKER_URL = 'https://your-worker.workers.dev/...'` | 替换为你的 Worker 地址 |

---

完成第一步（Step 1）后告诉我，我来验证！