# 面相大师 · 观相识人

基于《麻衣神相》《柳庄相法》《冰鉴》等古籍面相理论的AI分析工具。

## 功能

- 上传照片进行面相分析
- 五大维度分析：性格、感情、事业、健康、人生建议
- 生成可分享的结果图片

## 技术栈

- face-api.js (面部检测)
- Minimax API (AI解读)
- html2canvas (图片生成)
- Cloudflare Worker (API代理)

## 本地开发

1. Clone 仓库
2. 在浏览器中打开 index.html（或使用本地服务器）
3. 确保 lib/face-api.js/models/ 可访问（用于人脸检测模型）

## 部署

- main 分支自动部署到 GitHub Pages