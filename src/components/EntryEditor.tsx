import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Status, WatchEntry } from '../types'
import { useWatchlist } from '../store/WatchlistContext'
import StarRating from './StarRating'
import StatusSelect from './StatusSelect'

// 내 기록(상태, 별점, 한줄평) 수정 / 삭제 폼
export default function EntryEditor({ entry }: { entry: WatchEntry }) {
  const { updateEntry, removeEntry } = useWatchlist()
  const navigate = useNavigate()

  const [status, setStatus] = useState<Status>(entry.status)
  const [rating, setRating] = useState(entry.rating)
  const [comment, setComment] = useState(entry.comment)
  const [saved, setSaved] = useState(false)

  const changed = (fn: () => void) => {
    fn()
    setSaved(false)
  }

  const handleSave = () => {
    updateEntry(entry.showId, { status, rating, comment: comment.trim() })
    setSaved(true)
  }

  const handleDelete = () => {
    if (window.confirm('내 목록에서 삭제할까요?')) {
      removeEntry(entry.showId)
      navigate('/')
    }
  }

  return (
    <section className="card editor" aria-label="내 기록">
      <h2>내 기록</h2>

      <label>
        상태
        <StatusSelect value={status} onChange={(s) => changed(() => setStatus(s))} />
      </label>

      <div>
        <span className="label">별점</span>
        <StarRating value={rating} onChange={(v) => changed(() => setRating(v))} />
      </div>

      <label>
        한줄평
        <textarea
          rows={3}
          value={comment}
          maxLength={200}
          placeholder="보고 느낀 점을 적어 보세요."
          onChange={(e) => changed(() => setComment(e.target.value))}
        />
      </label>

      <div className="row">
        <button type="button" onClick={handleSave}>
          저장
        </button>
        <button type="button" className="danger" onClick={handleDelete}>
          삭제
        </button>
        {saved && <span className="ok">저장되었습니다.</span>}
      </div>
    </section>
  )
}
