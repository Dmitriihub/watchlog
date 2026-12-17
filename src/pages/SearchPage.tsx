import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { searchShows } from '../api/tvmaze'
import ShowCard from '../components/ShowCard'
import { useDebounce } from '../hooks/useDebounce'
import { useWatchlist } from '../store/WatchlistContext'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [input, setInput] = useState(params.get('q') ?? '')
  const query = useDebounce(input, 400).trim()
  const { getEntry, addShow } = useWatchlist()

  // 검색어를 주소(?q=)에도 반영해서 새로고침해도 유지되게 한다
  useEffect(() => {
    setParams(query ? { q: query } : {}, { replace: true })
  }, [query, setParams])

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchShows(query),
    enabled: query.length > 0,
  })

  return (
    <div>
      <h1>작품 검색</h1>
      <input
        className="search-input"
        type="search"
        value={input}
        placeholder="드라마 / 애니 / 쇼 제목을 영어로 검색 (예: Breaking Bad)"
        onChange={(e) => setInput(e.target.value)}
        aria-label="작품 제목 검색"
      />

      {!query && <p className="empty">작품 제목을 입력하면 검색 결과가 나타납니다.</p>}
      {query && isLoading && <p className="empty">검색 중...</p>}
      {isError && (
        <p className="error">
          검색에 실패했습니다. 인터넷 연결을 확인하세요.{' '}
          <button type="button" onClick={() => refetch()}>
            다시 시도
          </button>
        </p>
      )}
      {data && data.length === 0 && <p className="empty">검색 결과가 없습니다.</p>}

      <div className="grid">
        {data?.map((show) => (
          <ShowCard key={show.id} show={show} entry={getEntry(show.id)} onAdd={addShow} />
        ))}
      </div>
    </div>
  )
}
