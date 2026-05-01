import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { createItem, generateId, getList, updateItem } from '../services/api'
import { ROLES } from '../constants/roles'

const STORAGE_KEY = 'lms_session'

export const AuthContext = createContext(null)

function normalizeSessionUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    active: user.active,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setUser(JSON.parse(saved))
    }
    setLoading(false)
  }, [])

  const setSession = useCallback((nextUser) => {
    if (!nextUser) {
      localStorage.removeItem(STORAGE_KEY)
      setUser(null)
      return
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }, [])

  const login = useCallback(async (email, password) => {
    setError('')
    const users = await getList('users', { email })
    const matched = users.find(
      (candidate) =>
        candidate.email.toLowerCase() === email.toLowerCase() &&
        candidate.password === password,
    )

    if (!matched) {
      throw new Error('Имэйл эсвэл нууц үг буруу байна.')
    }

    if (!matched.active) {
      throw new Error('Таны бүртгэл идэвхгүй байна.')
    }

    const sessionUser = normalizeSessionUser(matched)
    setSession(sessionUser)
    return sessionUser
  }, [setSession])

  const register = useCallback(async ({ fullName, email, password, role }) => {
    setError('')
    const users = await getList('users', { email })
    const exists = users.some(
      (candidate) => candidate.email.toLowerCase() === email.toLowerCase(),
    )
    if (exists) {
      throw new Error('Энэ имэйлээр бүртгэл аль хэдийн байна.')
    }

    const created = await createItem('users', {
      id: generateId('u'),
      fullName,
      email,
      password,
      role: role || ROLES.STUDENT,
      active: true,
    })

    const sessionUser = normalizeSessionUser(created)
    setSession(sessionUser)
    return sessionUser
  }, [setSession])

  const logout = useCallback(() => {
    setSession(null)
  }, [setSession])

  const refreshUser = useCallback(async () => {
    if (!user?.id) {
      return null
    }

    const users = await getList('users', { id: user.id })
    const latest = users[0]
    if (!latest || !latest.active) {
      setSession(null)
      return null
    }

    const sessionUser = normalizeSessionUser(latest)
    setSession(sessionUser)
    return sessionUser
  }, [setSession, user?.id])

  const updateProfile = useCallback(async (payload) => {
    if (!user?.id) {
      throw new Error('Нэвтрээгүй байна.')
    }

    const updated = await updateItem('users', user.id, payload)
    const sessionUser = normalizeSessionUser(updated)
    setSession(sessionUser)
    return sessionUser
  }, [setSession, user?.id])

  const value = useMemo(() => ({
    user,
    loading,
    error,
    setError,
    login,
    register,
    logout,
    refreshUser,
    updateProfile,
  }), [error, loading, login, logout, refreshUser, register, updateProfile, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
