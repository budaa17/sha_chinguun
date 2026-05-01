import { useCallback, useMemo, useState } from 'react'
import { deleteItem, getList, updateItem } from '../services/api'
import { useFetch } from '../hooks/useFetch'
import { ROLES } from '../constants/roles'
import { useAuth } from '../hooks/useAuth'

export function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')

  const fetchUsers = useCallback(() => getList('users'), [])
  const { data, loading, error, refetch } = useFetch(fetchUsers)

  const filteredUsers = useMemo(() => {
    const users = data || []
    return users.filter((user) => {
      const query = search.toLowerCase()
      return (
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
      )
    })
  }, [data, search])

  const changeRole = useCallback(async (userId, role) => {
    setActionError('')
    try {
      await updateItem('users', userId, { role })
      await refetch()
    } catch (actionErr) {
      setActionError(actionErr.message || 'Role өөрчлөх үед алдаа гарлаа.')
    }
  }, [refetch])

  const toggleActive = useCallback(async (user) => {
    if (user.id === currentUser?.id) {
      setActionError('Өөрийгөө идэвхгүй болгох боломжгүй.')
      return
    }

    setActionError('')
    try {
      await updateItem('users', user.id, { active: !user.active })
      await refetch()
    } catch (actionErr) {
      setActionError(actionErr.message || 'Төлөв шинэчлэх үед алдаа гарлаа.')
    }
  }, [currentUser?.id, refetch])

  const removeUser = useCallback(async (user) => {
    if (user.id === currentUser?.id) {
      setActionError('Өөрийгөө устгах боломжгүй.')
      return
    }

    if (!window.confirm(`${user.fullName}-г устгах уу?`)) {
      return
    }

    setActionError('')
    try {
      await deleteItem('users', user.id)
      await refetch()
    } catch (actionErr) {
      setActionError(actionErr.message || 'Хэрэглэгч устгах үед алдаа гарлаа.')
    }
  }, [currentUser?.id, refetch])

  if (loading) {
    return <div className="card">Хэрэглэгчид ачааллаж байна...</div>
  }

  if (error) {
    return <div className="card error-text">{error}</div>
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="card-head">
          <h2>Хэрэглэгчийн удирдлага</h2>
          <input
            type="search"
            placeholder="Нэр, имэйл, role..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {actionError && <p className="error-text">{actionError}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Нэр</th>
                <th>Имэйл</th>
                <th>Role</th>
                <th>Төлөв</th>
                <th>Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(event) => changeRole(user.id, event.target.value)}
                    >
                      <option value={ROLES.ADMIN}>ADMIN</option>
                      <option value={ROLES.TEACHER}>TEACHER</option>
                      <option value={ROLES.STUDENT}>STUDENT</option>
                    </select>
                  </td>
                  <td>
                    <span className={`tag ${user.active ? 'success' : 'danger'}`}>
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="row">
                      <button type="button" className="btn btn-soft" onClick={() => toggleActive(user)}>
                        {user.active ? 'Идэвхгүй' : 'Идэвхжүүлэх'}
                      </button>
                      <button type="button" className="btn btn-danger" onClick={() => removeUser(user)}>
                        Устгах
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
