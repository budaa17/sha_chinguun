import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>404</h2>
        <p className="muted">Хуудас олдсонгүй.</p>
        <Link className="btn btn-primary" to="/dashboard">
          Буцах
        </Link>
      </div>
    </div>
  )
}
