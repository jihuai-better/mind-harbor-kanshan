# 看山心屿 · 心屿夜邮局

知乎黑客松 S3 · AI × 陪伴与交互。写一封私人来信，选择让刘看山先听自己说，或一起理清一个念头，再把自己的话夹进一张明信片。

[公网体验](https://jihuai-better.github.io/mind-harbor-kanshan/) · [产品计划书](https://jihuai-better.github.io/mind-harbor-kanshan/product-plan.pdf) · [演示视频](https://jihuai-better.github.io/mind-harbor-kanshan/demo.mp4)

## 一分钟体验

1. 点「下班推开门，屋里好安静」，寄出首封情境来信。
2. 点「我最想有人问一句，今天累不累」，看第二封回复怎样接住这句话。
3. 切换「陪我理一理」。在「我的信笺」选一个自己的心情，亲手修改参考句，然后点「夹进回信」。「先听我说」会先收起练习，留出继续说话的余地。
4. 打开「知乎微光」读相关社区原文，或在「我的回信」挑一枚灯塔、帆船或月亮邮票，再下载含自己改写内容的 PNG。首句原话默认留在对话里。

## 技术实现

评审版全部资源同站提供。浏览器载入约 1.09 MB 的中文嵌入模型词表和权重，用量化向量匹配六类生活情境；结合关键词、用户选择及当前会话生成编排式回复。遇到不清楚的话题时采用开放式追问。用户自行记录心情，不根据交互次数推算疗效。危机规则先于普通检索和模型调用执行。

React、TypeScript、Vite 和浏览器 Canvas 实现双端界面与海报导出。项目同时保留 Express、Vercel API 与 Docker 的可配置后端。公网静态版没有云端 LLM 调用。

## 本地运行

使用 Node.js 22.13 或更新的兼容版本。在目录中运行：

```sh
npm ci
npm test
npm run dev
```

`npm run build:static` 生成可部署在根目录或子目录的纯静态 dist。用静态 HTTP 服务打开，不要通过 file:// 打开 index.html。`npm run build:pages` 生成当前 GitHub Pages 子路径版本。完整服务使用 `npm run build`、`npm start`（默认 7860 端口）。可选模型端点通过服务器环境变量 LLM_API_BASE、LLM_API_KEY、LLM_MODEL 配置；密钥仅放在服务器一侧。云端模型和知乎 CLI 需要部署者自己的账号和外部服务。

[素材、模型与隐私说明](docs/素材与运行说明.md) · [七套原画与界面用途](docs/界面素材清单.md)
