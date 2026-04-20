# K-pop Guess Who Is This

一个基于 React + TypeScript + Ant Design + Node.js 的 K-pop 猜谜小游戏。

用户先选择主题，系统会从对应主题中生成一个谜底，随后用户通过连续提问来缩小范围。系统会根据知识库与 LLM 判定结果，只回答“是”或“不是”。当用户猜中谜底时，系统会提示答对，并支持开始新一局。历史问答会保存在浏览器本地。

## 项目特性

- 主题选择：支持 `K-pop 团体`、`K-pop Solo 歌手`、`K-pop 歌曲`、`K-pop MV`、`K-pop 事件/节目`
- 独立谜底生成：通过后端独立 API 生成谜底，且限制为 `2000 年之后`
- 双模式判题：
  - `mock`：本地规则判定，适合开发和无 Key 场景
  - `llm`：真实大模型判题，结合知识库和证据检索
- 严格问答输出：后端仅返回结构化结果，前端映射为“是/不是/无效问题/无法判断/答对了”
- 提示系统：连续 3 次得到“不是”时给出不泄露谜底的提示
- 历史记录：当前局和历史局都支持浏览，历史记录保存在 `localStorage`
- 中文界面：主要交互文案为中文

## 技术栈

### 前端

- React
- TypeScript
- Vite
- Ant Design

### 后端

- Node.js
- Express
- TypeScript
- dotenv

### LLM / Evidence

- Together AI（通过 OpenAI-compatible 接口接入）
- Wikipedia summary 检索作为补充证据
- 本地 JSON 知识库作为基础数据源

## 目录结构

```text
.
├── server/                     # Node.js 后端
│   ├── kb/themes/              # 各主题的知识库 JSON
│   ├── src/
│   │   ├── answerGenerator.ts  # 谜底生成逻辑（限制 2000 年后）
│   │   ├── index.ts            # Express 入口与 API
│   │   ├── judge.ts            # mock / llm 判题逻辑
│   │   ├── kb.ts               # 知识库读取
│   │   └── types.ts            # 后端类型定义
│   ├── .env.example
│   └── package.json
├── web/                        # React 前端
│   ├── src/
│   │   ├── components/         # UI 组件
│   │   ├── hooks/              # 状态管理
│   │   ├── services/           # API / localStorage 服务
│   │   ├── constants/          # 主题配置
│   │   ├── types/              # 前端类型定义
│   │   └── App.tsx
│   └── package.json
├── package.json                # 根目录脚本，统一启动前后端
└── README.md
```

## 运行方式

### 1. 安装依赖

在项目根目录执行：

```bash
npm install
cd server && npm install
cd ../web && npm install
cd ..
```

### 2. 配置环境变量

后端通过 `server/.env` 读取配置。

可以参考模板：

```env
JUDGE_MODE=llm
LLM_BASE_URL=https://api.together.xyz/v1
LLM_MODEL=meta-llama/Llama-3.1-8B-Instruct-Turbo
LLM_API_KEY=YOUR_TOGETHER_API_KEY
```

说明：

- `JUDGE_MODE=mock`：启用本地规则判题
- `JUDGE_MODE=llm`：启用真实 LLM 判题
- `LLM_BASE_URL`：Together AI 接口地址
- `LLM_MODEL`：Together AI 模型名
- `LLM_API_KEY`：你的 Together AI API Key

默认已支持自动加载 `.env`，无需额外手动导出环境变量。

### 3. 启动项目

在项目根目录执行：

```bash
npm run dev
```

启动后：

- 前端地址：`http://localhost:5174/`
- 后端地址：`http://localhost:8787/`

## 构建项目

在项目根目录执行：

```bash
npm run build
```

这会同时构建后端和前端。

## 游戏流程

1. 用户选择一个主题
2. 后端通过 `/api/game/generate` 独立生成一个谜底
3. 系统显示开场提示：
   - `我已经按照你选择的主题提前设置好了一个谜底，现在可以开始向我提问了！`
