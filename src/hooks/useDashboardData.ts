import { useCallback, useEffect, useState } from 'react'
import { useDashboard } from '../app/DashboardContext'
import type { FilterQuery } from '../data/types'

type Loader<T> = (query: FilterQuery, signal?: AbortSignal) => Promise<T>

interface DashboardDataState<T> {
  data: T | null
  error: string
  isLoading: boolean
  retry: () => void
}

export function useDashboardData<T>(loader: Loader<T>): DashboardDataState<T> {
  const { filters, refreshVersion } = useDashboard()
  const [retryVersion, setRetryVersion] = useState(0)
  const requestKey = `${filters.period}|${filters.regionCode}|${filters.industryCode}|${refreshVersion}|${retryVersion}`
  const [state, setState] = useState<{
    key: string
    data: T | null
    error: string
    status: 'loading' | 'ready' | 'error'
  }>({ key: '', data: null, error: '', status: 'loading' })
  const retry = useCallback(() => setRetryVersion((current) => current + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    loader(filters, controller.signal)
      .then((result) => {
        setState({ key: requestKey, data: result, error: '', status: 'ready' })
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return
        setState({
          key: requestKey,
          data: null,
          error: reason instanceof Error ? reason.message : '数据加载失败',
          status: 'error',
        })
      })
    return () => controller.abort()
  }, [filters, loader, requestKey])

  return {
    data: state.data,
    error: state.error,
    isLoading: state.key !== requestKey || state.status === 'loading',
    retry,
  }
}
