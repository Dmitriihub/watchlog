import { Link, NavLink, Route, Routes } from 'react-router-dom'
import ListPage from './pages/ListPage'
import SearchPage from './pages/SearchPage'
import DetailPage from './pages/DetailPage'
import './styles.css'

function NotFound() {
  return (
    <p className="empty">
      페이지를 찾을 수 없습니다. <Link to="/">처음으로</Link>
    </p>
  )
}

export default function App() {
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          🎬 WatchLog
        </Link>
        <nav>
          <NavLink to="/" end>
            내 목록
          </NavLink>
          <NavLink to="/search">검색</NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<ListPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/show/:id" element={<DetailPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}
