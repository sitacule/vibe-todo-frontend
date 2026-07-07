import { useCallback, useEffect, useState } from 'react'
import TodoItem from './TodoItem.jsx'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE
const PRIORITY_ORDER = { high: 0, mid: 1, low: 2 }
const FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'active', label: '진행중' },
  { key: 'done', label: '완료' },
]

async function apiRequest(url, options) {
  const res = await fetch(url, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message || `요청 실패 (${res.status})`)
  }
  return res.status === 204 ? null : res.json()
}

function App() {
  const [todos, setTodos] = useState([])
  const [filter, setFilter] = useState('all')
  const [loadError, setLoadError] = useState(null)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('mid')
  const [dueDate, setDueDate] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await apiRequest(API_BASE)
      setTodos(data)
      setLoadError(null)
    } catch (err) {
      setLoadError(err.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleAdd = async (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    try {
      const created = await apiRequest(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed, priority, dueDate: dueDate || null }),
      })
      setTodos((prev) => [created, ...prev])
      setTitle('')
      setDueDate('')
    } catch (err) {
      alert('할일 추가 실패: ' + err.message)
    }
  }

  const handleToggle = async (todo) => {
    try {
      const updated = await apiRequest(`${API_BASE}/${todo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed }),
      })
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))
    } catch (err) {
      alert('상태 변경 실패: ' + err.message)
    }
  }

  const handleUpdateTitle = async (id, newTitle) => {
    try {
      const updated = await apiRequest(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      })
      setTodos((prev) => prev.map((t) => (t._id === updated._id ? updated : t)))
    } catch (err) {
      alert('수정 실패: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    try {
      await apiRequest(`${API_BASE}/${id}`, { method: 'DELETE' })
      setTodos((prev) => prev.filter((t) => t._id !== id))
    } catch (err) {
      alert('삭제 실패: ' + err.message)
    }
  }

  const handleClearDone = async () => {
    const doneItems = todos.filter((t) => t.completed)
    if (!doneItems.length) return
    if (!confirm(`완료된 ${doneItems.length}개 항목을 삭제할까요?`)) return
    try {
      await Promise.all(doneItems.map((t) => apiRequest(`${API_BASE}/${t._id}`, { method: 'DELETE' })))
      setTodos((prev) => prev.filter((t) => !t.completed))
    } catch (err) {
      alert('삭제 실패: ' + err.message)
    }
  }

  const visible = todos
    .filter((t) => (filter === 'all' ? true : filter === 'done' ? t.completed : !t.completed))
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed - b.completed
      if (PRIORITY_ORDER[a.priority] !== PRIORITY_ORDER[b.priority])
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
      if (a.dueDate) return -1
      if (b.dueDate) return 1
      return new Date(a.createdAt) - new Date(b.createdAt)
    })

  const total = todos.length
  const done = todos.filter((t) => t.completed).length
  const pct = total ? Math.round((done / total) * 100) : 0

  const todayLabel = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

  return (
    <div className="container">
      <header>
        <h1>✅ 할일 목록</h1>
        <div className="date">{todayLabel}</div>
        <div className="progress-wrap">
          <div className="progress-label">
            <span>
              {total}개 중 {done}개 완료
            </span>
            <span>{pct}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </header>

      {loadError && (
        <div className="error-banner">
          백엔드 서버({API_BASE})에 연결할 수 없습니다: {loadError}
        </div>
      )}

      <div className="input-card">
        <form onSubmit={handleAdd}>
          <div className="input-row">
            <input
              type="text"
              placeholder="할일을 입력하세요..."
              value={title}
              maxLength={200}
              autoComplete="off"
              onChange={(e) => setTitle(e.target.value)}
            />
            <button type="submit" className="add-btn">
              추가
            </button>
          </div>
          <div className="options-row">
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="mid">보통</option>
              <option value="high">높음</option>
              <option value="low">낮음</option>
            </select>
            <input
              type="date"
              value={dueDate}
              title="마감일"
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </form>
      </div>

      <div className="toolbar">
        <div className="filters">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-btn${filter === f.key ? ' active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="clear-btn" onClick={handleClearDone}>
          완료 항목 삭제
        </button>
      </div>

      <ul className="todo-list">
        {visible.map((todo) => (
          <TodoItem
            key={todo._id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onUpdateTitle={handleUpdateTitle}
          />
        ))}
      </ul>

      {visible.length === 0 && !loadError && (
        <div className="empty">
          <div className="emoji">🌿</div>
          <p>할일이 없습니다. 새로운 할일을 추가해보세요!</p>
        </div>
      )}
    </div>
  )
}

export default App
