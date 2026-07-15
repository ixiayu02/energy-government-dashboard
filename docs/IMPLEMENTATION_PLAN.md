# 能源政务隐私计算驾驶舱实施方案

> 状态：待确认。本文档是页面开发前的实施基线。任务书与用户指令优先于视觉参考图；确认前不进入 5 个业务页面的完整编码。

## 0. 当前初始化状态

- 项目目录：`C:/Users/1/Documents/project/energy-government-dashboard`
- 本地 Git 仓库：已初始化，当前分支为 `main`，尚无提交
- `.gitignore`：已创建，包含依赖、构建产物、环境变量、日志、覆盖率和编辑器目录等忽略规则
- Git：`2.45.1.windows.1`
- Node.js / npm：当前 PATH 与常见安装位置均未发现，Vite 初始化、依赖安装、开发服务器和构建检查尚不能执行
- 参考资料：已读取主任务书全文，并将 `能源政务.pptx` 的 5 个矢量页面只读导出到临时目录完成视觉审阅

Node.js/npm 可用后，首先执行 Vite React TypeScript 初始化、依赖安装、`npm run dev` 与 `npm run build`；两项验证成功后才创建 `chore: initialize energy government dashboard` 首次提交。

## 1. 项目目标与业务范围

项目是“能源 + 政务”隐私计算结果的前端驾驶舱。它展示电力、税务、宏观经济和其他能源数据经隐私求交、安全对齐与 MPC_NPZ 联合计算后形成的脱敏指标，不读取或展示敏感原始明细。

范围严格限制为 5 个业务页面：综合总览、经济运行、税电融合、低碳管理、行业画像。不开发隐私技术审计、模型训练、原始数据上传、脚本编辑、权限后台、真实消息推送、复杂 GIS 或后端平台。

隐私约束贯穿数据与展示：企业只使用类似 `8f23***91` 的脱敏标识；结果带统计期、区域、行业、任务与模型版本；页面只显示指标结果；Mock 数据明确标识为演示数据。

视觉参考图中的“隐私计算审计”导航与本项目范围冲突，最终导航将删除该项，不建立审计路由。综合总览保留紧凑的“隐私计算状态”模块，说明 MPC 模式、原始数据不出域、匹配样本数与结果可见范围。

## 2. 五个页面的信息架构

### 2.1 综合总览

- 6 个 KPI：税电融合指数、生产指数、销售指数、经济运行指数、企业低碳评分、碳排放总量
- 第一分析带：综合指数趋势、区域/行业排名切换
- 第二分析带：行业 Top 5、等级分布、隐私计算状态
- 底部：企业脱敏结果表，支持搜索、排序、分页
- 目的：把四个子页面的结果汇总为城市/区域级态势入口；所有总览数字可追溯到同一套底层 Mock/MPC 结果

### 2.2 经济运行

- 4 个 KPI：生产指数、经济运行指数、宏观压力指数、区域活跃度
- 图表：经济运行趋势、区域排名、产业贡献结构、波动区间分布、预警等级分布
- 辅助概览：需求、供给、活跃度、宏观压力等关键指标条目
- 底部：区域经济运行明细表
- 逻辑约束：宏观压力升高时，经济运行指数不得无理由大幅同步上升

### 2.3 税电融合

- 4 个 KPI：税电融合指数、电力活跃度、税务贡献度、缴费稳定度
- 图表：税电融合趋势、区域/行业排名、行业税电匹配热力图、企业等级分布
- 业务洞察：使用结论卡片解释匹配度、异常波动和关注对象，不输出原始电量或税额
- 底部：企业税电融合结果表

### 2.4 低碳管理

- 4 个 KPI：企业低碳评分、碳排放总量、平均碳排放强度、A 级企业占比
- 图表：碳排放趋势、能源结构、高耗能行业排名、低碳等级分布
- 内容：整改建议列表、简要隐私计算说明
- 底部：企业低碳管理明细表
- 降级策略：API 缺少产值/营收时，碳强度显示“数据待补充”；缺少煤炭/油品数据时，能源结构只展示可用类别并标注数据覆盖范围

### 2.5 行业画像

