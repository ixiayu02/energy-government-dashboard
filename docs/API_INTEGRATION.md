# 真实接口接入清单

本文档用于将当前 Mock 驾驶舱切换为真实后端或 MPC 结果服务。前端已具备 API Service、类型和错误状态；以下字段、口径与安全约束仍需后端和业务方确认。

## 1. 通用约定

- 基地址：`VITE_API_BASE_URL`，默认 `/api`。
- 请求方式：当前均为 `GET`。
- 查询参数：`period=YYYY-MM`、可选 `regionCode`、可选 `industryCode`。
- 响应包：`{ code: 0 | 200, message: string, data: T }`。
- 时间：推荐 ISO 8601 或 `YYYY-MM-DD HH:mm:ss`，必须明确时区。
- 数值：必须返回 JSON number，不返回带千分位或单位的字符串。
- 空数据：成功但无结果时返回空数组/空模型，不使用 404 表示业务空数据。
- 错误：使用合适 HTTP 状态码，并在 `message` 中提供可展示的脱敏错误说明。
- 取消：后端应允许客户端通过 `AbortController` 中止过期筛选请求。

## 2. 已定义端点

| 端点 | 返回类型 | 用途 |
| --- | --- | --- |
| `GET /dashboard/filters` | `FilterOptions` | 统计期、区域、行业选项 |
| `GET /dashboard/overview` | `OverviewViewModel` | 综合总览聚合结果 |
| `GET /dashboard/economy` | `EconomyViewModel` | 经济运行聚合结果 |
| `GET /dashboard/tax-electric` | `TaxElectricViewModel` | 税电融合聚合结果 |
| `GET /dashboard/low-carbon` | `LowCarbonViewModel` | 低碳管理聚合结果 |
| `GET /dashboard/industries` | `IndustryViewModel` | 行业画像聚合结果 |
| `GET /metric-results` | `MetricResult[]` | MPC 单列长表原始结果（脱敏） |

后端可直接返回页面 ViewModel，也可只提供 `/metric-results` 并由前端 `MetricAdapter` 聚合。生产环境建议固定一种主路径，避免同一指标同时来自两种口径。

## 3. canonical MPC 长表必需字段

| 字段 | 必需 | 说明 |
| --- | --- | --- |
| `taskId` | 是 | MPC 计算任务 ID；不得含凭证或内网地址 |
| `metricCode` | 是 | 必须属于前端 `MetricCode` 联合类型 |
| `entityType` | 是 | `enterprise` / `region` / `industry` / `global` |
| `entityIdHash` | 是 | 企业只允许类似 `8f23***91` 的脱敏标识 |
| `statPeriod` | 是 | `YYYY-MM` |
| `metricValue` | 是 | 有限数值 |
| `updateTime` | 是 | 结果更新时间 |
| `regionCode/name` | 企业/区域结果需要 | 支持筛选与展示 |
| `industryCode/name` | 企业/行业结果需要 | 支持筛选与展示 |
| `metricLevel` | 建议 | A/B/C/D；缺失时前端按演示阈值推导 |
| `modelVersion` | 建议 | 防止不同模型版本混合聚合 |

后端如仍使用 `company_id`、误拼 `compayny_id` 或将年月拼接到企业标识末尾，适配器可兼容，但正式接口应尽快统一为 canonical 字段。

## 4. 需要提供的指标

### 综合与经济运行

`tax_electric_index`、`production_index`、`sales_index`、`economic_operation_index`、`power_operation_index`、`profit_index`、`macro_pressure_index`、`macro_environment_index`、`region_activity_index`、`warning_level`、`change_rate`。

### 税电融合

`electric_activity_index`、`tax_contribution_index`、`payment_stability_index`、`sales_warning_level`。

### 低碳管理

`low_carbon_score`、`carbon_total`、`carbon_intensity`、`power_ratio`、`coal_ratio`、`oil_ratio`、`gas_ratio`、`carbon_level`、`carbon_change_rate`。

### 行业画像

`production_activity`、`tax_contribution`、`sales_activity`、`industry_score`、`enterprise_count`、`rank_no`。

## 5. 仍需业务/后端确认的字段与口径

1. **碳强度分母**：确认使用产值、营收、增加值还是其他口径；必须提供分母来源、单位和缺失处理规则。
2. **能源结构**：提供电力、煤炭、天然气、油品的完整折标量或已归一化占比；说明折标系数版本。
3. **指标阈值**：确认 A/B/C/D、正常/关注/预警阈值及不同指标“越高越好/越低越好”的方向。
4. **聚合权重**：指数是简单均值、企业规模加权、产值加权还是后端已聚合；不能混用。
5. **宏观压力**：明确压力指数构成及对经济运行指数的权重，避免前后端趋势矛盾。
6. **任务元数据**：提供 `taskId`、`modelVersion`、参与方数量、样本对齐数、授权范围和任务完成状态。
7. **数据质量**：建议补充指标覆盖率、缺失数量、异常数量、质量规则版本和最近校验时间。
8. **分页排序**：生产企业数据量超过前端可控范围时，增加 `page`、`pageSize`、`sortBy`、`sortOrder`、`total`。
9. **更新时间**：区分数据统计期、MPC 任务完成时间和接口缓存更新时间。
10. **区域/行业字典**：提供稳定 code，不以中文名称作为关联键；明确停用和历史映射规则。

## 6. 安全与隐私要求

- 禁止返回真实统一社会信用代码、企业名称、税号、户号、联系人、地址、原始电量、原始税额或可逆加密标识。
- `entityIdHash` 必须不可逆或经过合规脱敏；前端只展示掩码版本。
- API Token、数据库密码、私钥、证书和生产内网配置只保存在服务端安全配置中。
- 身份认证、权限校验、结果授权、频控和审计必须由后端执行，不能依赖前端隐藏控件。
- 日志不得记录完整查询凭证或未脱敏响应；错误信息不得泄露 SQL、文件路径或内部拓扑。
- 生产环境强制 HTTPS，并配置严格 CORS 白名单与安全响应头。

## 7. 联调验收

- 5 个端点在统计期/区域/行业组合下返回一致实体口径。
- 总览 KPI 可由子页面/长表聚合复算；趋势末点与当前 KPI 一致。
- 同一脱敏企业跨页面的区域和行业不变化。
- 碳排放下降时低碳评分变化符合已确认规则；宏观压力升高不会无解释地提升经济运行指数。
- 空数组、HTTP 错误、业务错误和请求取消均能显示正确状态，不残留旧数据。
- 1000+ 行场景采用后端分页后，搜索、排序和总数准确。
- 响应中不存在真实企业标识、凭证和未脱敏样本。

