# 能源 + 政务隐私计算综合驾驶舱

基于 React、TypeScript、Vite 和 Apache ECharts 构建的隐私计算结果展示前端。项目仅展示 MPC 产出的脱敏指标、聚合结果、等级、趋势和模型元信息；不展示企业原始税务、电费或金融明细。

## 页面与路由

| 路由 | 模块 | 展示重点 |
| --- | --- | --- |
| `/` | 综合总览 | 税电融合、生产、销售、信心、经济运行五类指数与隐私计算状态 |
| `/tax-electric` | 税电融合 | 用电活跃度、税务贡献度、缴费稳定度、税电融合指数 |
| `/production` | 生产指数 | 三次产业用电指数、产业利润指数、区域生产活跃度 |
| `/sales` | 销售指数 | 基于税务特征的销售指数、计税依据/实缴活跃度、等级分布 |
| `/confidence` | 信心指数 | 用电稳定度、收入/交易相对行业指数、违约风险等级 |
| `/economy` | 经济运行 | 经济运行指数、宏观环境、宏观压力与区域预警 |

顶部统计期、区域、行业筛选会同步影响当前页面的 KPI、图表与明细表。未知路由自动跳转至综合总览。

## 字段口径

### 税电融合

样本由电力和税务数据以企业标识密态对齐。可用特征包含 `Energy_Volume`、`Operating_Capacity`、`Tax_Basis`、`Paid_Tax`、`Actual_Payment_Amount` 等；前端只接收 `tax_electric_index`、`electric_activity_index`、`tax_contribution_index`、`payment_stability_index` 等模型结果。

### 生产与经济运行

区域级模型使用 `area_id` 关联电力与宏观数据。电力侧字段包括 `primary_power`、`secondary_power`、`tertiary_power`、`living_power`；宏观侧包括 `primary_profit`、`secondary_profit`、`tertiary_profit`、`inflation_rate`、`interest_rate`。页面展示 `production_index`、`power_activity_index`、`macro_environment_index`、`macro_pressure_index`、`economic_operation_index` 等结果。

### 销售指数

销售指数由税务特征建模，**不等同于直接展示企业销售额**。页面展示 `sales_index`、`tax_basis_index`、`tax_payment_index`、`taxable_quantity_index` 与 `sales_warning_level`；原始计税依据、应税数量及实缴金额不出域。

### 信心指数

信心指数由用电行为和金融经营特征联合建模。页面仅展示 `confidence_index`、`power_stability_index`、`income_vs_industry_index`、`transaction_vs_industry_index`、`default_risk_probability` 等标准化结果或等级，不展示原始收入、交易和贷款金额。

## API 契约

接口响应统一为：

```ts
interface ApiResponse<T> {
  code: number // 0 或 200 代表成功
  message: string
  data: T
}
```

页面服务端点：

- `GET /dashboard/filters`
- `GET /dashboard/overview`
- `GET /dashboard/tax-electric`
- `GET /dashboard/production`
- `GET /dashboard/sales`
- `GET /dashboard/confidence`
- `GET /dashboard/economy`

所有模型结果至少应包含 `stat_period`、区域/行业维度（适用时）、`entity_id_hash`（企业级适用时）、`metric_code`、`metric_value`、`metric_level`、`model_version`、`update_time`。`metricAdapter` 负责兼容 `interest_rate/intertest_rate`、`Paid_Tax/已缴税额`、`Actual_Payment_Amount/实缴金额` 等历史字段命名。

如果后端尚未返回销售或信心模型结果，页面应返回空数组并显示“暂未产出模型结果”；前端不得根据原始字段自行冒充真实模型计算。

## 运行与验证

```bash
npm install
npm run dev
npm run build
npm run lint
npm run test
npm run test:api
```

默认使用 Mock 数据。通过环境变量切换真实 API：

```dotenv
VITE_DATA_MODE=api
VITE_API_BASE_URL=https://your-api-host.example/api
```

Mock 与 API 模式均通过 `dashboardService` 访问；页面组件不硬编码接口地址。
