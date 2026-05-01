import { Link } from 'react-router-dom'
import { useCallback, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useCourses } from '../hooks/useCourses'
import { ROLES } from '../constants/roles'

const emptyForm = {
  title: '',
  description: '',
  category: '',
}

export function CoursesPage() {
  const { user } = useAuth()
  const {
    loading,
    error,
    courses,
    allCourses,
    categories,
    search,
    category,
    enrolledCourseIds,
    setSearch,
    setCategory,
    saveCourse,
    removeCourse,
    enrollToCourse,
  } = useCourses(user)

  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState('')

  const canManageCourses = user?.role === ROLES.TEACHER
  const canEnroll = user?.role === ROLES.STUDENT

  const visibleCourses = useMemo(() => {
    return user?.role === ROLES.TEACHER ? courses : allCourses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.description.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = category === 'ALL' || course.category === category
      return matchesSearch && matchesCategory
    })
  }, [allCourses, category, courses, search, user?.role])

  const onFormChange = useCallback((event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const onSubmitCourse = useCallback(async (event) => {
    event.preventDefault()
    setActionError('')
    setSubmitting(true)

    try {
      await saveCourse(
        {
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category.trim(),
          teacherId: user.id,
          teacherName: user.fullName,
        },
        editId || null,
      )
      setForm(emptyForm)
      setEditId('')
    } catch (submitError) {
      setActionError(submitError.message || 'Хичээл хадгалах үед алдаа гарлаа.')
    } finally {
      setSubmitting(false)
    }
  }, [editId, form.category, form.description, form.title, saveCourse, user.fullName, user.id])

  const startEdit = useCallback((course) => {
    setEditId(course.id)
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
    })
    setActionError('')
  }, [])

  const cancelEdit = useCallback(() => {
    setEditId('')
    setForm(emptyForm)
    setActionError('')
  }, [])

  const onDelete = useCallback(async (courseId) => {
    if (!window.confirm('Энэ хичээлийг устгах уу?')) {
      return
    }
    try {
      await removeCourse(courseId)
    } catch (deleteError) {
      setActionError(deleteError.message || 'Устгах үед алдаа гарлаа.')
    }
  }, [removeCourse])

  const onEnroll = useCallback(async (courseId) => {
    try {
      await enrollToCourse(courseId)
    } catch (enrollError) {
      setActionError(enrollError.message || 'Хичээлд бүртгүүлэх үед алдаа гарлаа.')
    }
  }, [enrollToCourse])

  return (
    <div className="stack">
      <section className="card">
        <div className="card-head">
          <h2>Хичээлийн удирдлага</h2>
          <p className="muted">Search + category filter</p>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder="Хичээлээр хайх..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </section>

      {canManageCourses && (
        <section className="card">
          <h3>{editId ? 'Хичээл засах' : 'Шинэ хичээл нэмэх'}</h3>
          <form className="form grid grid-3" onSubmit={onSubmitCourse}>
            <label>
              Нэр
              <input
                name="title"
                value={form.title}
                onChange={onFormChange}
                required
              />
            </label>

            <label>
              Ангилал
              <input
                name="category"
                value={form.category}
                onChange={onFormChange}
                required
              />
            </label>

            <label className="span-3">
              Тайлбар
              <textarea
                name="description"
                value={form.description}
                onChange={onFormChange}
                rows={3}
                required
              />
            </label>

            {actionError && <p className="error-text span-3">{actionError}</p>}

            <div className="row span-3">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Хадгалж байна...' : 'Хадгалах'}
              </button>
              {editId && (
                <button type="button" className="btn btn-soft" onClick={cancelEdit}>
                  Болих
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="card">
        {loading && <p>Хичээл ачааллаж байна...</p>}
        {error && <p className="error-text">{error}</p>}

        <div className="list">
          {visibleCourses.map((course) => (
            <article key={course.id} className="list-item">
              <div>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <small>
                  {course.category} • {course.teacherName}
                </small>
              </div>

              <div className="row">
                <Link className="btn btn-soft" to={`/courses/${course.id}`}>
                  Дэлгэрэнгүй
                </Link>
                <Link className="btn btn-soft" to={`/courses/${course.id}/assignments`}>
                  Даалгавар
                </Link>

                {canManageCourses && (
                  <>
                    <button type="button" className="btn btn-soft" onClick={() => startEdit(course)}>
                      Засах
                    </button>
                    <button type="button" className="btn btn-danger" onClick={() => onDelete(course.id)}>
                      Устгах
                    </button>
                  </>
                )}

                {canEnroll && !enrolledCourseIds.has(course.id) && (
                  <button type="button" className="btn btn-primary" onClick={() => onEnroll(course.id)}>
                    Бүртгүүлэх
                  </button>
                )}
                {canEnroll && enrolledCourseIds.has(course.id) && (
                  <span className="tag success">Бүртгэлтэй</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
