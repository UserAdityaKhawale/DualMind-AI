# DualMind AI

**语言：** [English](README.md) · [हिन्दी](README.hi.md) · 简体中文 · [Español](README.es.md)

向多个 AI 模型提出同一个问题，比较回答，让模型互相评审，最后生成结构化总结。DualMind AI 使用你自己的服务商 API 密钥（BYOK）。

> **请注意：** AI 可能会给出错误或不完整的回答。多个模型意见一致并不能证明事实正确。重要信息请用可靠、独立的来源核实。

## DualMind AI 能做什么？

- 将同一提示词发送给你选择的 OpenAI、Google Gemini 和 Anthropic Claude 模型。
- 实时显示回答，并让模型评审其他模型的回答。
- 在最终综合中分别呈现共识、分歧和修正意见。
- 将历史记录保存在此浏览器的 IndexedDB 中。
- 在此浏览器中保存语言偏好和浅色/深色模式。

## 快速开始

需要 Node.js 22 或更高版本及 npm。在项目目录运行：

~~~powershell
npm.cmd ci
npm.cmd run dev
~~~

然后打开 [http://localhost:3000](http://localhost:3000)。网站使用 3000 端口，API 使用 3001 端口。

~~~powershell
npm.cmd test
npm.cmd run build
npm.cmd start
~~~

## 模型比较流程

1. 输入一个问题并选择两个或更多模型。
2. 每个模型独立收到原始提示词。
3. 对成功的回答进行定向评审；模型不会评审自己的回答。
4. 一个符合条件的模型根据回答和评审生成最终综合。

选择 N 个模型时，完整流程最多可能包含 N 次回答、N × (N − 1) 次评审，以及一次或多次综合调用。服务商可能会收取 API 费用。

## 隐私与 API 密钥

- 密钥只保存在当前浏览器标签页的 JavaScript 内存中；刷新或关闭页面后会清除。
- 密钥和提示词只会随你发起的请求发送到 DualMind API 及所选服务商。
- 密钥不会写入 IndexedDB、localStorage 或服务器配置。
- 对话历史保存在当前浏览器的 IndexedDB 中，不会同步到其他设备。
- 远程部署请使用 HTTPS。公开提供服务前，请加入身份验证和滥用防护。

## 更改界面语言

打开 **Settings & Keys → Language**，选择 简体中文、English、हिन्दी 或 Español。偏好保存在此浏览器中；此设置不会自动翻译服务商生成的回答。

完整 API、配置和故障排查说明请参阅 [English README](README.md)。源代码：[GitHub](https://github.com/UserAdityaKhawale/DualMind-AI)。
