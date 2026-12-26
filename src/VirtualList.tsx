import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props<T> { items: T[]; rowHeight: number; active: number; label: string; render: (item: T, index: number) => ReactNode }

/** Renders only the rows in view, so 10,000 tickets stay smooth. */
export function VirtualList<T>({ items, rowHeight, active, label, render }: Props<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const [top, setTop] = useState(0)
  const [height, setHeight] = useState(600)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setHeight(el.clientHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const y = active * rowHeight
    if (y < el.scrollTop) el.scrollTop = y
    else if (y + rowHeight > el.scrollTop + el.clientHeight) el.scrollTop = y + rowHeight - el.clientHeight
  }, [active, rowHeight])

  const start = Math.max(0, Math.floor(top / rowHeight) - 4)
  const end = Math.min(items.length, Math.ceil((top + height) / rowHeight) + 4)

  return (
    <div ref={ref} className="list" role="list" aria-label={label} onScroll={e => setTop(e.currentTarget.scrollTop)}>
      <div style={{ height: items.length * rowHeight, position: 'relative' }}>
        {items.slice(start, end).map((item, i) => (
          <div key={start + i} role="listitem" aria-setsize={items.length} aria-posinset={start + i + 1}
            style={{ position: 'absolute', top: (start + i) * rowHeight, height: rowHeight, left: 0, right: 0 }}>
            {render(item, start + i)}
          </div>
        ))}
      </div>
    </div>
  )
}
