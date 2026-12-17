interface Props {
  value: number
  onChange?: (value: number) => void
}

// 별 5개. onChange가 없으면 읽기 전용. 같은 별을 다시 누르면 평가 취소(0점)
export default function StarRating({ value, onChange }: Props) {
  return (
    <div className="stars" role="group" aria-label="별점">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? 'star on' : 'star'}
          disabled={!onChange}
          aria-label={`별점 ${n}점`}
          onClick={() => onChange?.(n === value ? 0 : n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}
