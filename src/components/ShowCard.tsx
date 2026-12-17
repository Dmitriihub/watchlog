import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Show, Status, WatchEntry } from '../types'
import { STATUS_LABEL, posterUrl, yearOf } from '../utils'
import Poster from './Poster'
import StatusSelect from './StatusSelect'

interface Props {
  show: Show
  entry?: WatchEntry
  onAdd: (show: Show, status: Status) => void
}

// 검색 결과 카드
export default function ShowCard({ show, entry, onAdd }: Props) {
  const [status, setStatus] = useState<Status>('want')

  return (
    <article className="card show-card">
      <Link to={`/show/${show.id}`}>
        <Poster src={posterUrl(show.image)} name={show.name} />
      </Link>
      <div className="card-body">
        <h3>
          <Link to={`/show/${show.id}`}>{show.name}</Link>
        </h3>
        <p className="meta">
          {yearOf(show.premiered)}
          {show.rating.average ? ` · ★ ${show.rating.average}` : ''}
        </p>
        <p className="meta">{show.genres.join(', ') || '장르 정보 없음'}</p>

        {entry ? (
          <p className="added">
            ✔ 내 목록에 있음 ({STATUS_LABEL[entry.status]})
          </p>
        ) : (
          <div className="row">
            <StatusSelect value={status} onChange={setStatus} label={`${show.name} 상태`} />
            <button type="button" onClick={() => onAdd(show, status)}>
              추가
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
