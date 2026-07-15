import type { ReactNode } from 'react'

export type DashboardIconName =
  | 'overview'
  | 'economy'
  | 'taxElectric'
  | 'lowCarbon'
  | 'industry'
  | 'refresh'
  | 'fullscreen'
  | 'clock'

const paths: Record<DashboardIconName, ReactNode> = {
  overview: <path d="m4 11 8-7 8 7v9H7v-7h10v7M9 20v-5h6v5" />,
  economy: <path d="M4 19h16M6 16l4-5 3 2 5-7M17 6h2v2" />,
  taxElectric: <path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" />,
  lowCarbon: <path d="M12 21V9m0 0c-4 0-7-2-7-5 4 0 7 2 7 5Zm0 4c4 0 7-2 7-5-4 0-7 2-7 5Z" />,
  industry: <path d="M4 20V9l5 3V8l5 3V4h6v16H4Zm4-4h1m4 0h1m4 0h1" />,
  refresh: <path d="M20 6v5h-5M4 18v-5h5m9.5-4A8 8 0 0 0 5 9m.5 6A8 8 0 0 0 19 15" />,
  fullscreen: <path d="M8 4H4v4m12-4h4v4M8 20H4v-4m12 4h4v-4" />,
  clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
}

export function DashboardIcon({ name, size = 22 }: { name: DashboardIconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="dashboard-icon"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
    >
      {paths[name]}
    </svg>
  )
}