- 4 个 KPI：重点行业数、行业平均综合评分、生产活跃度均值、低碳水平均值
- 图表：行业综合排名、多维指标对比、行业指标热力图、综合评分区间分布
- 4 个重点行业画像卡片
- 底部：行业画像明细表
- 数据边界：只聚合前序流程的脱敏指标，不重复读取敏感原始数据

## 3. 路由结构

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 综合总览 | 默认入口 |
| `/economy` | 经济运行 | 区域与宏观经济态势 |
| `/tax-electric` | 税电融合 | 税务、电力联合指标 |
| `/low-carbon` | 低碳管理 | 碳排放与低碳治理 |
| `/industry` | 行业画像 | 行业聚合画像 |
| `*` | 路由兜底 | 回到综合总览或显示项目内 404 状态 |

路由使用 React Router 的嵌套路由：`AppShell` 持有公共侧栏和顶栏，业务页面通过 `Outlet` 渲染。不会创建 `/privacy-audit` 或等价路由。

## 4. 组件树

```text
App
└─ RouterProvider
   └─ AppShell
      ├─ Sidebar
      │  ├─ Brand
      │  └─ NavList (5 项)
      ├─ TopBar
      │  └─ GlobalFilterBar
      │     ├─ PeriodSelect
      │     ├─ RegionSelect
      │     ├─ IndustrySelect
      │     ├─ UpdatedAt
      │     ├─ RefreshButton
      │     └─ FullscreenButton
      └─ MainContent
         └─ Outlet
            ├─ OverviewPage
            ├─ EconomyPage
            ├─ TaxElectricPage
            ├─ LowCarbonPage
            └─ IndustryPage
```

跨页面复用组件：

```text
components/
├─ layout/   AppShell, Sidebar, TopBar, PageHeader, DashboardGrid
├─ cards/    KpiCard, InsightCard, IndustryProfileCard, PrivacyStatusCard
├─ charts/   ChartPanel, EChart, TrendChart, RankingChart,
│            DonutChart, HeatmapChart, MultiMetricChart
├─ tables/   TablePanel, DataTable, Pagination, SortButton, SearchField
├─ filters/  GlobalFilterBar, SelectField
└─ status/   StatusTag, LoadingState, EmptyState, ErrorState, DataCoverageNotice
```

状态与数据组件：

- `DashboardProvider`：保存全局筛选、刷新版本、更新时间和全屏状态
- `useDashboardQuery`：统一处理加载、错误、空数据、取消过期请求和重新加载
- `dashboardService`：隔离 Mock/API 数据源
- `metricAdapter`：独占 MPC 长表到页面 ViewModel 的转换职责
- ECharts 组件使用 `ResizeObserver` 自适应容器；重型图表模块按路由延迟加载，避免首屏一次性加载全部页面

## 5. 设计 Token

### 5.1 颜色

```css
:root {
  --bg-page: #06101e;
  --bg-sidebar: #071524;
  --bg-header: #051322;
  --bg-panel: #0b2033;
  --bg-panel-strong: #0d2941;
  --bg-control: #071a2c;
  --border-default: #154a70;
  --border-emphasis: #1676ad;

  --text-primary: #eaf5ff;
  --text-secondary: #8eaac0;
  --text-muted: #63839a;

  --accent-cyan: #21c7e8;
  --accent-blue: #247cff;
  --accent-violet: #755eea;
  --success: #38d98b;
  --warning: #f7b84b;
  --danger: #ef5b5b;

  --chart-grid: rgba(102, 163, 198, 0.16);
  --table-row-alt: rgba(21, 74, 112, 0.12);
  --focus-ring: 0 0 0 3px rgba(33, 199, 232, 0.24);
  --panel-glow: 0 0 18px rgba(24, 132, 190, 0.10);
}
```

语义约定：青/蓝用于主要数据；绿色用于正常或改善；橙色用于关注；红色用于预警。重要状态同时显示文本或图标，不只依赖颜色。

### 5.2 字体与字号

- 字体族：`Microsoft YaHei, PingFang SC, Noto Sans CJK SC, Arial, sans-serif`
- 正文/表格：12–14px
- 控件与标签：13–14px
- 面板标题：18–22px，600
- 页面标题：26–30px，700
- KPI 数值：34–44px，500–600，使用等宽数字特性
- 行高：正文 1.5；紧凑表格 1.35；标题 1.2

### 5.3 几何与间距

