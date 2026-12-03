# 平台适配

`extension/providers.js` 统一提供站点名称、正文节点、问题与回答顺序、会话链接判定和功能开关。分页器、阅读进度与目录不需要各站点复制一套。

- ChatGPT：保留 legacy role/.markdown 和当前语义标记两种结构；保留原生追问、项目会话及历史加载。
- Gemini：在已登录的真实现有对话中核实 `user-query`、`model-response`、`message-content .markdown` 与 `/app/:id` 侧栏链接。已运行产品脚本验证分页、目录、全文保留和退出恢复；没有发送消息。分页器选择内层 `.markdown`，避免将回答工具栏混入正文；以 message-content 的 id 标识回答。
- DeepSeek：当前浏览器停在登录页。实验适配以 `.ds-message` 内的最终 `.ds-markdown` 为正文，排除 `.ds-think-content`，以 `._9663006` 识别问题行。后者是易变的哈希类，登录后真实结构仍需核验。选择器的辅助依据是 [DeepSeek Chat Exporter 作者源码](https://github.com/endolith/DeepSeek-Chat-Exporter/blob/main/deepseek_chat_exporter.user.js)，本扩展没有复用其导出或内部框架数据逻辑。

Gemini、DeepSeek 暂不提供书内发送，避免对尚未验证的原生发送流程作推断。退出阅读后可直接使用原站输入框。后续可在核实各站发送和停止生成控件后接入。

本地 `tests/demo.html?provider=gemini` 和 `?provider=deepseek` 是合成样例，用于检查 DOM 解析及隔离；不能替代真实网站兼容测试。v0.5 的浏览器回归记录位于 `artifacts/test-results-v5.json`，实站验证仅含 Gemini 的现有对话。

## 回归

`npm run check` 检查语法及工具栏后台逻辑。浏览器自动检查由 `scripts/regression.mjs` 导出的 `regression(page)` 运行，传入已有且受控的 ego-browser Page；不创建其他浏览器、不发送真实消息。需要先启动 `npm run demo`。它覆盖旧版和新版 ChatGPT 样例、新增动效与跨轮流程，以及 Gemini/DeepSeek 合成适配样例。
