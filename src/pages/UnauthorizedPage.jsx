import { Link } from 'react-router-dom'

export function UnauthorizedPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Хандах эрхгүй</h2>
        <p className="muted">Энэ хуудас руу таны role-оор хандах боломжгүй.</p>
        <Link className="btn btn-primary" to="/dashboard">
          Dashboard руу буцах
        </Link>
      </div>
    </div>
  )
}
