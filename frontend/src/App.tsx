import { useMutation, useQuery } from '@apollo/client/react'
import { useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import './App.css'
import { CREATE_TASK, DELETE_TASK, UPDATE_TASK } from './graphql/mutations'
import { GET_TASKS } from './graphql/queries'
import type { GetTasksResponse } from './types/graphql'
import type { Task } from './types/task'

interface UpdateTaskResponse {
  updateTask: Task | null
}

interface UpdateTaskVariables {
  id: number
  name: string
  completed: boolean
}

interface CreateTaskResponse {
  createTask: Task
}

interface CreateTaskVariables {
  name: string
  completed: boolean
}

interface DeleteTaskResponse {
  deleteTask: {
    success: boolean
    deletedId: number | null
    message: string | null
  }
}

interface DeleteTaskVariables {
  id: number
}

function App() {
  const { loading, error, data } = useQuery<GetTasksResponse>(GET_TASKS)
  const [updateTask, { loading: saving }] = useMutation<UpdateTaskResponse, UpdateTaskVariables>(UPDATE_TASK)
  const [createTask, { loading: creating }] = useMutation<CreateTaskResponse, CreateTaskVariables>(CREATE_TASK)
  const [runDeleteTask, { loading: deleting }] = useMutation<DeleteTaskResponse, DeleteTaskVariables>(DELETE_TASK)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [editName, setEditName] = useState('')
  const [editCompleted, setEditCompleted] = useState(false)
  const [newTaskName, setNewTaskName] = useState('')
  const [saveError, setSaveError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const tasks = data?.getTasks ?? []

  const closeModals = () => {
    setEditingTask(null)
    setDeletingTask(null)
    setSaveError('')
    setDeleteError('')
  }

  const openEditModal = (task: Task) => {
    setEditingTask(task)
    setDeletingTask(null)
    setEditName(task.name)
    setEditCompleted(task.completed)
    setSaveError('')
  }

  const openDeleteModal = (task: Task) => {
    setDeletingTask(task)
    setEditingTask(null)
    setDeleteError('')
  }

  const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newTaskName.trim()) return

    try {
      await createTask({
        variables: {
          name: newTaskName.trim(),
          completed: false,
        },
        refetchQueries: [{ query: GET_TASKS }],
      })
      setNewTaskName('')
    } catch (mutationError) {
      console.error('Failed to create a new task', mutationError)
    }
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingTask) return

    setSaveError('')
    try {
      const result = await updateTask({
        variables: {
          id: editingTask.id,
          name: editName,
          completed: editCompleted,
        },
        refetchQueries: [{ query: GET_TASKS }],
      })

      if (!result.data?.updateTask) {
        setSaveError('This task could not be found. Please refresh and try again.')
        return
      }

      closeModals()
    } catch (mutationError) {
      setSaveError(mutationError instanceof Error ? mutationError.message : 'Unable to save this task.')
    }
  }

  const handleDeleteTask = async () => {
    if (!deletingTask) return

    setDeleteError('')
    try {
      const result = await runDeleteTask({
        variables: { id: deletingTask.id },
        refetchQueries: [{ query: GET_TASKS }],
      })
      const payload = result.data?.deleteTask

      if (!payload?.success) {
        setDeleteError(payload?.message ?? 'Unable to delete this task.')
        return
      }

      closeModals()
    } catch (mutationError) {
      setDeleteError(mutationError instanceof Error ? mutationError.message : 'Unable to delete this task.')
    }
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) closeModals()
  }

  if (loading) {
    return (
      <main className="app-shell">
        <p className="eyebrow">TASKS</p>
        <h1>Loading your tasks</h1>
        <p className="page-description">Just a moment while everything loads.</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="app-shell">
        <p className="eyebrow">TASKS</p>
        <h1>Tasks are unavailable</h1>
        <p className="error-message" role="alert">{error.message}</p>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <header className="page-header">
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h1>My tasks</h1>
        <p className="page-description">A clear view of what's done and what's next.</p>
      </header>

      <form className="create-task-form" onSubmit={handleCreateTask}>
        <input
          type="text"
          value={newTaskName}
          onChange={(event) => setNewTaskName(event.target.value)}
          placeholder="Enter a new task"
          aria-label="New task name"
          required
        />
        <button type="submit" disabled={creating}>
          {creating ? 'Creating…' : 'Add Task'}
        </button>
      </form>

      <section className="tasks-section" aria-labelledby="tasks-heading">
        <div className="section-heading">
          <h2 id="tasks-heading">Task list</h2>
          <span className="task-count">{tasks.length}</span>
        </div>

        {tasks.length > 0 ? (
          <ul className="task-list">
            {tasks.map((task) => (
              <li className="task-row" key={task.id}>
                <span className="task-name">{task.name}</span>
                <button
                  className="task-edit"
                  type="button"
                  aria-label={`Edit ${task.name}`}
                  onClick={() => openEditModal(task)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                  </svg>
                </button>
                <button
                  className="task-delete"
                  type="button"
                  aria-label={`Delete ${task.name}`}
                  onClick={() => openDeleteModal(task)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14H6L5 6" />
                    <path d="M10 11v5M14 11v5" />
                  </svg>
                </button>
                <span className={`task-status ${task.completed ? 'is-complete' : 'is-pending'}`}>
                  {task.completed ? 'Done' : 'Pending'}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">No tasks yet. You’re all caught up.</p>
        )}
      </section>

      {editingTask && (
        <div
          className="modal-backdrop"
          onClick={handleBackdropClick}
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeModals()
          }}
          role="presentation"
        >
          <section
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-task-title"
          >
            <h2 id="edit-task-title">Edit task</h2>
            <p className="modal-description">Update the details for this task.</p>

            <form onSubmit={handleSave}>
              <div className="modal-fields">
                <label className="modal-field" htmlFor="edit-task-name">
                  <span>Task name</span>
                  <input
                    autoFocus
                    id="edit-task-name"
                    type="text"
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                    required
                  />
                </label>

                <label className="completion-field" htmlFor="edit-task-completed">
                  <input
                    id="edit-task-completed"
                    type="checkbox"
                    checked={editCompleted}
                    onChange={(event) => setEditCompleted(event.target.checked)}
                  />
                  <span>Mark this task as completed</span>
                </label>
              </div>

              {saveError && <p className="modal-error" role="alert">{saveError}</p>}

              <div className="modal-actions">
                <button className="modal-button cancel-button" type="button" onClick={closeModals}>
                  Cancel
                </button>
                <button className="modal-button save-button" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deletingTask && (
        <div
          className="modal-backdrop"
          onClick={handleBackdropClick}
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeModals()
          }}
          role="presentation"
        >
          <section
            className="task-modal delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-task-title"
          >
            <div className="delete-modal-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
              </svg>
            </div>
            <h2 id="delete-task-title">Delete this task?</h2>
            <p className="modal-description">
              <strong>{deletingTask.name}</strong> will be permanently deleted. This action cannot be undone.
            </p>

            {deleteError && <p className="modal-error" role="alert">{deleteError}</p>}

            <div className="modal-actions">
              <button className="modal-button cancel-button" type="button" onClick={closeModals}>
                Cancel
              </button>
              <button
                className="modal-button delete-confirm-button"
                type="button"
                onClick={handleDeleteTask}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Delete task'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
