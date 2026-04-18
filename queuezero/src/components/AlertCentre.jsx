import { useState } from 'react'
import { INITIAL_ALERTS } from '../data/mockData'
import { Bell, CheckCheck, Info, AlertTriangle, XCircle, Gift, X } from 'lucide-react'
import clsx from 'clsx'

const TYPE_CONFIG = {
  info:    { Icon: Info,          color: 'text-blue-400',  bg: 'bg-blue-400/10  border-blue-400/30',  dot: '#60a5fa' },
  warn:    { Icon: AlertTriangle, color: 'text-warn',      bg: 'bg-warn/10     border-warn/30',       dot: '#f59e0b' },
  danger:  { Icon: XCircle,       color: 'text-danger',    bg: 'bg-danger/10   border-danger/30',     dot: '#ef4444' },
  success: { Icon: Gift,          color: 'text-accent',    bg: 'bg-accent/10   border-accent/30',     dot: '#00e5a0' },
}

export default function AlertCentre({ initialAlerts, onReadCountChange }) {
  const [alerts, setAlerts] = useState(initialAlerts || INITIAL_ALERTS)
  const [filter, setFilter] = useState('all')

  const unreadCount = alerts.filter((a) => !a.read).length

  function markRead(id) {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, read: true } : a))
  }

  function markAll() {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
  }

  function dismiss(id) {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  const filtered = filter === 'all' ? alerts : filter === 'unread' ? alerts.filter((a) => !a.read) : alerts.filter((a) => a.type === filter)

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-accent" />
          <span className="text-bright font-display font-semibold">Alert Centre</span>
          {unreadCount > 0 && (
            <span className="text-[10px] font-mono bg-danger text-white px-2 py-0.5 rounded-full font-bold">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAll} className="flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors">
            <CheckCheck size={14} />
            Mark all read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'unread', 'info', 'warn', 'danger', 'success'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all capitalize',
              filter === f
                ? 'bg-accent text-void border-accent'
                : 'text-muted border-border hover:border-accent/40 hover:text-text'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alert cards */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Bell size={32} className="text-muted opacity-40" />
          <p className="text-muted text-sm">No alerts to show</p>
        </div>
      ) : (
        <div role="list" aria-label="Alerts" className="flex flex-col gap-2">
          {filtered.map((alert) => {
            const { Icon, color, bg, dot } = TYPE_CONFIG[alert.type] || TYPE_CONFIG.info
            return (
              <div
                key={alert.id}
                className={clsx(
                  'border rounded-2xl p-4 transition-all alert-enter relative',
                  bg,
                  !alert.read && 'shadow-sm'
                )}
                onClick={() => markRead(alert.id)}
              >
                <div className="flex gap-3">
                  {/* Icon + dot */}
                  <div className="relative flex-shrink-0">
                    <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center', bg)}>
                      <Icon size={17} className={color} />
                    </div>
                    {!alert.read && (
                      <span
                        className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-void"
                        style={{ background: dot }}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-0.5">
                      <span className={clsx('text-sm font-semibold', alert.read ? 'text-text' : 'text-bright')}>
                        {alert.title}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); dismiss(alert.id) }}
                        className="text-muted hover:text-text flex-shrink-0 mt-0.5"
                      >
                        <X size={13} />
                      </button>
                    </div>
                    <p className="text-muted text-xs leading-relaxed mb-2">{alert.body}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-muted text-[10px] font-mono">{alert.time}</span>
                      {!alert.read && (
                        <span className="text-[10px] text-muted">· tap to mark read</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Simulated push notification toggle */}
      <div className="bg-panel border border-border rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-text text-sm font-medium">Push Notifications</p>
          <p className="text-muted text-xs">Get alerts before queues build up</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" className="sr-only peer" defaultChecked />
          <div className="w-11 h-6 bg-border rounded-full peer peer-checked:bg-accent transition-colors" />
          <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition-all peer-checked:translate-x-5" />
        </label>
      </div>

      <p className="text-muted text-xs text-center">
        Alerts delivered via Firebase Cloud Messaging
      </p>
    </div>
  )
}
