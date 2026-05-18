# Cloudflare Worker 配置

## 所需环境变量

- `MINIMAX_API_KEY`: 你的 Minimax API 密钥
- `MINIMAX_API_URL`: API 端点 URL

## Worker 代码位置

Worker 代码需要单独部署。详见 worker 代码仓库。

## 部署步骤

1. 在 Cloudflare Dashboard 创建 Worker
2. 设置环境变量
3. 部署 worker 代码
4. 更新 app.js 中的 WORKER_URL 常量

## API 调用格式

### 请求

```json
POST /api/analyze
{
  "prompt": "你是一位面相大师...",
  "user_id": "user_123456"
}
```

### 响应

```json
{
  "text": "AI 返回的分析结果文本"
}
```