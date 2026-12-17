import type { Show, Status } from './types'

export const STATUSES: Status[] = ['want', 'watching', 'done']

export const STATUS_LABEL: Record<Status, string> = {
  want: '보고 싶음',
  watching: '보는 중',
  done: '다 봤음',
}

// 줄거리(summary)는 HTML 문자열이라서 태그를 제거해서 보여준다
export function stripHtml(html: string | null): string {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return doc.body.textContent ?? ''
}

export function posterUrl(image: Show['image']): string | null {
  return image ? image.medium.replace('http://', 'https://') : null
}

export function yearOf(premiered: string | null): string {
  return premiered ? premiered.slice(0, 4) : '연도 미상'
}
