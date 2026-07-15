export function LoadingState({ label = '正在读取脱敏指标' }: { label?: string }) {
  return (
    <div className="data-state data-state--loading" role="status">
      <span className="data-state__spinner" />
      <strong>{label}</strong>
      <p>正在同步统计期、区域与行业结果</p>
    </div>
  )
}

export function EmptyState({ label = '当前筛选暂无数据' }: { label?: string }) {
  return (
    <div className="data-state" role="status">
      <span className="data-state__empty">◇</span>
      <strong>{label}</strong>
      <p>请调整统计期、区域或行业筛选条件</p>
    </div>
  )
}

export function ErrorState({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="data-state data-state--error" role="alert">
      <span className="data-state__empty">!</span>
      <strong>数据加载失败</strong>
      <p>{message}</p>
      <button onClick={retry} type="button">重新加载</button>
    </div>
  )
}