- 间距阶梯：4、8、12、16、20、24、32px
- 桌面栅格间距：14–16px
- 面板圆角：20px；KPI 卡片 18px；控件 6px；状态标签 4px
- 面板边框：1px 青蓝描边；仅使用轻量外发光
- 1920 宽度下侧栏 216px、顶栏约 88px、主内容内边距 16px
- 1440 及以下侧栏约 176px，KPI 字号和图表高度使用 `clamp()` 收缩
- 1366 宽度下允许顶栏筛选分行与页面纵向滚动，表格只在自身容器横向滚动

### 5.4 视觉参考提取

- 综合总览：6 KPI 横排、趋势 + 排名 + 状态/链路的高密度第一屏、底部宽表
- 经济运行：4 KPI、三列主图、双分布图与底部区域明细
- 税电融合：趋势、区域排名、行业热力图与结论卡片并列
- 低碳管理：青蓝为主、绿色强调改善、橙色用于能源结构与关注项
- 行业画像：排名、多序列对比、热力图、4 张重点行业卡片与行业明细表

参考图只用于设计比对，不会被嵌入网页或提交为页面背景。

## 6. 数据类型设计

核心领域类型：

```ts
type EntityType = 'enterprise' | 'region' | 'industry' | 'global'
type DataMode = 'mock' | 'api'
type StatusTone = 'normal' | 'attention' | 'warning' | 'unknown'

interface MetricResult {
  taskId: string
  metricCode: MetricCode
  entityType: EntityType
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

interface FilterQuery {
  period: string
  regionCode?: string
  industryCode?: string
}

interface KpiDatum {
  metricCode: MetricCode
  label: string
  value: number
  formattedValue: string
  unit?: string
  changeRate?: number
  statusText: string
  statusTone: StatusTone
  computationState: 'completed' | 'partial' | 'unavailable'
}

interface TrendPoint { period: string; value: number }
interface RankingDatum { entityCode: string; entityName: string; value: number; rank: number }
interface DistributionDatum { level: string; label: string; value: number; ratio: number }
interface PageResult<T> { items: T[]; page: number; pageSize: number; total: number }
interface ApiResponse<T> { code: number; message: string; data: T }
```

另设统一实体主数据：`EnterpriseProfile`、`RegionProfile`、`IndustryProfile`。100 家企业的区域和行业只在实体主数据中定义一次，各页面不得复制映射。

指标注册表 `metricDefinitions` 为每个指标声明名称、单位、小数位、正负方向、聚合方法（`sum`、`mean`、`weightedMean`、`ratio`、`last`）和允许的实体层级，避免把总量错误平均或把比例错误相加。

## 7. MPC 单列结果转换方案

`metricAdapter` 按以下流水线工作：

1. **边界标准化**：兼容 `compayny_id -> company_id`、`intertest_rate -> interestRate`；从可能拼接年月的企业 ID 中拆出 `enterprise_id_hash` 与 `stat_period`。
2. **格式校验**：验证统计期、数值、实体类型、脱敏 ID 与更新时间；坏记录转为可审计的适配错误，不进入页面聚合。
3. **版本去重**：相同“统计期 + 实体 + 指标”若有多条结果，按已选任务/模型版本和更新时间选取最新有效值，禁止混合不同模型版本。
4. **建立索引**：以 `period/entityType/entityId/metricCode` 建立 `Map`，避免页面筛选时反复扫描整张长表。
5. **应用全局筛选**：统一处理统计期、区域、行业，不在页面组件中拼接数据。
6. **按指标元数据聚合**：总量使用求和，指数使用均值或加权均值，比例使用分子/分母或加权值，排名使用稳定排序。
7. **生成 ViewModel**：暴露 `toKpis`、`toTrend`、`toRankings`、`toDistribution`、`toEnterpriseRows`、`toIndustryRows` 等纯函数。
8. **缺失与覆盖率**：返回 `dataAvailability` 与缺失指标列表；API 缺字段时显示降级状态，不用 Mock 值冒充真实值。

Mock 与 API 都先进入同一 canonical `MetricResult[]`，再由适配器生成页面模型，从而保证趋势末点、当前 KPI、排名和表格汇总口径一致。

## 8. Mock/API 双模式方案

`.env.example`：

```text
VITE_DATA_MODE=mock
VITE_API_BASE_URL=/api
```

