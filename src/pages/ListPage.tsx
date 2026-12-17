import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Status } from '../types'
import { STATUSES, STATUS_LABEL, yearOf } from '../utils'
import { useWatchlist } from '../store/WatchlistContext'
import Poster from '../components/Poster'
import StarRating from '../components/StarRating'
import StatusSelect from '../components/StatusSelect'

type Tab = 'all' | Status
type Sort = 'recent' | 'rating' | 'title'

export default function ListPage() {
  const { entries, updateEntry, removeEntry } = useWatchlist()
  const [tab, setTab] = useState<Tab>('all')
  const [keyword, setKeyword] = useState('')
  const [sort, setSort] = useState<Sort>('recent')

  // 탭 + 검색어 + 정렬을 적용한 목록
  const shown = useMemo(() => {
    const key = keyword.trim().toLowerCase()
    const filtered = entries.filter((e) => {
      const okTab = tab === 'all' || e.status === tab
      const okKey = (e.name + e.comment).toLowerCase().includes(key)
      return okTab && okKey
    })
    return [...filtered].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating
      if (sort === 'title') return a.name.localeCompare(b.name)
      return b.addedAt - a.addedAt
    })
  }, [entries, tab, keyword, sort])

  const rated = entries.filter((e) => e.rating > 0)
  const average = rated.length
    ? (rated.reduce((sum, e) => sum + e.rating, 0) / rated.length).toFixed(1)
    : '-'

  const handleDelete = (id: number) => {
    if (window.confirm('내 목록에서 삭제할까요?')) removeEntry(id)
  }

  return (
    <div>
      <h1>내 시청 목록</h1>

      <div className="stats">
        <div>
          <strong>{entries.length}</strong>
          <span>전체</span>
        </div>
        {STATUSES.map((s) => (
          <div key={s}>
            <strong>{entries.filter((e) => e.status === s).length}</strong>
            <span>{STATUS_LABEL[s]}</span>
          </div>
        ))}
        <div>
          <strong>{average}</strong>
          <span>평균 별점</span>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {(['all', ...STATUSES] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? 'tab active' : 'tab'}
            onClick={() => setTab(t)}
          >
            {t === 'all' ? '전체' : STATUS_LABEL[t]}
          </button>
        ))}
      </div>

      <div className="row toolbar">
        <input
          type="search"
          value={keyword}
          placeholder="제목 / 한줄평 검색"
          aria-label="내 목록 검색"
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select aria-label="정렬" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="recent">최근 추가순</option>
          <option value="rating">별점 높은순</option>
          <option value="title">제목순</option>
        </select>
      </div>

      {entries.length === 0 ? (
        <p className="empty">
          아직 저장한 작품이 없습니다. <Link to="/search">작품 검색하러 가기</Link>
        </p>
      ) : shown.length === 0 ? (
        <p className="empty">조건에 맞는 작품이 없습니다.</p>
      ) : (
        <ul className="list">
          {shown.map((e) => (
            <li key={e.showId} className="card list-item">
              <Link to={`/show/${e.showId}`}>
                <Poster src={e.poster} name={e.name} />
              </Link>
              <div className="card-body">
                <h3>
                  <Link to={`/show/${e.showId}`}>{e.name}</Link>{' '}
                  <small>{yearOf(e.premiered)}</small>
                </h3>
                <StarRating value={e.rating} />
                <p className="comment">{e.comment || '(한줄평 없음)'}</p>
                <div className="row">
                  <StatusSelect
                    value={e.status}
                    label={`${e.name} 상태`}
                    onChange={(s) => updateEntry(e.showId, { status: s })}
                  />
                  <button
                    type="button"
                    className="danger"
                    aria-label={`${e.name} 삭제`}
                    onClick={() => handleDelete(e.showId)}
                  >
                    삭제
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
