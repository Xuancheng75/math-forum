# 大学数学交流论坛

面向不同年龄段用户的数学交流平台，支持 Markdown + LaTeX 数学公式。

## 项目文档索引

| 文档 | 路径 | 说明 |
|------|------|------|
| 需求规格说明 | docs/01-requirements.md | 项目需求完整定义 |
| 技术方案选型 | docs/02-tech-stack.md | 技术栈及版本说明 |
| 设计规范 | docs/03-design-guide.md | 配色、字体、布局规范 |
| API 接口规范 | docs/04-api-spec.md | 所有 API 接口定义 |
| 数据库表结构 | docs/05-db-schema.md | 数据模型设计 |
| 目录结构 | docs/06-directory-structure.md | 项目文件组织说明 |
| 开发步骤 | docs/07-dev-steps.md | 分阶段执行计划 |
| 开发日志 | dev-logs/ | 每日开发日志 |

## 开发指南

### 环境要求
- Node.js 18+
- npm 9+

### 启动前端
`ash
cd client
npm install
npm run dev
`

### 启动后端
`ash
cd server
npm install
npx prisma generate
npx prisma db push
npm run dev
`

## 设计风格
- 简约风格，主色白 + 浅灰
- 中文界面
- 响应式布局
