import type { Status } from '../types'
import { STATUSES, STATUS_LABEL } from '../utils'

interface Props {
  value: Status
  onChange: (status: Status) => void
  label?: string
}

export default function StatusSelect({ value, onChange, label = '상태' }: Props) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as Status)}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  )
}
