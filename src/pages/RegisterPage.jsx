import { Link, useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../constants/roles'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const nameRef = useRef(null)

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: ROLES.STUDENT,
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    nameRef.current?.focus()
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
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
        role: form.role,
      })
      navigate('/dashboard', { replace: true })
    } catch (submitError) {
      setError(submitError.message || 'Бүртгэх үед алдаа гарлаа.')
    } finally {
      setSubmitting(false)
    }
  }, [form.email, form.fullName, form.password, form.role, navigate, register])

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Бүртгүүлэх</h2>
        <p className="muted">Шинэ хэрэглэгч үүсгэх</p>

        <form className="form" onSubmit={onSubmit}>
          <label>
            Нэр
            <input
              ref={nameRef}
              name="fullName"
              type="text"
              value={form.fullName}
              onChange={onChange}
              placeholder="Овог Нэр"
              required
            />
          </label>

          <label>
            Имэйл
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="name@lms.mn"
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
              minLength={4}
              required
            />
          </label>

          <label>
            Role
            <select name="role" value={form.role} onChange={onChange}>
              <option value={ROLES.STUDENT}>STUDENT</option>
              <option value={ROLES.TEACHER}>TEACHER</option>
            </select>
          </label>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Бүртгэж байна...' : 'Бүртгүүлэх'}
          </button>
        </form>

        <p className="switch-link">
          Бүртгэлтэй юу? <Link to="/login">Нэвтрэх</Link>
        </p>
      </div>
    </div>
  )
}
