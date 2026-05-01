import { useCallback, useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const onChange = useCallback((event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const onSubmit = useCallback(async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const payload = {
        fullName: form.fullName.trim(),
      }

      if (form.password.trim()) {
        payload.password = form.password.trim()
      }

      await updateProfile(payload)
      setForm((prev) => ({ ...prev, password: '' }))
      setMessage('Профайл амжилттай шинэчлэгдлээ.')
    } catch (submitError) {
      setError(submitError.message || 'Профайл шинэчлэх үед алдаа гарлаа.')
    } finally {
      setSaving(false)
    }
  }, [form.fullName, form.password, updateProfile])

  return (
    <div className="stack">
      <section className="card">
        <h2>Профайл</h2>
        <p className="muted">
          Имэйл: <strong>{user?.email}</strong> • Role: <strong>{user?.role}</strong>
        </p>
      </section>

      <section className="card">
        <form className="form" onSubmit={onSubmit}>
          <label>
            Нэр
            <input name="fullName" value={form.fullName} onChange={onChange} required />
          </label>

          <label>
            Шинэ нууц үг
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              placeholder="Хоосон үлдээвэл солихгүй"
              minLength={4}
            />
          </label>

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Хадгалж байна...' : 'Хадгалах'}
          </button>
        </form>
      </section>
    </div>
  )
}
