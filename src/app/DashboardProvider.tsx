import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DashboardContext,
  type DashboardContextValue,
  type DashboardFilters,
} from './DashboardContext'
import { dashboardService } from '../data/dashboardService'
import { filterOptions as initialFilterOptions } from '../mocks/dataset'

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<DashboardFilters>({
    period: '2026-06',
    regionCode: 'all',
    industryCode: 'all',
  })
  const [refreshedAt, setRefreshedAt] = useState(() => new Date('2026-07-14T10:30:28'))
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [filterOptions, setFilterOptions] = useState(initialFilterOptions)

  useEffect(() => {
    const controller = new AbortController()
    dashboardService.getFilters(controller.signal).then(setFilterOptions).catch(() => undefined)
    return () => controller.abort()
  }, [])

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
      filterOptions,
      refreshedAt,
      refreshVersion,
      updateFilter,
      refresh,
      toggleFullscreen,
    }),
    [filterOptions, filters, refresh, refreshVersion, refreshedAt, toggleFullscreen, updateFilter],
  )

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
