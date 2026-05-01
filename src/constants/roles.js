export const ROLES = {
  ADMIN: 'ADMIN',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
}

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Админ',
  [ROLES.TEACHER]: 'Багш',
  [ROLES.STUDENT]: 'Сурагч',
}

export const DASHBOARD_BY_ROLE = {
  [ROLES.ADMIN]: '/admin/users',
  [ROLES.TEACHER]: '/dashboard',
  [ROLES.STUDENT]: '/dashboard',
}
