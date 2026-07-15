import { createContext, useContext } from 'react'

export interface DashboardFilters {
  period: string
  regionCode: string
  industryCode: string
}

export interface FilterOption {
  value: string
  label: string
}

export interface DashboardContextValue {
  filters: DashboardFilters
  filterOptions: {
    periods: FilterOption[]
    regions: FilterOption[]
    industries: FilterOption[]
  }
  refreshedAt: Date
  refreshVersion: number
  updateFilter: (key: keyof DashboardFilters, value: string) => void
  refresh: () => void
  toggleFullscreen: () => Promise<void>
}

export const DashboardContext = createContext<DashboardContextValue | null>(null)

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error('useDashboard must be used within DashboardProvider')
  }
  return context
}
