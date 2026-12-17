import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { vi } from 'vitest'
import App from '../App'
import { WatchlistProvider } from '../store/WatchlistContext'
import type { Show, WatchEntry } from '../types'

// 실제 API 대신 가짜 응답을 돌려준다
const bb: Show = {
  id: 169,
  name: 'Breaking Bad',
  genres: ['Drama', 'Crime'],
  premiered: '2008-01-20',
  status: 'Ended',
  language: 'English',
  rating: { average: 9.2 },
  image: { medium: 'http://static.tvmaze.com/a.jpg', original: 'http://static.tvmaze.com/b.jpg' },
  summary: '<p>A teacher <b>turns</b> to crime.</p>',
  network: { name: 'AMC' },
  webChannel: null,
}

vi.mock('../api/tvmaze', () => ({
  searchShows: vi.fn(async (q: string) => (q.toLowerCase().includes('break') ? [bb] : [])),
  getShow: vi.fn(async () => bb),
}))

function renderApp(path = '/') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <WatchlistProvider>
          <App />
        </WatchlistProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

function seed(entries: Partial<WatchEntry>[]) {
  const full = entries.map((e, i) => ({
    showId: 100 + i,
    name: `Show ${i}`,
    poster: null,
    genres: [],
    premiered: '2020-01-01',
    status: 'want',
    rating: 0,
    comment: '',
    addedAt: i,
    updatedAt: i,
    ...e,
  }))
  localStorage.setItem('watchlog-entries', JSON.stringify(full))
}

test('빈 목록 안내 문구가 보인다', () => {
  renderApp('/')
  expect(screen.getByText(/아직 저장한 작품이 없습니다/)).toBeInTheDocument()
})

test('검색해서 추가하면 내 목록에 나타난다', async () => {
  const user = userEvent.setup()
  renderApp('/search')

  await user.type(screen.getByLabelText('작품 제목 검색'), 'break')
  expect(await screen.findByText('Breaking Bad', {}, { timeout: 3000 })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '추가' }))
  expect(screen.getByText(/내 목록에 있음/)).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: '내 목록' }))
  expect(screen.getByText('Breaking Bad')).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem('watchlog-entries')!)).toHaveLength(1)
})

test('검색 결과가 없으면 안내 문구가 나온다', async () => {
  const user = userEvent.setup()
  renderApp('/search')
  await user.type(screen.getByLabelText('작품 제목 검색'), 'zzzz')
  expect(await screen.findByText('검색 결과가 없습니다.', {}, { timeout: 3000 })).toBeInTheDocument()
})

test('목록에서 탭 필터와 검색이 동작한다', async () => {
  seed([
    { name: 'Alpha', status: 'done', rating: 5 },
    { name: 'Beta', status: 'want' },
  ])
  const user = userEvent.setup()
  renderApp('/')

  expect(screen.getByText('Alpha')).toBeInTheDocument()
  expect(screen.getByText('Beta')).toBeInTheDocument()

  await user.click(screen.getByRole('tab', { name: '다 봤음' }))
  expect(screen.getByText('Alpha')).toBeInTheDocument()
  expect(screen.queryByText('Beta')).not.toBeInTheDocument()

  await user.click(screen.getByRole('tab', { name: '전체' }))
  await user.type(screen.getByLabelText('내 목록 검색'), 'bet')
  expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
  expect(screen.getByText('Beta')).toBeInTheDocument()
})

test('목록에서 삭제하면 사라진다 (확인 창 승인)', async () => {
  seed([{ name: 'Alpha' }, { name: 'Beta' }])
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const user = userEvent.setup()
  renderApp('/')

  await user.click(screen.getByRole('button', { name: 'Alpha 삭제' }))
  expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
  expect(screen.getByText('Beta')).toBeInTheDocument()
})

test('삭제 확인 창에서 취소하면 그대로 남는다', async () => {
  seed([{ name: 'Alpha' }])
  vi.spyOn(window, 'confirm').mockReturnValue(false)
  const user = userEvent.setup()
  renderApp('/')

  await user.click(screen.getByRole('button', { name: 'Alpha 삭제' }))
  expect(screen.getByText('Alpha')).toBeInTheDocument()
})

test('상세 화면에서 별점과 한줄평을 저장한다', async () => {
  seed([{ showId: 169, name: 'Breaking Bad' }])
  const user = userEvent.setup()
  renderApp('/show/169')

  expect(await screen.findByText(/A teacher turns to crime/)).toBeInTheDocument()

  const editor = screen.getByRole('region', { name: '내 기록' })
  await user.click(within(editor).getByRole('button', { name: '별점 4점' }))
  await user.type(within(editor).getByLabelText('한줄평'), '재밌다')
  await user.click(within(editor).getByRole('button', { name: '저장' }))

  expect(within(editor).getByText('저장되었습니다.')).toBeInTheDocument()
  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem('watchlog-entries')!)
    expect(saved[0].rating).toBe(4)
    expect(saved[0].comment).toBe('재밌다')
  })
})

test('잘못된 작품 주소는 오류 문구를 보여준다', () => {
  renderApp('/show/abc')
  expect(screen.getByText(/잘못된 작품 주소/)).toBeInTheDocument()
})
