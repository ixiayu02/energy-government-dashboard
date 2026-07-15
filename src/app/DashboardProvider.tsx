import {
  startTransition,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DashboardContext,
  type DashboardContextValue,
  type DashboardFilters,
} from './DashboardContext'

const periods = Array.from({ length: 12 }, (_, index) => {
  const date = new Date(2026, 5 - index, 1)
  const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  return { value, label: `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月` }
})

const regions = [
  { value: 'all', label: '全部区域' },
  { value: '410100', label: '郑州市' },
  { value: '410300', label: '洛阳市' },
  { value: '410700', label: '新乡市' },
  { value: '410200', label: '开封市' },
  { value: '411000', label: '许昌市' },
  { value: '411300', label: '南阳市' },
  { value: '411500', label: '信阳市' },
]

const industries = [
  { value: 'all', label: '全部行业' },
  { value: 'C34', label: '装备制造业' },
  { value: 'I65', label: '电子信息业' },
  { value: 'C26', label: '化工业' },
  { value: 'E47', label: '建筑业' },
  { value: 'C31', label: '钢铁行业' },
  { value: 'G54', label: '交通运输业' },
  { value: 'D44', label: '电力热力业' },
  { value: 'F51', label: '批发零售业' },
  { value: 'C27', label: '医药制造业' },
  { value: 'A01', label: '农林牧渔业' },
  { value: 'L72', label: '商务服务业' },
  { value: 'R86', label: '文化体育业' },
]

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<DashboardFilters>({
    period: '2026-06',
    regionCode: 'all',
    industryCode: 'all',
  })
  const [refreshedAt, setRefreshedAt] = useState(() => new Date('2026-07-14T10:30:28'))
  const [refreshVersion, setRefreshVersion] = useState(0)

  const updateFilter = useCallback((key: keyof DashboardFilters, value: string) => {
    startTransition(() => {
      setFilters((current) => ({ ...current, [key]: value }))
    })
  }, [])

  const refresh = useCallback(() => {
    setRefreshedAt(new Date())
    setRefreshVersion((current) => current + 1)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    await document.documentElement.requestFullscreen()
  }, [])

  const value = useMemo<DashboardContextValue>(
    () => ({
      filters,
      filterOptions: { periods, regions, industries },
      refreshedAt,
      refreshVersion,
      updateFilter,
      refresh,
      toggleFullscreen,
    }),
    [filters, refresh, refreshVersion, refreshedAt, toggleFullscreen, updateFilter],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