4. 用户输入一个可以用“是/不是”回答的问题
5. 前端先显示加载状态，等待后端判定
6. 后端返回结构化结果，前端刷新显示：
   - `是`
   - `不是`
   - `无效问题`
   - `无法判断`
   - `答对了`
7. 如果连续 3 次得到“不是”，系统会给出提示
8. 猜中后显示胜利页，用户可重新开始

## API 概览

### `GET /api/health`

健康检查接口。

返回示例：

```json
{
  "ok": true
}
```

### `POST /api/game/generate`

生成新的谜底并创建会话。

请求示例：

```json
{
  "themeId": "kpop-groups"
}
```

返回示例：

```json
{
  "sessionId": "xxx",
  "themeId": "kpop-groups",
  "startedAt": "2026-04-19T15:28:59.085Z",
  "constraints": {
    "minYearInclusive": 2000
  },
  "instructions": "请通过一个个可以用“是/不是”回答的问题来猜出谜底。",
  "startMessage": "我已经按照你选择的主题「K-pop 团体」提前设置好了一个谜底，现在可以开始向我提问了！"
}
```

### `POST /api/game/question`

提交问题并获取判定结果。

请求示例：

```json
{
  "sessionId": "xxx",
  "question": "是女团吗？"
}
```

返回结果可能为：

```json
{ "type": "ANSWER", "answer": "YES" }
```

```json
{ "type": "ANSWER", "answer": "NO", "hint": "提示：这个团体所属公司与「JYP娱乐」有关。" }
```

```json
{ "type": "INVALID", "message": "请使用可以用“是/不是”回答的单一句子来提问。" }
```

```json
{ "type": "UNKNOWN", "message": "当前知识库无法判断这个问题，请换一个问题。" }
```

```json
{ "type": "WIN", "revealedAnswer": { "canonicalName": "TWICE" } }
```

## 判题逻辑说明

### Mock 模式

`mock` 模式用于本地开发，不依赖大模型。

目前已支持部分常见判断：

- 团体性别：`男团 / 女团 / 混声`
- 所属公司
- 出道年份
- 发布时间
- 主唱 / 主艺人

如果无法根据规则判断，则返回 `UNKNOWN`。

### LLM 模式

`llm` 模式下，后端会：

1. 获取谜底的知识库事实
2. 尝试检索 Wikipedia summary 作为补充证据
3. 将“谜底信息 + 用户问题 + evidence”一并发给大模型
4. 要求模型严格输出结构化 JSON
5. 后端解析 JSON 后再返回前端

这样做的目的是：

- 尽量减少模型自由发挥
- 保持判题结果结构稳定
- 让模型做“裁判”，而不是直接无约束回答

## 知识库的定位

本项目里的知识库不是摆设，它主要承担 3 个作用：

1. **谜底生成池**
   - 用于保证生成的谜底在合理范围内，且满足 `2000 年之后`
2. **基础事实来源**
   - 在 mock 模式中直接提供判断依据
3. **LLM 的受控证据输入**
   - 在 llm 模式中作为模型输入的一部分，减少幻觉

因此，即使启用了真实 LLM，知识库仍然是整个系统的“基础约束层”。

## 本地存储

前端会将会话历史记录保存在浏览器 `localStorage` 中，支持：

- 查看历史局记录
- 按主题筛选
- 按日期筛选
- 按结果筛选
- 按关键词筛选

## 开发建议

- 如果你只在开发 UI 或调试流程，优先使用 `JUDGE_MODE=mock`
- 如果你要测试真实判题效果，再切到 `JUDGE_MODE=llm`
- 修改 `server/.env` 后，建议重启一次后端或重新执行 `npm run dev`

## 后续可扩展方向

- 增加更多 K-pop 主题和更完整的知识库
- 为 LLM 模式增加更强的检索层（如 Tavily / SerpAPI / RAG）
- 增加“避免重复谜底”的生成策略
- 提供更细致的提示系统
- 增加更丰富的问答记录展示与统计分析

