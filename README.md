# 能源 + 政务隐私计算综合驾驶舱

基于 React、TypeScript、Vite 和 Apache ECharts 的能源政务数据驾驶舱。项目展示多方数据经隐私求交、安全对齐和 MPC 联合计算后形成的脱敏指标，前端不读取、不展示企业原始税务、电力或经营明细。

当前仓库可在无后端条件下以 Mock 模式完整运行，也可通过环境变量切换到 API Service。项目只包含综合总览、经济运行、税电融合、低碳管理和行业画像 5 个业务页面，不包含“隐私技术审计”独立页面或路由。

## 已实现能力

- 5 个按路由延迟加载的驾驶舱页面，统一深色科技风设计系统
- 统计期、区域、行业三级全局筛选，KPI、图表和表格同步更新
- 刷新与浏览器全屏操作，无无响应占位按钮
- ECharts 趋势、排名、环图、分组柱图和热力图，支持悬浮提示与容器自适应
- 通用 KPI 卡片、图表面板、表格面板、状态标签和加载/空/错误状态
- 表格搜索、列排序、分页和容器内横向滚动
- Mock/API 双模式 Service 层，页面不硬编码接口地址
- `metricAdapter` 统一完成 MPC 单列长表标准化、聚合、趋势、排名和明细转换
- 12 个统计期、7 个区域、12 个行业、100 家脱敏企业的确定性模拟数据
- 1920×1080、1440×900、1366×768 三档自动化响应式回归

## 技术栈

| 类型 | 技术 |
| --- | --- |
| 前端 | React 19、React Router 7、TypeScript 6 |
| 工程 | Vite 8、ESLint 10 |
| 可视化 | Apache ECharts 6、echarts-for-react |
| 样式 | CSS Variables + 模块化样式文件 |
| 浏览器测试 | Playwright 1.61 |
| 版本管理 | 本地 Git，主分支 `main` |

开发环境验证版本：Git `2.45.1.windows.1`、Node.js `24.18.0`、npm `11.16.0`。

## 页面路由

| 路由 | 页面 | 主要内容 |
| --- | --- | --- |
| `/` | 综合总览 | 6 个核心 KPI、综合趋势、区域/行业排名、低碳分布、隐私计算状态、企业明细 |
| `/economy` | 经济运行 | 运行趋势、区域排名、产业贡献、波动/预警分布、区域明细 |
| `/tax-electric` | 税电融合 | 税电趋势、区域排名、行业匹配热力图、融合洞察、企业明细 |
| `/low-carbon` | 低碳管理 | 碳排趋势、能源结构、高耗能行业、治理建议、企业低碳明细 |
| `/industry` | 行业画像 | 行业排名、多维对比、热力图、重点行业卡片、行业明细 |

未知路由自动重定向到综合总览；不存在隐私审计路由。

## 目录结构

```text
energy-government-dashboard/
├─ deploy/                     Nginx 与 Docker Compose 部署配置
├─ docs/                       实施方案、接口清单、视觉差异与 QA 记录
├─ screenshots/                5 个页面的实际浏览器截图
├─ scripts/                    截图与响应式/API 模式检查脚本
├─ src/
│  ├─ app/                     Router、AppShell、全局 Dashboard Context
│  ├─ assets/                  项目内可复用资源说明
│  ├─ components/
│  │  ├─ cards/                KPI 卡片
│  │  ├─ charts/               ECharts 注册、主题和图表配置
│  │  ├─ filters/              全局筛选栏
│  │  ├─ layout/               品牌、侧栏、面板等布局组件
│  │  ├─ status/               加载、空、错误、状态标签
│  │  └─ tables/               搜索/排序/分页表格
│  ├─ data/                    类型、指标定义、API Client、Service、适配器
│  ├─ hooks/                   统一数据请求 Hook
│  ├─ mocks/                   统一实体与页面 ViewModel
│  ├─ pages/                   5 个业务页面
│  └─ styles/                  Token、全局、布局、组件和页面样式
├─ .env.example                通用环境变量示例
├─ .env.development.example    本地 Mock 配置示例
├─ .env.production.example     生产 API 配置示例
├─ Dockerfile                  Node 构建 + Nginx 运行镜像
├─ package.json
└─ vite.config.ts
```

## 安装与运行

建议使用 Node.js 20 或更新的稳定 LTS 版本。

```bash
npm install
npm run dev
```

默认开发地址由 Vite 输出，通常为 `http://localhost:5173/`。

Windows PowerShell 如因执行策略阻止 `npm.ps1`，可直接使用等价的 `npm.cmd`：

```powershell
npm.cmd install
npm.cmd run dev
```

构建、代码检查与自动化回归：

```bash
npm run build
npm run lint
npm run test
```

`npm run test` 会启动本地生产预览，对 5 个路由分别在 1920×1080、1440×900、1366×768 下检查整体横向溢出、导航选中态、KPI 数量、ECharts 画布和控制台错误/警告。

生成 5 张 1920×1080 页面截图：

```bash
node scripts/capture-screenshots.mjs
```

也可仅生成单页，例如：

```bash
node scripts/capture-screenshots.mjs low-carbon
```

## Mock / API 模式切换

复制环境变量示例：

```bash
cp .env.example .env.local
```

Mock 模式（默认）：

```dotenv
VITE_DATA_MODE=mock
VITE_API_BASE_URL=/api
```

API 模式：

```dotenv
VITE_DATA_MODE=api
VITE_API_BASE_URL=https://your-api-host.example/api
```

