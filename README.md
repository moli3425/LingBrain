# LingBrain

一个 AI 驱动的自适应学习平台。用户可以创建知识库、生成个性化试题、组建学习圈子、参与挑战赛，系统会根据学习轨迹持续优化出题策略，实现千人千面的自适应学习。

> **声明**：本系统的核心定位是教育辅助，不作为任何形式的"押题"工具。

## 快速开始

> 启动 LingBrain 最简单的方式是通过 Docker Compose。请确保已安装 [Docker](https://docs.docker.com/get-started/get-docker/) 和 [Docker Compose](https://docs.docker.com/compose/install/)。

```bash
git clone https://github.com/moli3425/LingBrain.git
cd LingBrain
cp .env.example .env
```

编辑 `.env` 文件设置数据库密码，然后：

```bash
docker compose up -d --build
```

## 访问应用

默认启动在 8000 端口：http://localhost:8000

- 首次访问时自动跳转到部署引导向导，完成管理员账号创建、LLM、向量模型和 OCR 的配置后即可开始使用
- 未配置的功能项可跳过，稍后在 系统管理 → 系统设置 中补充

## 本地开发

```bash
# 后端
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# 前端
cd frontend
npm install
npm run dev
```

## 技术栈

[FastAPI](https://github.com/fastapi/fastapi) · [PostgreSQL](https://github.com/postgres/postgres) · [pgvector](https://github.com/pgvector/pgvector) · [SQLModel](https://github.com/fastapi/sqlmodel) · [LangChain](https://github.com/langchain-ai/langchain) · [LangGraph](https://github.com/langchain-ai/langgraph) · [OpenAI](https://github.com/openai/openai-python) · [Redis](https://github.com/redis/redis) · [React](https://github.com/facebook/react) · [React Router](https://github.com/remix-run/react-router) · [Zustand](https://github.com/pmndrs/zustand) · [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) · [Radix UI](https://github.com/radix-ui/primitives) · [Recharts](https://github.com/recharts/recharts) · [KaTeX](https://github.com/KaTeX/KaTeX) · [TypeScript](https://github.com/microsoft/TypeScript) · [Vite](https://github.com/vitejs/vite) · [Docker Compose](https://github.com/docker/compose)

## 许可证

AGPL v3。详见 [LICENSE](LICENSE) 文件。
