import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../constants/roles'

function destinationByRole(role) {
  if (role === ROLES.ADMIN) {
    return '/admin/users'
  }
  return '/dashboard'
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const emailRef = useRef(null)

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  const onChange = useCallback((event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const onSubmit = useCallback(async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = await login(form.email.trim(), form.password.trim())
      const from = location.state?.from
      navigate(from || destinationByRole(user.role), { replace: true })
    } catch (submitError) {
      setError(submitError.message || 'Нэвтрэх үед алдаа гарлаа.')
    } finally {
      setSubmitting(false)
    }
  }, [form.email, form.password, location.state?.from, login, navigate])

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Нэвтрэх</h2>
        <p className="muted">Role-based LMS систем</p>

        <form className="form" onSubmit={onSubmit}>
          <label>
            Имэйл
            <input
              ref={emailRef}
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="teacher@lms.mn"
              required
            />
          </label>

          <label>
            Нууц үг
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              placeholder="1234"
              required
            />
          </label>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Нэвтэрч байна...' : 'Нэвтрэх'}
          </button>
        </form>

      

        <p className="switch-link">
          Бүртгэлгүй юу? <Link to="/register">Бүртгүүлэх</Link>
        </p>
      </div>
    </div>
  )
}
