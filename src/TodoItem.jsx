import { useState } from 'react'

const PRIORITY_LABEL = { high: '높음', mid: '보통', low: '낮음' }

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function formatDue(dateStr) {
  const today = todayStr()
  const dateOnly = dateStr.slice(0, 10)
  if (dateOnly === today) return { text: '오늘', cls: 'today' }
  const due = new Date(dateOnly + 'T00:00:00')
  const now = new Date(today + 'T00:00:00')
  const diff = Math.round((due - now) / 86400000)
  if (diff < 0) return { text: `${Math.abs(diff)}일 지남`, cls: 'overdue' }
  if (diff === 1) return { text: '내일', cls: '' }
  return { text: `${due.getMonth() + 1}/${due.getDate()} (D-${diff})`, cls: '' }
}

export default function TodoItem({ todo, onToggle, onDelete, onUpdateTitle }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)

  const startEdit = () => {
    setDraft(todo.title)
    setEditing(true)
  }

  const commit = () => {
    setEditing(false)
    const trimmed = draft.trim()
    if (trimmed && trimmed !== todo.title) onUpdateTitle(todo._id, trimmed)
  }

  const due = todo.dueDate ? formatDue(todo.dueDate) : null

  return (
    <li className={`todo-item${todo.completed ? ' done' : ''}`}>
      <button
        className="checkbox"
        title={todo.completed ? '미완료로 변경' : '완료 처리'}
        onClick={() => onToggle(todo)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </button>

      <div className="todo-body">
        {editing ? (
          <input
            className="todo-edit-input"
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
              if (e.key === 'Escape') setEditing(false)
            }}
          />
        ) : (
          <div className="todo-text">{todo.title}</div>
        )}
        <div className="todo-meta">
          <span className={`badge p-${todo.priority}`}>{PRIORITY_LABEL[todo.priority]}</span>
          {due && (
            <span className={`due${due.cls && !todo.completed ? ' ' + due.cls : ''}`}>
              📅 {due.text}
            </span>
          )}
        </div>
      </div>

      <div className="item-actions">
        <button className="icon-btn" title="수정" onClick={startEdit}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
        </button>
        <button className="icon-btn delete" title="삭제" onClick={() => onDelete(todo._id)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>
    </li>
  )
}
