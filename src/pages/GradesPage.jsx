import { useCallback, useMemo, useState } from 'react'
import { createItem, generateId, getList, updateItem } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useFetch } from '../hooks/useFetch'
import { ROLES } from '../constants/roles'

const emptyGradeForm = {
  courseId: '',
  assignmentId: '',
  studentId: '',
  score: '',
  feedback: '',
}

export function GradesPage() {
  const { user } = useAuth()
  const [form, setForm] = useState(emptyGradeForm)
  const [editId, setEditId] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [actionError, setActionError] = useState('')

  const fetchGradeData = useCallback(async () => {
    const [grades, courses, users, assignments, enrollments] = await Promise.all([
      getList('grades'),
      getList('courses'),
      getList('users'),
      getList('assignments'),
      getList('enrollments'),
    ])
    return {
      grades,
      courses,
      users,
      assignments,
      enrollments,
    }
  }, [])

  const { data, loading, error, refetch } = useFetch(fetchGradeData)

  const teacherCourses = useMemo(() => {
    if (!data || user?.role !== ROLES.TEACHER) {
      return []
    }
    return data.courses.filter((course) => course.teacherId === user.id)
  }, [data, user?.id, user?.role])

  const visibleGrades = useMemo(() => {
    if (!data || !user) {
      return []
    }

    let list = data.grades

    if (user.role === ROLES.TEACHER) {
      list = list.filter((grade) => grade.teacherId === user.id)
    }

    if (user.role === ROLES.STUDENT) {
      list = list.filter((grade) => grade.studentId === user.id)
    }

    if (studentSearch.trim()) {
      const ids = data.users
        .filter((candidate) =>
          candidate.fullName.toLowerCase().includes(studentSearch.toLowerCase()),
        )
        .map((item) => item.id)
      list = list.filter((grade) => ids.includes(grade.studentId))
    }

    if (statusFilter !== 'ALL') {
      list = list.filter((grade) => {
        const score = Number(grade.score || 0)
        return statusFilter === 'PASS' ? score >= 60 : score < 60
      })
    }

    return list
  }, [data, statusFilter, studentSearch, user])

  const courseStudents = useMemo(() => {
    if (!data || !form.courseId) {
      return []
    }

    const studentIds = data.enrollments
      .filter((item) => item.courseId === form.courseId)
      .map((item) => item.studentId)
    return data.users.filter(
      (candidate) =>
        studentIds.includes(candidate.id) && candidate.role === ROLES.STUDENT,
    )
  }, [data, form.courseId])

  const courseAssignments = useMemo(() => {
    if (!data || !form.courseId) {
      return []
    }
    return data.assignments.filter((item) => item.courseId === form.courseId)
  }, [data, form.courseId])

  const onChangeForm = useCallback((event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const onEdit = useCallback((grade) => {
    setEditId(grade.id)
    setForm({
      courseId: grade.courseId,
      assignmentId: grade.assignmentId || '',
      studentId: grade.studentId,
      score: String(grade.score ?? ''),
      feedback: grade.feedback || '',
    })
  }, [])

  const onCancelEdit = useCallback(() => {
    setEditId('')
    setForm(emptyGradeForm)
    setActionError('')
  }, [])

  const onSubmit = useCallback(async (event) => {
    event.preventDefault()
    setActionError('')

    const payload = {
      courseId: form.courseId,
      assignmentId: form.assignmentId || '',
      studentId: form.studentId,
      teacherId: user.id,
      score: Number(form.score),
      feedback: form.feedback.trim(),
      updatedAt: new Date().toISOString(),
    }

    try {
      if (editId) {
        await updateItem('grades', editId, payload)
      } else {
        await createItem('grades', {
          id: generateId('g'),
          ...payload,
        })
      }
      setEditId('')
      setForm(emptyGradeForm)
      await refetch()
    } catch (submitError) {
      setActionError(submitError.message || 'Дүн хадгалах үед алдаа гарлаа.')
    }
  }, [editId, form.assignmentId, form.courseId, form.feedback, form.score, form.studentId, refetch, user.id])

  const courseById = useMemo(() => {
    const map = new Map()
    data?.courses?.forEach((item) => map.set(item.id, item))
    return map
  }, [data?.courses])

  const userById = useMemo(() => {
    const map = new Map()
    data?.users?.forEach((item) => map.set(item.id, item))
    return map
  }, [data?.users])

  if (loading) {
    return <div className="card">Дүн ачааллаж байна...</div>
  }

  if (error) {
    return <div className="card error-text">{error}</div>
  }

  return (
    <div className="stack">
      {user?.role === ROLES.TEACHER && (
        <section className="card">
          <h2>Дүн оруулах / засах</h2>
          <form className="form grid grid-3" onSubmit={onSubmit}>
            <label>
              Хичээл
              <select name="courseId" value={form.courseId} onChange={onChangeForm} required>
                <option value="">Сонгох</option>
                {teacherCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Сурагч
              <select name="studentId" value={form.studentId} onChange={onChangeForm} required>
                <option value="">Сонгох</option>
                {courseStudents.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.fullName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Даалгавар
              <select name="assignmentId" value={form.assignmentId} onChange={onChangeForm}>
                <option value="">Ерөнхий дүн</option>
                {courseAssignments.map((assignment) => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Оноо
              <input
                name="score"
                type="number"
                min="0"
                max="100"
                value={form.score}
                onChange={onChangeForm}
                required
              />
            </label>

            <label className="span-2">
              Тайлбар
              <input
                name="feedback"
                value={form.feedback}
                onChange={onChangeForm}
                placeholder="Feedback..."
              />
            </label>

            {actionError && <p className="error-text span-3">{actionError}</p>}

            <div className="row span-3">
              <button type="submit" className="btn btn-primary">
                {editId ? 'Шинэчлэх' : 'Дүн нэмэх'}
              </button>
              {editId && (
                <button type="button" className="btn btn-soft" onClick={onCancelEdit}>
                  Болих
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>Дүнгийн жагсаалт</h2>
          <div className="row">
            <input
              type="search"
              placeholder="Сурагчаар хайх..."
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
            />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">Бүгд</option>
              <option value="PASS">Тэнцсэн</option>
              <option value="FAIL">Унасан</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Хичээл</th>
                <th>Сурагч</th>
                <th>Оноо</th>
                <th>Тайлбар</th>
                {user?.role === ROLES.TEACHER && <th>Үйлдэл</th>}
              </tr>
            </thead>
            <tbody>
              {visibleGrades.map((grade) => (
                <tr key={grade.id}>
                  <td>{courseById.get(grade.courseId)?.title || grade.courseId}</td>
                  <td>{userById.get(grade.studentId)?.fullName || grade.studentId}</td>
                  <td>{grade.score}</td>
                  <td>{grade.feedback}</td>
                  {user?.role === ROLES.TEACHER && (
                    <td>
                      <button type="button" className="btn btn-soft" onClick={() => onEdit(grade)}>
                        Засах
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
