import { useCallback, useDeferredValue, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { makeTickets, type Status, type Ticket } from './data'
import { reducer } from './store'
import { VirtualList } from './VirtualList'

const views: (Status | 'all')[] = ['all', 'open', 'pending', 'solved']
const title = (s: string) => s[0].toUpperCase() + s.slice(1)
const age = (h: number) => (h < 24 ? `${h}h` : `${Math.floor(h / 24)}d`)

export function App() {
  const [{ tickets, past }, dispatch] = useReducer(reducer, null, () => ({ tickets: makeTickets(10000), past: [] }))
  const [view, setView] = useState<Status | 'all'>('open')
  const [query, setQuery] = useState('')
  const [urgentOnly, setUrgentOnly] = useState(false)
  const [active, setActive] = useState(0)
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set())
  const search = useRef<HTMLInputElement>(null)
  const deferred = useDeferredValue(query)

  const counts = useMemo(() => {
    const c = { all: tickets.length, open: 0, pending: 0, solved: 0 }
    tickets.forEach(t => { c[t.status]++ })
    return c
  }, [tickets])

  const visible = useMemo(() => {
    const q = deferred.trim().toLowerCase()
    return tickets.filter(t => (view === 'all' || t.status === view) && (!urgentOnly || t.priority === 'urgent') &&
      (!q || `${t.id} ${t.subject} ${t.customer}`.toLowerCase().includes(q)))
  }, [tickets, view, deferred, urgentOnly])

  const index = Math.min(active, Math.max(0, visible.length - 1))
  const current: Ticket | undefined = visible[index]
  const reset = () => { setActive(0); setPicked(new Set()) }

  const setStatus = useCallback((status: Status) => {
    const ids = picked.size ? picked : new Set(current ? [current.id] : [])
    dispatch({ type: 'setStatus', ids, status })
    setPicked(new Set())
  }, [picked, current])

  const toggle = useCallback((id: number) => setPicked(old => {
    const next = new Set(old)
    if (!next.delete(id)) next.add(id)
    return next
  }), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target instanceof HTMLInputElement && e.target.type !== 'checkbox') {
        if (e.key === 'Escape') e.target.blur()
        return
      }
      if (e.key === '/') { e.preventDefault(); search.current?.focus() }
      else if (e.key === 'j') setActive(Math.min(index + 1, visible.length - 1))
      else if (e.key === 'k') setActive(Math.max(index - 1, 0))
      else if (e.key === 'x' && current) toggle(current.id)
      else if (e.key === 's') setStatus('solved')
      else if (e.key === 'p') setStatus('pending')
      else if (e.key === 'o') setStatus('open')
      else if (e.key === 'u') dispatch({ type: 'undo' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, visible.length, current, setStatus, toggle])

  return (
    <div className="app">
      <aside>
        <h1>Support Desk</h1>
        <p className="demo">Sample data</p>
        <nav aria-label="Ticket views">
          {views.map(v => (
            <button key={v} aria-pressed={view === v} onClick={() => { setView(v); reset() }}>
              <span>{title(v)}</span><span>{counts[v].toLocaleString('en-GB')}</span>
            </button>
          ))}
        </nav>
        <dl>
          <dt><kbd>/</kbd></dt><dd>Search</dd><dt><kbd>j</kbd> <kbd>k</kbd></dt><dd>Move</dd><dt><kbd>x</kbd></dt><dd>Select</dd>
          <dt><kbd>s</kbd></dt><dd>Solve</dd><dt><kbd>p</kbd></dt><dd>Pending</dd><dt><kbd>u</kbd></dt><dd>Undo</dd>
        </dl>
      </aside>

      <main>
        <div className="bar">
          <input ref={search} type="search" value={query} placeholder="Search tickets" aria-label="Search tickets"
            onChange={e => { setQuery(e.target.value); reset() }} />
          <label><input type="checkbox" checked={urgentOnly} onChange={e => { setUrgentOnly(e.target.checked); reset() }} /> Urgent only</label>
        </div>
        <p className="summary" role="status">
          {visible.length.toLocaleString('en-GB')} tickets{picked.size > 0 && `, ${picked.size} selected`}
          <button onClick={() => dispatch({ type: 'undo' })} disabled={!past.length}>Undo</button>
        </p>
        <VirtualList items={visible} rowHeight={68} active={index} label="Tickets" render={(t, i) => (
          <div className={`row${i === index ? ' active' : ''}`}>
            <input type="checkbox" checked={picked.has(t.id)} onChange={() => toggle(t.id)} aria-label={`Select ticket ${t.id}`} />
            <button onClick={() => setActive(i)} aria-current={i === index}>
              <strong>{t.subject}</strong>
              <span>#{t.id} · {t.customer} · {age(t.hoursOld)}</span>
            </button>
            <em className={t.priority}>{title(t.priority)}</em>
          </div>
        )} />
      </main>

      <section aria-label="Ticket details">
        {current ? (
          <>
            <p className="meta">#{current.id} · {title(current.status)}</p>
            <h2>{current.subject}</h2>
            <p className="meta">{current.customer} · {age(current.hoursOld)} ago · {title(current.priority)} priority</p>
            <blockquote>{current.message}</blockquote>
            <div className="actions">
              <button className="primary" onClick={() => setStatus('solved')}>Mark solved</button>
              <button onClick={() => setStatus('pending')}>Set pending</button>
              <button onClick={() => setStatus('open')}>Reopen</button>
            </div>
          </>
        ) : <p className="meta">No tickets match. Clear the search or filter.</p>}
      </section>
    </div>
  )
}
