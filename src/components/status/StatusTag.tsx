import type { StatusTone } from '../../data/types'

export function StatusTag({ tone, children }: { tone: StatusTone; children: string }) {
  return <span className={`status-tag status-tag--${tone}`}>{children}</span>
}
