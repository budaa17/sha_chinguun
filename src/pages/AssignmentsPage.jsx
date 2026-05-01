import { useCallback, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { createItem, generateId, getList, updateItem, deleteItem } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useFetch } from '../hooks/useFetch'
import { ROLES } from '../constants/roles'

const emptyAssignment = {
  title: '',
  description: '',
  dueDate: '',
}

export function AssignmentsPage() {
  const { id: courseId } = useParams()
  const { user } = useAuth()
  const [assignmentForm, setAssignmentForm] = useState(emptyAssignment)
  const [editAssignmentId, setEditAssignmentId] = useState('')
  const [drafts, setDrafts] = useState({})
  const [errorText, setErrorText] = useState('')
  const [loadingAction, setLoadingAction] = useState(false)

  const fetchAssignmentsData = useCallback(async () => {
    const [courseRows, assignments, submissions] = await Promise.all([
      getList('courses', { id: courseId }),
      getList('assignments', { courseId }),
      getList('submissions', { courseId }),
    ])
    return {
      course: courseRows[0],
      assignments,
      submissions,
    }
  }, [courseId])

  const { data, loading, error, refetch } = useFetch(fetchAssignmentsData)

  const canManageAssignments =
    user?.role === ROLES.TEACHER && data?.course?.teacherId === user?.id

  const ownSubmissions = useMemo(() => {
    if (!data?.submissions || !user?.id) {
      return []
    }
    return data.submissions.filter((item) => item.studentId === user.id)
  }, [data?.submissions, user?.id])

  const submissionByAssignment = useMemo(() => {
    const map = new Map()
    ownSubmissions.forEach((submission) => {
      map.set(submission.assignmentId, submission)
    })
    return map
  }, [ownSubmissions])

  const onAssignmentChange = useCallback((event) => {
    const { name, value } = event.target
    setAssignmentForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const onSaveAssignment = useCallback(async (event) => {
    event.preventDefault()
    setErrorText('')
    setLoadingAction(true)

    try {
      if (editAssignmentId) {
        await updateItem('assignments', editAssignmentId, assignmentForm)
      } else {
        await createItem('assignments', {
          id: generateId('a'),
          courseId,
          title: assignmentForm.title.trim(),
          description: assignmentForm.description.trim(),
          dueDate: assignmentForm.dueDate,
          createdBy: user.id,
        })
      }
      setAssignmentForm(emptyAssignment)
      setEditAssignmentId('')
      await refetch()
    } catch (actionError) {
      setErrorText(actionError.message || 'Даалгавар хадгалах үед алдаа гарлаа.')
    } finally {
      setLoadingAction(false)
    }
  }, [assignmentForm, courseId, editAssignmentId, refetch, user.id])

  const onDeleteAssignment = useCallback(async (assignmentId) => {
    if (!window.confirm('Даалгаврыг устгах уу?')) {
      return
    }

    setErrorText('')
    try {
      await deleteItem('assignments', assignmentId)
      await refetch()
    } catch (actionError) {
      setErrorText(actionError.message || 'Устгах үед алдаа гарлаа.')
    }
  }, [refetch])

  const onStartEdit = useCallback((assignment) => {
    setEditAssignmentId(assignment.id)
    setAssignmentForm({
      title: assignment.title,
      description: assignment.description,
      dueDate: assignment.dueDate,
    })
  }, [])

  const onCancelEdit = useCallback(() => {
    setEditAssignmentId('')
    setAssignmentForm(emptyAssignment)
  }, [])

  const onDraftChange = useCallback((assignmentId, value) => {
    setDrafts((prev) => ({ ...prev, [assignmentId]: value }))
  }, [])

  const onSubmitWork = useCallback(async (assignmentId) => {
    const content = (drafts[assignmentId] || '').trim()
    if (!content) {
      return
    }

    setErrorText('')
    setLoadingAction(true)

    try {
      const existing = submissionByAssignment.get(assignmentId)
      const payload = {
        courseId,
        assignmentId,
        studentId: user.id,
        content,
        submittedAt: new Date().toISOString(),
      }
      if (existing) {
        await updateItem('submissions', existing.id, payload)
      } else {
        await createItem('submissions', {
          id: generateId('s'),
          ...payload,
        })
      }
      await refetch()
    } catch (submitError) {
      setErrorText(submitError.message || 'Даалгавар илгээх үед алдаа гарлаа.')
    } finally {
      setLoadingAction(false)
    }
  }, [courseId, drafts, refetch, submissionByAssignment, user.id])

  if (loading) {
    return <div className="card">Даалгавар ачааллаж байна...</div>
  }

  if (error || !data?.course) {
    return <div className="card error-text">{error || 'Хичээл олдсонгүй.'}</div>
  }

  return (
    <div className="stack">
      <section className="card">
        <h2>{data.course.title} - Даалгавар</h2>
        <p className="muted">Нийт: {data.assignments.length}</p>
      </section>

      {canManageAssignments && (
        <section className="card">
          <h3>{editAssignmentId ? 'Даалгавар засах' : 'Даалгавар нэмэх'}</h3>
          <form className="form" onSubmit={onSaveAssignment}>
            <label>
              Нэр
              <input
                name="title"
                value={assignmentForm.title}
                onChange={onAssignmentChange}
                required
              />
            </label>
            <label>
              Дэлгэрэнгүй
              <textarea
                name="description"
                rows={3}
                value={assignmentForm.description}
                onChange={onAssignmentChange}
                required
              />
            </label>
            <label>
              Дуусах огноо
              <input
                name="dueDate"
                type="date"
                value={assignmentForm.dueDate}
                onChange={onAssignmentChange}
                required
              />
            </label>

            <div className="row">
              <button type="submit" className="btn btn-primary" disabled={loadingAction}>
                {loadingAction ? 'Хадгалж байна...' : 'Хадгалах'}
              </button>
              {editAssignmentId && (
                <button type="button" className="btn btn-soft" onClick={onCancelEdit}>
                  Болих
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {errorText && <div className="card error-text">{errorText}</div>}

      <section className="card">
        <div className="list">
          {data.assignments.map((assignment) => {
            const ownSubmission = submissionByAssignment.get(assignment.id)
            return (
              <article key={assignment.id} className="list-item">
                <div>
                  <h3>{assignment.title}</h3>
                  <p>{assignment.description}</p>
                  <small>Due: {assignment.dueDate}</small>
                </div>

                {canManageAssignments && (
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-soft"
                      onClick={() => onStartEdit(assignment)}
                    >
                      Засах
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => onDeleteAssignment(assignment.id)}
                    >
                      Устгах
                    </button>
                  </div>
                )}

                {user?.role === ROLES.STUDENT && (
                  <div className="submission-box">
                    <textarea
                      rows={3}
                      placeholder="Хариултаа оруулна уу..."
                      value={drafts[assignment.id] ?? ownSubmission?.content ?? ''}
                      onChange={(event) => onDraftChange(assignment.id, event.target.value)}
                    />
                    <div className="row">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onSubmitWork(assignment.id)}
                        disabled={loadingAction}
                      >
                        {ownSubmission ? 'Шинэчилж илгээх' : 'Илгээх'}
                      </button>
                      {ownSubmission && <small>Илгээсэн: {ownSubmission.submittedAt}</small>}
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
