import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useCallback, useMemo } from 'react'
import { useAuth } from '../hooks/useAuth'
import { ROLES, ROLE_LABELS } from '../constants/roles'

function activeLinkClass({ isActive }) {
  return `nav-link${isActive ? ' active' : ''}`
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const navItems = useMemo(() => {
    if (!user) {
      return []
    }

    const common = [
      { to: '/dashboard', label: 'Хяналтын самбар' },
      { to: '/profile', label: 'Профайл' },
    ]

    if (user.role === ROLES.ADMIN) {
      return [
        { to: '/admin/users', label: 'Хэрэглэгчид' },
        { to: '/courses', label: 'Хичээлүүд' },
        { to: '/grades', label: 'Дүн' },
        ...common,
      ]
    }

    return [
      ...common,
      { to: '/courses', label: 'Хичээлүүд' },
      { to: '/grades', label: 'Дүн' },
    ]
  }, [user])

  const onLogout = useCallback(() => {
    logout()
    navigate('/login')
  }, [logout, navigate])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <h1>NovaLMS</h1>
          <span>React + JSON Server</span>
        </div>

        <div className="topbar-right">
          <div className="user-chip">
            <strong>{user?.fullName}</strong>
            <small>{ROLE_LABELS[user?.role]}</small>
          </div>
          <button type="button" className="btn btn-soft" onClick={onLogout}>
            Гарах
          </button>
        </div>
      </header>

      <nav className="nav">
        {navItems.map((item) => (
          <NavLink key={item.to} className={activeLinkClass} to={item.to}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className="page-wrap">
        <Outlet />
      </main>
    </div>
  )
}
