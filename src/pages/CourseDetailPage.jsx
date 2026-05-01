import { Link, useParams } from 'react-router-dom'
import { useCallback, useMemo } from 'react'
import { useFetch } from '../hooks/useFetch'
import { getList } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../constants/roles'

export function CourseDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()

  const fetchCourseDetail = useCallback(async () => {
    const [courseRows, assignments, enrollments, users] = await Promise.all([
      getList('courses', { id }),
      getList('assignments', { courseId: id }),
      getList('enrollments', { courseId: id }),
      getList('users'),
    ])

    return {
      course: courseRows[0],
      assignments,
      enrollments,
      users,
    }
  }, [id])

  const { data, loading, error } = useFetch(fetchCourseDetail)

  const enrolledStudents = useMemo(() => {
    if (!data) {
      return []
    }

    return data.enrollments
      .map((enrollment) =>
        data.users.find((candidate) => candidate.id === enrollment.studentId),
      )
      .filter(Boolean)
  }, [data])

  if (loading) {
    return <div className="card">Хичээл ачааллаж байна...</div>
  }

  if (error || !data?.course) {
    return <div className="card error-text">{error || 'Хичээл олдсонгүй.'}</div>
  }

  return (
    <div className="stack">
      <section className="card">
        <h2>{data.course.title}</h2>
        <p>{data.course.description}</p>
        <p className="muted">
          Ангилал: <strong>{data.course.category}</strong> • Багш: {data.course.teacherName}
        </p>
        <div className="row">
          <Link className="btn btn-soft" to={`/courses/${id}/assignments`}>
            Даалгавар руу
          </Link>
        </div>
      </section>

      <section className="card">
        <h3>Даалгаврын тойм</h3>
        <p>Нийт даалгавар: {data.assignments.length}</p>
      </section>

      {(user?.role === ROLES.TEACHER || user?.role === ROLES.ADMIN) && (
        <section className="card">
          <h3>Бүртгэлтэй сурагчид</h3>
          {enrolledStudents.length === 0 && <p>Сурагч байхгүй байна.</p>}
          <ul className="simple-list">
            {enrolledStudents.map((student) => (
              <li key={student.id}>
                {student.fullName} ({student.email})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
