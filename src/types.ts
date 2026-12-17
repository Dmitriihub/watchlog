// TVMaze API 응답 (사용하는 필드만)
export interface Show {
  id: number
  name: string
  genres: string[]
  premiered: string | null
  status: string
  language: string | null
  rating: { average: number | null }
  image: { medium: string; original: string } | null
  summary: string | null
  network: { name: string } | null
  webChannel: { name: string } | null
}

export interface SearchResult {
  score: number
  show: Show
}

// 내가 저장한 기록 (localStorage에 저장)
export type Status = 'want' | 'watching' | 'done'

export interface WatchEntry {
  showId: number
  name: string
  poster: string | null
  genres: string[]
  premiered: string | null
  status: Status
  rating: number // 0 = 미평가, 1~5
  comment: string
  addedAt: number
  updatedAt: number
}

export type EntryChanges = Partial<Pick<WatchEntry, 'status' | 'rating' | 'comment'>>
