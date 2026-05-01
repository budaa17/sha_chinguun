import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useFetch } from '../hooks/useFetch'
import { getList } from '../services/api'
import { ROLES } from '../constants/roles'

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const fetchDashboardData = useCallback(async () => {
    const [users, courses, assignments, enrollments, grades, submissions] =
      await Promise.all([
        getList('users'),
        getList('courses'),
        getList('assignments'),
        getList('enrollments'),
        getList('grades'),
        getList('submissions'),
      ])
    return { users, courses, assignments, enrollments, grades, submissions }
  }, [])

  const { data, loading, error } = useFetch(fetchDashboardData)

  const cards = useMemo(() => {
    if (!data || !user) {
      return []
    }

    if (user.role === ROLES.ADMIN) {
      const activeUsers = data.users.filter((item) => item.active).length
      return [
        { label: 'Нийт хэрэглэгч', value: data.users.length },
        { label: 'Идэвхтэй хэрэглэгч', value: activeUsers },
        { label: 'Нийт хичээл', value: data.courses.length },
        { label: 'Нийт дүн', value: data.grades.length },
      ]
    }

    if (user.role === ROLES.TEACHER) {
      const ownCourses = data.courses.filter((item) => item.teacherId === user.id)
      const ownCourseIds = ownCourses.map((course) => course.id)
      const ownAssignments = data.assignments.filter((item) =>
        ownCourseIds.includes(item.courseId),
      )
      const ownGrades = data.grades.filter((item) => item.teacherId === user.id)
      const ownStudents = new Set(
        data.enrollments
          .filter((item) => ownCourseIds.includes(item.courseId))
          .map((item) => item.studentId),
      )

      return [
        { label: 'Миний хичээл', value: ownCourses.length },
        { label: 'Даалгавар', value: ownAssignments.length },
        { label: 'Оруулсан дүн', value: ownGrades.length },
        { label: 'Сурагчид', value: ownStudents.size },
      ]
    }

    const ownEnrollments = data.enrollments.filter((item) => item.studentId === user.id)
    const ownCourseIds = ownEnrollments.map((item) => item.courseId)
    const ownAssignments = data.assignments.filter((item) =>
      ownCourseIds.includes(item.courseId),
    )
    const ownSubmissions = data.submissions.filter((item) => item.studentId === user.id)
    const ownGrades = data.grades.filter((item) => item.studentId === user.id)
    const avgScore = ownGrades.length
      ? (
          ownGrades.reduce((acc, current) => acc + Number(current.score || 0), 0) /
          ownGrades.length
        ).toFixed(1)
      : 0

    return [
      { label: 'Бүртгэлтэй хичээл', value: ownEnrollments.length },
      { label: 'Нийт даалгавар', value: ownAssignments.length },
      { label: 'Илгээсэн ажил', value: ownSubmissions.length },
      { label: 'Дундаж дүн', value: avgScore },
    ]
  }, [data, user])

  const cardTargets = useMemo(() => {
    if (!user) {
      return []
    }

    if (user.role === ROLES.ADMIN) {
      return ['/admin/users', '/admin/users', '/courses', '/grades']
    }

    if (user.role === ROLES.TEACHER) {
      return ['/courses', '/courses', '/grades', '/courses']
    }

    return ['/courses', '/courses', '/courses', '/grades']
  }, [user])

  const onCardClick = useCallback((index) => {
    const target = cardTargets[index]
    if (target) {
      navigate(target)
    }
  }, [cardTargets, navigate])

  if (loading) {
    return <div className="card">Dashboard ачааллаж байна...</div>
  }

  if (error) {
    return <div className="card error-text">{error}</div>
  }

  return (
    <div className="stack">
      <section className="card">
        <h2>Сайн байна уу, {user?.fullName}</h2>
        <p className="muted">
          Таны role: <strong>{user?.role}</strong>
        </p>
      </section>

      <section className="grid grid-4">
        {cards.map((card, index) => (
          <button
            key={card.label}
            type="button"
            className="stat stat-action"
            onClick={() => onCardClick(index)}
          >
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </button>
        ))}
      </section>
    </div>
  )
}
