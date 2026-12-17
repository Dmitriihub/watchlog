import axios from 'axios'
import type { SearchResult, Show } from '../types'

// TVMaze 공개 API (API 키 필요 없음)
const http = axios.create({
  baseURL: 'https://api.tvmaze.com',
  timeout: 10000,
})

export async function searchShows(query: string): Promise<Show[]> {
  const { data } = await http.get<SearchResult[]>('/search/shows', { params: { q: query } })
  return data.map((r) => r.show)
}

export async function getShow(id: number): Promise<Show> {
  const { data } = await http.get<Show>(`/shows/${id}`)
  return data
}
