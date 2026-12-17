import { useEffect, useState } from 'react'

// 값이 바뀐 뒤 delay(ms) 동안 더 바뀌지 않을 때만 새 값을 돌려준다
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