环境变量在 Vite 构建时注入，切换后需要重启开发服务器或重新构建。不要把真实数据库密码、API Token、私钥、证书或生产内网配置放入 `.env.example` 或提交到 Git。

页面只调用 `dashboardService`；接口基地址只由 `apiClient` 读取，组件中没有硬编码 API 地址。接口响应约定：

```ts
interface ApiResponse<T> {
  code: number       // 0 或 200 表示成功
  message: string
  data: T
}
```

详细端点、字段和后端待办见 [真实接口接入清单](docs/API_INTEGRATION.md)。

## MPC 单列结果适配逻辑

`src/data/metricAdapter.ts` 是页面处理 MPC 长表结果的唯一入口，页面组件不拼接单列结果。

1. 兼容历史拼写：`compayny_id → company_id`、`intertest_rate → interestRate`。
2. 从可能带 `YYYYMM` 后缀的企业标识中拆出脱敏 ID 与统计期。
3. 校验任务、指标、实体、统计期和数值；无效记录直接报适配错误。
4. 使用“统计期 + 实体类型 + 实体 ID + 指标 + 模型版本”去重，并保留更新时间最新记录。
5. 统一应用统计期、区域、行业筛选。
6. 按指标注册表执行求和、均值、加权均值或最新值聚合。
7. 生成 KPI、趋势、排名、等级分布、企业/区域/行业行模型。

Canonical 长表字段：

```ts
interface MetricResult {
  taskId: string
  metricCode: MetricCode
  entityType: 'enterprise' | 'region' | 'industry' | 'global'
  entityIdHash: string
  statPeriod: string
  regionCode?: string
  regionName?: string
  industryCode?: string
  industryName?: string
  metricValue: number
  metricLevel?: string
  modelVersion?: string
  updateTime: string
}
```

## Mock 数据规则与限制

- 统计期：2025-07 至 2026-06，共 12 期；趋势图默认展示截至当前筛选期的最近 6 期。
- 区域：7 个演示区域；行业：12 个演示行业；企业：100 个固定脱敏实体。
- 企业标识仅使用类似 `8f23***91` 的掩码，不包含真实统一社会信用代码。
- 同一企业的区域与行业在所有页面中保持不变，所有页面从同一份 `MetricResult[]` 聚合。
- 趋势末点与 KPI 使用同一适配器口径；碳排放下降时低碳评分通常改善；宏观压力会压制经济运行指标。
- 模拟指标仅用于交互和视觉验收，不能作为真实政策或经营判断依据。
- 碳强度、能源折标系数、等级阈值和治理建议均为演示口径，生产接入前必须由业务方确认。

## 浏览器截图

- [综合总览](screenshots/overview.png)
- [经济运行](screenshots/economy.png)
- [税电融合](screenshots/tax-electric.png)
- [低碳管理](screenshots/low-carbon.png)
- [行业画像](screenshots/industry.png)

截图由 Playwright 从实际运行页面生成，不是参考图或页面背景。参考 PPTX 仅用于比对，不提交其导出图片。

## Git 使用与提交记录

项目已初始化本地 Git 仓库，功能分支均以 fast-forward 方式合并到 `main`，未执行历史重写。查看完整记录：

```bash
git log --oneline --decorate --all --graph
```

当前主要提交：

```text
chore: initialize energy government dashboard
feat: build app shell and global navigation
feat: add mock data service and MPC metric adapter
feat: implement overview dashboard
feat: implement economy dashboard
feat: implement tax electric dashboard
feat: implement low carbon dashboard
feat: implement industry profile dashboard
fix: improve responsive dashboard layout
docs: complete delivery guide and API integration notes
```

尚未配置远程仓库。获得真实仓库地址后执行：

```bash
git remote add origin <真实远程仓库地址>
git remote -v
git push -u origin main
```

不要把占位地址当成真实 remote，也不要使用 `git push --force`。

## 部署建议

1. 在 CI 中固定受支持的 Node LTS 版本，执行 `npm ci && npm run build && npm run lint && npm run test`。
2. 将 `dist/` 部署到 Nginx、对象存储静态站点或企业前端托管平台。
3. 配置 SPA fallback，使未知静态路径回落到 `index.html`。
4. 同源部署时将 `/api` 反向代理到后端；跨域部署时配置白名单 CORS 和 HTTPS。
5. 生产环境由服务端控制身份鉴权、结果授权、审计和字段脱敏，前端环境变量不存放任何秘密。
6. ECharts 共享图表包约 221 KB gzip；如首屏网络预算更严，可继续按图表类型拆分异步模块。
7. 可使用仓库内 `Dockerfile` 和 `deploy/docker-compose.example.yml` 构建 Nginx 容器；API 模式需先配置 `deploy/nginx.conf` 中的真实后端代理。

## 已知限制

- 当前默认使用 Mock 数据，未连接真实 MPC 任务、权限系统或数据质量平台。
- API 模式约定聚合 ViewModel 或 canonical 长表结构，需后端按接入清单提供字段。
- 表格当前为前端分页，真实数据量较大时应切换为后端分页与排序。
- 暂未实现用户登录、角色权限、结果导出、消息推送和复杂 GIS；这些均不在本次范围内。
- 浏览器全屏依赖 Fullscreen API，必须由用户点击触发，且受浏览器策略限制。

更多验收证据见 [QA 报告](docs/QA_REPORT.md) 与 [视觉一致性记录](docs/FIDELITY_LEDGER.md)。

完整的开发、配置、部署、联调、安全与故障处理说明见 [项目详细说明书](docs/项目详细说明书.md)。生产部署示例位于 `Dockerfile` 与 `deploy/` 目录。