服务抽象：

```ts
interface DashboardService {
  getFilters(): Promise<FilterOptions>
  getOverview(query: FilterQuery): Promise<OverviewViewModel>
  getEconomy(query: FilterQuery): Promise<EconomyViewModel>
  getTaxElectric(query: FilterQuery): Promise<TaxElectricViewModel>
  getLowCarbon(query: FilterQuery): Promise<LowCarbonViewModel>
  getIndustry(query: FilterQuery): Promise<IndustryViewModel>
}
```

- `VITE_DATA_MODE=mock`：`MockDashboardService` 从统一、确定性生成的实体主数据与长表指标中读取，无后端可完整运行。
- `VITE_DATA_MODE=api`：`ApiDashboardService` 使用 `apiClient` 和 `VITE_API_BASE_URL`；页面不出现硬编码 URL。
- 首选后端聚合接口 `/dashboard/*`；若后端提供 `/metric-results` 长表，则复用同一 `metricAdapter`。
- 独立请求并行发起，页面切换或筛选变化时使用 `AbortController` 取消过期请求。
- 统一处理 HTTP 错误、业务 `code` 错误、超时、空数组和部分字段缺失。

Mock 生成方案：固定种子生成 12 个统计期、7 个区域、12 个行业、100 家脱敏企业。先生成稳定实体主数据，再由同一组基础因子派生经济、税电、低碳和行业指标；通过相关性规则保证碳排下降通常对应低碳评分改善，宏观压力升高压制经济运行指数。Mock 页面明确显示“演示数据”。

## 9. 页面开发与验证顺序

1. 完成 Node/npm 环境修复，初始化 Vite React TypeScript，安装依赖，运行开发服务器和构建，创建首次提交。
2. 建立 AppShell、5 路由、设计 Token、全局筛选与状态组件。
3. 建立领域类型、统一 Mock 实体、MPC 适配器、Mock/API service。
4. 综合总览：浏览器检查 1920×1080，截图，与综合总览参考比对，修正，构建，提交。
5. 经济运行：同样完成浏览器截图、比对、修正、构建与提交。
6. 税电融合：同上。
7. 低碳管理：同上，并验证 API 数据缺失时的降级展示。
8. 行业画像：同上，并验证来自前序指标的聚合一致性。
9. 全局交互、搜索/排序/分页、加载/空/错状态联调。
10. 响应式专项：1920×1080、1440×900、1366×768；修复整体横向滚动、重叠、裁切和图表 resize。
11. 最终执行 build、lint、test（若存在）、路由/控制台/模式切换/敏感信息检查，产出 5 张最终浏览器截图和 README。

每页视觉验收至少比对：导航与顶栏、首屏栅格、字号层级、面板/描边色、图表密度、表格列宽、状态语义、响应式折行。实现截图与参考图会通过图像查看工具进行同轮检查。

## 10. Git 分支与提交计划

首次提交只在 Vite 初始化、开发服务器和构建均验证成功后创建：

```text
main
└─ chore: initialize energy government dashboard
```

随后使用用户指定的短期功能分支，验证通过后合并回 `main`：

| 分支 | 主要提交 |
| --- | --- |
| `feature/app-shell` | `feat: build app shell and global navigation` |
| `feature/data-adapter` | `feat: add mock data service and MPC metric adapter` |
| `feature/overview-page` | `feat: implement overview dashboard` |
| `feature/economy-page` | `feat: implement economy dashboard` |
| `feature/tax-electric-page` | `feat: implement tax electric dashboard` |
| `feature/low-carbon-page` | `feat: implement low carbon dashboard` |
| `feature/industry-page` | `feat: implement industry profile dashboard` |
| `fix/responsive-layout` | `fix: improve responsive dashboard layouts` |
| `main` | `docs: complete delivery guide and API integration notes` |

每次提交前执行 `git status`、`git diff`、`npm run build`，并在适用时执行 lint/test。禁止 `git reset --hard` 与 `git push --force`。当前没有远程仓库，因此只创建本地提交；README 将说明 `git remote add origin <URL>` 与首次推送步骤，不虚构远程地址。

## 确认点

确认本方案并解决 Node.js/npm 环境后，才进入 Vite 初始化和完整页面开发。当前不会创建伪造的构建结果或首次提交。
