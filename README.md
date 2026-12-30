# 个人任务管理系统（TaskDesk）

《低代码开发实践》课程结课作品：录入任务、截止时间、状态、标签，看板推进状态，仪表盘统计完成率，支持导出 Excel。架构为 **Vercel 静态前端 + Serverless API + Supabase 数据库**。

- 技术栈：原生 HTML/CSS/JavaScript、Node.js Serverless Function、Supabase（PostgreSQL）、Vercel

## 文件结构

```
.
├── index.html             # 前端单文件（内联 CSS/JS，含落地页与应用界面）
├── api/
│   ├── state.js           # GET  /api/state   读取任务与目标全量数据
│   ├── tasks.js           # POST / PATCH / DELETE /api/tasks  任务增改删
│   └── goals.js           # POST / PATCH / DELETE /api/goals 目标增改删
├── supabase/schema.sql    # Supabase 建表脚本（SQL Editor 整段执行）
├── assets/                # 界面截图素材
├── 截图/                  # 课程交付截图
├── 导出示例_任务清单.xlsx  # 导出样例数据
├── package.json
├── vercel.json            # 函数时长配置
├── .env.example           # 环境变量模板
└── .gitignore
```

## 一、本地调试

```bash
npm install
npx vercel dev            # 打开 http://localhost:3000
```

未配置 Supabase 环境变量时，前端自动退回本机浏览器本地数据，功能仍可演示；控制台会提示缺少后端配置，属正常兜底行为。

## 二、部署上线（GitHub → Supabase → Vercel）

### 1. Supabase 建表

1. 在 Supabase 控制台新建项目，等待数据库初始化完成；
2. 进入 **SQL Editor**，粘贴 `supabase/schema.sql` 全文并执行；
3. 建好后到 **Project Settings → API** 复制 `Project URL` 和 `service_role` Key。

### 2. 推送到 GitHub

仓库已由本工程直接推送，默认分支 `main`。

### 3. Vercel 导入并配置环境变量

1. Vercel 控制台 **Add New → Project**，导入本 GitHub 仓库；
2. Framework Preset 选择 **Other**，无需构建命令，输出目录留空；
3. 进入 **Settings → Environment Variables**，填写：

| 变量名 | 说明 |
| --- | --- |
| `SUPABASE_URL` | Supabase 项目 URL，如 `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务端写入用密钥，**只放在服务端环境变量，不要写进前端代码** |

4. 保存后 **Redeploy** 发起生产部署。

### 4. 绑定自定义域名（后续需要时再配置）

在 Vercel 项目 **Settings → Domains** 添加自定义域名，按提示在域名 DNS 处添加对应的 CNAME 记录；生效后即可通过该域名访问。当前先用 Vercel 分配的默认域名上线。

## 接口一览

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/state` | 一次性返回 `{ tasks, goals }` |
| POST | `/api/tasks` | 新建任务，请求体为任务对象 |
| PATCH | `/api/tasks` | 更新任务，请求体 `{ id, patch }` |
| DELETE | `/api/tasks` | 删除任务，请求体 `{ id }` |
| POST | `/api/goals` | 新建学习目标 |
| PATCH | `/api/goals` | 更新目标，请求体 `{ id, patch }` |
| DELETE | `/api/goals` | 删除目标，请求体 `{ id }` |

任务字段（前端 camelCase ↔ 数据库 snake_case 由服务端转换）：`id, title, subject, tags, priority, due, est, actual, status, doneAt, goalId, note, repeat, createdAt`；目标字段：`id, name, type, subject, target, end`（数据库列名为 `end_date`）。

## 安全说明

- `service_role` Key 仅出现在 Vercel 服务端环境变量中，前端只调用本站 `/api` 接口，不直接持有数据库密钥；
- 仓库 `.gitignore` 已排除 `node_modules/`、`.env`，密钥不会随代码提交；
- 代码中所有数据库连接参数均从 `process.env` 读取，无硬编码密钥。

## 功能说明

- 今日待办 / 任务看板 / 数据仪表盘三个主视图，支持搜索、科目、标签、状态筛选；
- 任务状态：待开始、进行中、已完成、已取消；支持每日 / 每周重复任务；
- 仪表盘：总完成率、本周完成率、近 14 天趋势、标签分布、科目投入时长、连续达标；
- 导出：按当前筛选结果生成 Excel（14 列固定表头）；浏览器不支持表格组件时降级 CSV；
- AI 助手：未配置大模型接口时使用本地规则引擎拆解任务；配置兼容 OpenAI 的接口后由模型生成。
