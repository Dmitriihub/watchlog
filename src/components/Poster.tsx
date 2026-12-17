export default function Poster({ src, name }: { src: string | null; name: string }) {
  if (!src) return <div className="poster empty">이미지 없음</div>
  return <img className="poster" src={src} alt={`${name} 포스터`} loading="lazy" />
}
