import type { EChartsOption } from 'echarts'
import type { DistributionDatum, RankingDatum, TrendSeries } from '../../data/types'
import { chartColors, tooltipStyle } from './chartTheme'

export function trendChartOption(series: TrendSeries[]): EChartsOption {
  const periods = series[0]?.values.map((item) => item.period) ?? []
  return {
    animationDuration: 420,
    color: chartColors,
    tooltip: { ...tooltipStyle, trigger: 'axis' },
    legend: {
      top: 0,
      right: 8,
      itemWidth: 13,
      itemHeight: 8,
      textStyle: { color: '#8eaac0', fontSize: 12 },
    },
    grid: { left: 48, right: 22, top: series.length > 1 ? 42 : 20, bottom: 32 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: periods,
      axisLine: { lineStyle: { color: '#28506b' } },
      axisTick: { show: false },
      axisLabel: { color: '#8eaac0', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8eaac0', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(102, 163, 198, 0.14)' } },
    },
    series: series.map((item, index) => ({
      name: item.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      showSymbol: true,
      data: item.values.map((point) => point.value),
      lineStyle: { width: index === 0 ? 3.5 : 2.5 },
      areaStyle: index === 0 ? { opacity: 0.08 } : undefined,
    })),
  }
}

export function rankingChartOption(data: RankingDatum[], color = '#2388f2'): EChartsOption {
  return {
    animationDuration: 380,
    tooltip: { ...tooltipStyle, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 82, right: 42, top: 8, bottom: 20 },
    xAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { show: false },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: data.map((item) => item.entityName),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8eaac0', fontSize: 12 },
    },
    series: [{
      type: 'bar',
      data: data.map((item, index) => ({
        value: item.value,
        itemStyle: { color: index === 0 ? '#1fd5e6' : color },
      })),
      barWidth: 16,
      showBackground: true,
      backgroundStyle: { color: 'rgba(1, 14, 27, 0.56)' },
      label: { show: true, position: 'right', color: '#d9edfa', fontSize: 11 },
    }],
  }
}

export function donutChartOption(data: DistributionDatum[], centerLabel: string, centerValue: string): EChartsOption {
  return {
    animationDuration: 420,
    color: chartColors,
    tooltip: { ...tooltipStyle, trigger: 'item', formatter: '{b}<br/>{c}（{d}%）' },
    legend: {
      orient: 'vertical',
      right: 8,
      top: 'middle',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: { color: '#c5d9e7', fontSize: 12 },
      formatter: (name: string) => {
        const item = data.find((entry) => entry.label === name)
        return `${name}  ${item?.ratio ?? 0}%`
      },
    },
    graphic: [
      { type: 'text', left: '23%', top: '41%', style: { text: centerLabel, fill: '#8eaac0', fontSize: 12 } },
      { type: 'text', left: '25%', top: '53%', style: { text: centerValue, fill: '#eaf5ff', fontSize: 24, fontWeight: 700 } },
    ],
    series: [{
      type: 'pie',
      radius: ['56%', '80%'],
      center: ['31%', '50%'],
      avoidLabelOverlap: true,
      label: { show: false },
      data: data.map((item) => ({ name: item.label, value: item.value })),
    }],
  }
}

export interface HeatmapDatum {
  xName: string
  yName: string
  value: number
}

export function matrixHeatmapOption(data: HeatmapDatum[]): EChartsOption {
  const xNames = [...new Set(data.map((item) => item.xName))]
  const yNames = [...new Set(data.map((item) => item.yName))]
  const values = data.map((item) => item.value)
  const min = values.length ? Math.floor(Math.min(...values) / 5) * 5 : 0
  const max = values.length ? Math.ceil(Math.max(...values) / 5) * 5 : 100
  return {
    animationDuration: 380,
    tooltip: {
      ...tooltipStyle,
      position: 'top',
      formatter: (params) => {
        const value = (params as { value?: [number, number, number] }).value
        return value ? `${yNames[value[1]]}<br/>${xNames[value[0]]}：${value[2].toFixed(1)}` : ''
      },
    },
    grid: { left: 96, right: 20, top: 10, bottom: 58 },
    xAxis: {
      type: 'category',
      data: xNames,
      axisLine: { lineStyle: { color: '#28506b' } },
      axisTick: { show: false },
      axisLabel: { color: '#a9c0d1', fontSize: 11, interval: 0, rotate: 28 },
    },
    yAxis: {
      type: 'category',
      data: yNames,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#a9c0d1', fontSize: 11 },
    },
    visualMap: {
      min,
      max,
      show: false,
      calculable: true,
      inRange: { color: ['#0d62b8', '#1ecbd5', '#f5cc49', '#f05b4f'] },
    },
    series: [{
      type: 'heatmap',
      data: data.map((item) => [xNames.indexOf(item.xName), yNames.indexOf(item.yName), item.value]),
      label: { show: false },
      itemStyle: { borderColor: '#08283f', borderWidth: 1 },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0, 220, 255, .35)' } },
    }],
  }
}

export interface GroupedBarDatum {
  category: string
  seriesName: string
  value: number
}

export function groupedBarChartOption(data: GroupedBarDatum[]): EChartsOption {
  const categories = [...new Set(data.map((item) => item.category))]
  const seriesNames = [...new Set(data.map((item) => item.seriesName))]
  return {
    animationDuration: 400,
    color: chartColors,
    tooltip: { ...tooltipStyle, trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {
      top: 0,
      right: 4,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { color: '#8eaac0', fontSize: 11 },
    },
    grid: { left: 50, right: 20, top: 44, bottom: 56 },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { lineStyle: { color: '#28506b' } },
      axisTick: { show: false },
      axisLabel: { color: '#9ab3c5', fontSize: 11, interval: 0, rotate: 25 },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLine: { show: false },
      axisLabel: { color: '#8eaac0', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(102, 163, 198, 0.14)' } },
    },
    series: seriesNames.map((seriesName) => ({
      name: seriesName,
      type: 'bar',
      barMaxWidth: 18,
      data: categories.map((category) => data.find((item) => item.category === category && item.seriesName === seriesName)?.value ?? 0),
    })),
  }
}
