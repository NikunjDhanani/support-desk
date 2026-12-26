import type { Status, Ticket } from './data'

export interface State { tickets: Ticket[]; past: Ticket[][] }
export type Action = { type: 'setStatus'; ids: ReadonlySet<number>; status: Status } | { type: 'undo' }

export function reducer(state: State, action: Action): State {
  if (action.type === 'undo') {
    const previous = state.past[state.past.length - 1]
    return previous ? { tickets: previous, past: state.past.slice(0, -1) } : state
  }
  let changed = false
  const tickets = state.tickets.map(t => {
    if (!action.ids.has(t.id) || t.status === action.status) return t
    changed = true
    return { ...t, status: action.status }
  })
  return changed ? { tickets, past: [...state.past.slice(-19), state.tickets] } : state
}
