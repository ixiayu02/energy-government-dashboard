import { memo } from 'react'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import { BarChart, HeatmapChart, LineChart, PieChart, RadarChart } from 'echarts/charts'
import {
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

echarts.use([
  BarChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
  CanvasRenderer,
])

interface EChartProps {
  option: EChartsOption
  height?: number | string
  className?: string
}

function EChartComponent({ option, height = '100%', className = '' }: EChartProps) {
  return (
    <ReactEChartsCore
      className={className}
      echarts={echarts}
      notMerge
      option={option}
      opts={{ renderer: 'canvas' }}
      style={{ height, width: '100%' }}
    />
  )
}

export const EChart = memo(EChartComponent)
