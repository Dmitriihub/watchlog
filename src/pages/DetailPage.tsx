import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getShow } from '../api/tvmaze'
import EntryEditor from '../components/EntryEditor'
import Poster from '../components/Poster'
import StatusSelect from '../components/StatusSelect'
import { useWatchlist } from '../store/WatchlistContext'
import type { Status } from '../types'
import { posterUrl, stripHtml, yearOf } from '../utils'

export default function DetailPage() {
  const { id } = useParams()
  const showId = Number(id)
  const validId = Number.isInteger(showId) && showId > 0

  const { getEntry, addShow } = useWatchlist()
  const entry = validId ? getEntry(showId) : undefined
  const [newStatus, setNewStatus] = useState<Status>('want')

  const { data: show, isLoading, isError, refetch } = useQuery({
    queryKey: ['show', showId],
    queryFn: () => getShow(showId),
    enabled: validId,
  })

  if (!validId) {
    return <p className="error">잘못된 작품 주소입니다. <Link to="/">목록으로</Link></p>
  }

  const name = show?.name ?? entry?.name ?? '작품 정보'
  const poster = show ? posterUrl(show.image) : (entry?.poster ?? null)
  const network = show?.network?.name ?? show?.webChannel?.name

  return (
    <div>
      <p>
        <Link to="/">← 내 목록</Link> · <Link to="/search">검색</Link>
      </p>

      <div className="detail">
        <Poster src={poster} name={name} />
        <div>
          <h1>{name}</h1>
          {isLoading && <p className="empty">작품 정보를 불러오는 중...</p>}
          {isError && (
            <p className="error">
              작품 정보를 불러오지 못했습니다.{' '}
              <button type="button" onClick={() => refetch()}>
                다시 시도
              </button>
            </p>
          )}
          {show && (
            <>
              <p className="meta">
                {yearOf(show.premiered)} · {show.status}
                {network ? ` · ${network}` : ''}
                {show.rating.average ? ` · ★ ${show.rating.average}` : ''}
              </p>
              <p className="meta">{show.genres.join(', ') || '장르 정보 없음'}</p>
              <p className="summary">{stripHtml(show.summary) || '줄거리 정보가 없습니다.'}</p>
            </>
          )}
        </div>
      </div>

      {entry ? (
        <EntryEditor key={entry.showId} entry={entry} />
      ) : (
        show && (
          <section className="card editor">
            <h2>내 목록에 추가</h2>
            <div className="row">
              <StatusSelect value={newStatus} onChange={setNewStatus} />
              <button type="button" onClick={() => addShow(show, newStatus)}>
                추가
              </button>
            </div>
          </section>
        )
      )}
    </div>
  )
}
