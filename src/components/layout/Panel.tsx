import type { ReactNode } from 'react'

export function Panel({
  title,
  action,
  children,
  className = '',
  contentClassName = '',
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
}) {
  return (
    <section className={`panel ${className}`}>
      <header className="panel__header">
        <h2>{title}</h2>
        {action ? <div className="panel__action">{action}</div> : null}
      </header>
      <div className={`panel__content ${contentClassName}`}>{children}</div>
    </section>
  )
}
