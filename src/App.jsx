import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { ROLES } from './constants/roles'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './components/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { CoursesPage } from './pages/CoursesPage'
import { CourseDetailPage } from './pages/CourseDetailPage'
import { AssignmentsPage } from './pages/AssignmentsPage'
import { GradesPage } from './pages/GradesPage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { ProfilePage } from './pages/ProfilePage'
import { UnauthorizedPage } from './pages/UnauthorizedPage'
import { NotFoundPage } from './pages/NotFoundPage'

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="screen-center">Түр хүлээнэ үү...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role === ROLES.ADMIN) {
    return <Navigate to="/admin/users" replace />
  }

  return <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute allowRoles={[ROLES.TEACHER, ROLES.STUDENT, ROLES.ADMIN]} />
        }
      >
        <Route element={<AppLayout />}>
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/courses/:id/assignments" element={<AssignmentsPage />} />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute allowRoles={[ROLES.TEACHER, ROLES.STUDENT, ROLES.ADMIN]} />
        }
      >
        <Route element={<AppLayout />}>
          <Route path="/grades" element={<GradesPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowRoles={[ROLES.ADMIN]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin/users" element={<AdminUsersPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
