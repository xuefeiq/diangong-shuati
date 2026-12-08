import { useEffect, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { IconBook, IconSmile, IconVideo } from './Icons.tsx'

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="底部导航">
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : undefined)}>
        <IconBook />
        <span>题库</span>
      </NavLink>
      <NavLink to="/videos" className={({ isActive }) => (isActive ? 'active' : undefined)}>
        <IconVideo />
        <span>视频</span>
      </NavLink>
      <NavLink to="/me" className={({ isActive }) => (isActive ? 'active' : undefined)}>
        <IconSmile />
        <span>我的</span>
      </NavLink>
    </nav>
  )
}

export function PageHeader({
  title,
  onBack,
  right,
}: {
  title: string
  onBack: () => void
  right?: ReactNode
}) {
  return (
    <header className="topbar">
      <button type="button" className="icon-btn" onClick={onBack} aria-label="返回">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.5 6 8.5 12l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h1>{title}</h1>
      <div className="topbar-right">{right}</div>
    </header>
  )
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="empty">
      <div className="empty-mark" aria-hidden="true">电</div>
      <h2>{title}</h2>
      <p>{body}</p>
      {action}
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmText,
  danger = false,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  body: string
  confirmText: string
  danger?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="mask" role="presentation" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="dialog-title">{title}</h2>
        <p>{body}</p>
        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={onClose}>取消</button>
          <button type="button" className={danger ? 'btn danger' : 'btn primary'} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export function MenuRow({
  title,
  detail,
  onClick,
}: {
  title: string
  detail?: string
  onClick: () => void
}) {
  return (
    <button type="button" className="menu-row" onClick={onClick}>
      <span>{title}</span>
      <strong>{detail}</strong>
      <i aria-hidden="true">›</i>
    </button>
  )
}
