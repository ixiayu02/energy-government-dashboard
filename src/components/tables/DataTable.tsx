import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'

export interface DataColumn<T> {
  key: string
  label: string
  width?: number
  align?: 'left' | 'center' | 'right'
  render: (row: T) => ReactNode
  sortValue?: (row: T) => string | number
}

interface DataTableProps<T> {
  columns: DataColumn<T>[]
  data: T[]
  rowKey: (row: T) => string
  searchable?: boolean
  searchPlaceholder?: string
  searchText?: (row: T) => string
  pageSize?: number
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  searchable = false,
  searchPlaceholder = '搜索脱敏 ID、区域或行业',
  searchText,
  pageSize = 6,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())
  const [sortKey, setSortKey] = useState('')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const matched = deferredQuery && searchText
      ? data.filter((row) => searchText(row).toLowerCase().includes(deferredQuery))
      : data
    const column = columns.find((item) => item.key === sortKey)
    if (!column?.sortValue) return matched
    return [...matched].sort((left, right) => {
      const leftValue = column.sortValue!(left)
      const rightValue = column.sortValue!(right)
      const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue), 'zh-CN')
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [columns, data, deferredQuery, searchText, sortDirection, sortKey])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visiblePage = Math.min(page, pageCount)
  const visibleRows = filtered.slice((visiblePage - 1) * pageSize, visiblePage * pageSize)

  const toggleSort = (column: DataColumn<T>) => {
    if (!column.sortValue) return
    if (sortKey === column.key) {
      setSortDirection((current) => current === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(column.key)
      setSortDirection('desc')
    }
    setPage(1)
  }

  return (
    <div className="data-table">
      {searchable ? (
        <div className="data-table__toolbar">
          <input
            aria-label="表格搜索"
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
            type="search"
            value={query}
          />
          <span>共 {filtered.length} 条脱敏结果</span>
        </div>
      ) : null}
      <div className="data-table__viewport">
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} style={{ minWidth: column.width, textAlign: column.align ?? 'left' }}>
                  <button
                    className={column.sortValue ? 'data-table__sort' : 'data-table__sort data-table__sort--static'}
                    disabled={!column.sortValue}
                    onClick={() => toggleSort(column)}
                    type="button"
                  >
                    {column.label}
                    {sortKey === column.key ? <span>{sortDirection === 'asc' ? '↑' : '↓'}</span> : null}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} style={{ textAlign: column.align ?? 'left' }}>{column.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="data-table__pagination">
        <span>第 {visiblePage} / {pageCount} 页</span>
        <div>
          <button disabled={visiblePage <= 1} onClick={() => setPage(Math.max(1, visiblePage - 1))} type="button">上一页</button>
          <button disabled={visiblePage >= pageCount} onClick={() => setPage(Math.min(pageCount, visiblePage + 1))} type="button">下一页</button>
        </div>
      </footer>
    </div>
  )
}
