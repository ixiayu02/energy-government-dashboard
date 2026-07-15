import type { ApiResponse } from './types'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

function buildUrl(path: string, params?: Record<string, string | number | undefined>) {
  const url = new URL(`${apiBaseUrl}${path}`, window.location.origin)
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
  })
  return url.toString()
}

export async function apiGet<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(buildUrl(path, params), {
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!response.ok) throw new Error(`接口请求失败：HTTP ${response.status}`)
  const payload = await response.json() as ApiResponse<T>
  if (payload.code !== 0 && payload.code !== 200) {
    throw new Error(payload.message || '接口返回业务错误')
  }
  return payload.data
}
