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
      itemWidth: 10,
      itemHeight: 6,
      textStyle: { color: '#8eaac0', fontSize: 10 },
    },
    grid: { left: 42, right: 18, top: series.length > 1 ? 36 : 18, bottom: 28 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: periods,
      axisLine: { lineStyle: { color: '#28506b' } },
      axisTick: { show: false },
      axisLabel: { color: '#8eaac0', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8eaac0', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(102, 163, 198, 0.14)' } },
    },
    series: series.map((item, index) => ({
      name: item.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: true,
      data: item.values.map((point) => point.value),
      lineStyle: { width: index === 0 ? 3 : 2 },
      areaStyle: index === 0 ? { opacity: 0.08 } : undefined,
    })),
  }
}

export function rankingChartOption(data: RankingDatum[], color = '#2388f2'): EChartsOption {
  return {
    animationDuration: 380,
    tooltip: { ...tooltipStyle, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 68, right: 34, top: 6, bottom: 18 },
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
      axisLabel: { color: '#8eaac0', fontSize: 10 },
    },
    series: [{
      type: 'bar',
      data: data.map((item, index) => ({
        value: item.value,
        itemStyle: { color: index === 0 ? '#1fd5e6' : color },
      })),
      barWidth: 12,
      showBackground: true,
      backgroundStyle: { color: 'rgba(1, 14, 27, 0.56)' },
      label: { show: true, position: 'right', color: '#d9edfa', fontSize: 10 },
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
      itemWidth: 9,
      itemHeight: 9,
      textStyle: { color: '#c5d9e7', fontSize: 10 },
      formatter: (name: string) => {
        const item = data.find((entry) => entry.label === name)
        return `${name}  ${item?.ratio ?? 0}%`
      },
    },
    graphic: [
      { type: 'text', left: '25%', top: '42%', style: { text: centerLabel, fill: '#8eaac0', fontSize: 10 } },
      { type: 'text', left: '27%', top: '53%', style: { text: centerValue, fill: '#eaf5ff', fontSize: 20, fontWeight: 700 } },
    ],
    series: [{
      type: 'pie',
      radius: ['48%', '68%'],
      center: ['30%', '50%'],
      avoidLabelOverlap: true,
      label: { show: false },
      data: data.map((item) => ({ name: item.label, value: item.value })),
    }],
  }
}
