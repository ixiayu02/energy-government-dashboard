export function Brand() {
  return (
    <div className="brand" aria-label="能源政务隐私计算综合驾驶舱">
      <svg className="brand__mark" viewBox="0 0 56 56" aria-hidden="true">
        <path d="M28 3 50 16v25L28 54 6 41V16L28 3Z" fill="#168df2" />
        <path d="M28 10 44 19v19L28 47 12 38V19l16-9Z" fill="#22c9e9" />
        <path d="M28 17 38 23v11l-10 6-10-6V23l10-6Z" fill="#07203a" />
      </svg>
      <div className="brand__text">
        <strong>能源+政务隐私计算综合驾驶舱</strong>
        <span>多方数据不出域 · 指标密态计算 · 结果授权可用</span>
      </div>
    </div>
  )
}
