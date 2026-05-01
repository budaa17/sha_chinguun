import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { createItem, deleteItem, generateId, getList, updateItem } from '../services/api'
import { ROLES } from '../constants/roles'

const initialState = {
  loading: true,
  error: '',
  items: [],
  enrollments: [],
  search: '',
  category: 'ALL',
}

function reducer(state, action) {
  switch (action.type) {
    case 'set_loading':
      return { ...state, loading: action.payload }
    case 'set_error':
      return { ...state, error: action.payload }
    case 'set_courses':
      return { ...state, items: action.payload }
    case 'set_enrollments':
      return { ...state, enrollments: action.payload }
    case 'set_search':
      return { ...state, search: action.payload }
    case 'set_category':
      return { ...state, category: action.payload }
    default:
      return state
  }
}

export function useCourses(currentUser) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const loadCourses = useCallback(async () => {
    dispatch({ type: 'set_loading', payload: true })
    dispatch({ type: 'set_error', payload: '' })

    try {
      const [courses, enrollments] = await Promise.all([
        getList('courses'),
        getList('enrollments'),
      ])

      dispatch({ type: 'set_courses', payload: courses })
      dispatch({ type: 'set_enrollments', payload: enrollments })
    } catch (error) {
      dispatch({ type: 'set_error', payload: error.message || 'Алдаа гарлаа.' })
    } finally {
      dispatch({ type: 'set_loading', payload: false })
    }
  }, [])

  useEffect(() => {
    loadCourses()
  }, [loadCourses])

  const categories = useMemo(() => {
    const courseCategories = state.items.map((course) => course.category)
    return ['ALL', ...new Set(courseCategories)]
  }, [state.items])

  const filteredCourses = useMemo(() => {
    return state.items.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(state.search.toLowerCase()) ||
        course.description.toLowerCase().includes(state.search.toLowerCase())
      const matchesCategory =
        state.category === 'ALL' || course.category === state.category

      if (currentUser?.role === ROLES.TEACHER) {
        return (
          course.teacherId === currentUser.id && matchesSearch && matchesCategory
        )
      }

      return matchesSearch && matchesCategory
    })
  }, [currentUser?.id, currentUser?.role, state.category, state.items, state.search])

  const enrolledCourseIds = useMemo(() => {
    if (!currentUser?.id) {
      return new Set()
    }

    return new Set(
      state.enrollments
        .filter((enrollment) => enrollment.studentId === currentUser.id)
        .map((enrollment) => enrollment.courseId),
    )
  }, [currentUser?.id, state.enrollments])

  const saveCourse = useCallback(async (payload, editId) => {
    if (editId) {
      await updateItem('courses', editId, payload)
    } else {
      await createItem('courses', {
        ...payload,
        id: generateId('c'),
      })
    }
    await loadCourses()
  }, [loadCourses])

  const removeCourse = useCallback(async (courseId) => {
    await deleteItem('courses', courseId)
    await loadCourses()
  }, [loadCourses])

  const enrollToCourse = useCallback(async (courseId) => {
    if (!currentUser?.id) {
      return
    }

    const existing = state.enrollments.find(
      (enrollment) =>
        enrollment.courseId === courseId && enrollment.studentId === currentUser.id,
    )

    if (existing) {
      return
    }

    await createItem('enrollments', {
      id: generateId('e'),
      courseId,
      studentId: currentUser.id,
      status: 'ACTIVE',
    })
    await loadCourses()
  }, [currentUser?.id, loadCourses, state.enrollments])

  return {
    loading: state.loading,
    error: state.error,
    courses: filteredCourses,
    allCourses: state.items,
    categories,
    search: state.search,
    category: state.category,
    enrolledCourseIds,
    setSearch: (value) => dispatch({ type: 'set_search', payload: value }),
    setCategory: (value) => dispatch({ type: 'set_category', payload: value }),
    saveCourse,
    removeCourse,
    enrollToCourse,
    refetch: loadCourses,
  }
}
