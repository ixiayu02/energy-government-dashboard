import { useState } from 'react'
import { useDashboard } from '../../app/DashboardContext'
import { DashboardIcon } from '../layout/DashboardIcon'

function formatTimestamp(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(date)
    .replaceAll('/', '-')
}

export function GlobalFilterBar() {
  const { filters, filterOptions, refreshedAt, refresh, toggleFullscreen, updateFilter } = useDashboard()
  const [fullscreenError, setFullscreenError] = useState('')

  const handleFullscreen = async () => {
    try {
      setFullscreenError('')
      await toggleFullscreen()
    } catch {
      setFullscreenError('当前浏览器不允许进入全屏')
    }
  }

  return (
    <div className="global-filters" aria-label="全局筛选">
      <label className="filter-field">
        <span>统计期</span>
        <select
          aria-label="统计期"
          onChange={(event) => updateFilter('period', event.target.value)}
          value={filters.period}
        >
          {filterOptions.periods.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        <span>区域</span>
        <select
          aria-label="区域"
          onChange={(event) => updateFilter('regionCode', event.target.value)}
          value={filters.regionCode}
        >
          {filterOptions.regions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        <span>行业</span>
        <select
          aria-label="行业"
          onChange={(event) => updateFilter('industryCode', event.target.value)}
          value={filters.industryCode}
        >
          {filterOptions.industries.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <div className="update-time" title={fullscreenError || '最近刷新时间'}>
        <DashboardIcon name="clock" size={17} />
        <span>更新时间：{formatTimestamp(refreshedAt)}</span>
      </div>
      <button className="icon-button" onClick={refresh} title="刷新全部数据" type="button">
        <DashboardIcon name="refresh" size={19} />
        <span>刷新</span>
      </button>
      <button className="icon-button" onClick={handleFullscreen} title="切换全屏" type="button">
        <DashboardIcon name="fullscreen" size={19} />
        <span>全屏</span>
      </button>
    </div>
  )
}
