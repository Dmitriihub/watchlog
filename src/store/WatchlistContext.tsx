import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { EntryChanges, Show, Status, WatchEntry } from '../types'
import { posterUrl } from '../utils'

const STORAGE_KEY = 'watchlog-entries'

type Action =
  | { type: 'add'; entry: WatchEntry }
  | { type: 'update'; showId: number; changes: EntryChanges; now: number }
  | { type: 'remove'; showId: number }

function load(): WatchEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as WatchEntry[]) : []
  } catch {
    return []
  }
}

function reducer(state: WatchEntry[], action: Action): WatchEntry[] {
  switch (action.type) {
    case 'add':
      // 이미 있는 작품은 다시 추가하지 않는다
      if (state.some((e) => e.showId === action.entry.showId)) return state
      return [action.entry, ...state]
    case 'update':
      return state.map((e) =>
        e.showId === action.showId ? { ...e, ...action.changes, updatedAt: action.now } : e
      )
    case 'remove':
      return state.filter((e) => e.showId !== action.showId)
  }
}

interface WatchlistValue {
  entries: WatchEntry[]
  getEntry: (showId: number) => WatchEntry | undefined
  addShow: (show: Show, status: Status) => void
  updateEntry: (showId: number, changes: EntryChanges) => void
  removeEntry: (showId: number) => void
}

const WatchlistContext = createContext<WatchlistValue | null>(null)

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [entries, dispatch] = useReducer(reducer, undefined, load)

  // entries가 바뀔 때마다 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const value = useMemo<WatchlistValue>(
    () => ({
      entries,
      getEntry: (showId) => entries.find((e) => e.showId === showId),
      addShow: (show, status) => {
        const now = Date.now()
        dispatch({
          type: 'add',
          entry: {
            showId: show.id,
            name: show.name,
            poster: posterUrl(show.image),
            genres: show.genres,
            premiered: show.premiered,
            status,
            rating: 0,
            comment: '',
            addedAt: now,
            updatedAt: now,
          },
        })
      },
      updateEntry: (showId, changes) =>
        dispatch({ type: 'update', showId, changes, now: Date.now() }),
      removeEntry: (showId) => dispatch({ type: 'remove', showId }),
    }),
    [entries]
  )

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
}

export function useWatchlist(): WatchlistValue {
  const ctx = useContext(WatchlistContext)
  if (!ctx) throw new Error('useWatchlist는 WatchlistProvider 안에서만 사용할 수 있습니다.')
  return ctx
}
