import { NavLink } from 'react-router-dom'
import { Map, Clock, MessageCircle, Navigation, Bell } from 'lucide-react'
import clsx from 'clsx'

const NAV = [
  { to: '/',        icon: Map,           label: 'Live Map'  },
  { to: '/waits',   icon: Clock,         label: 'Waits'     },
  { to: '/chat',    icon: MessageCircle, label: 'AI Chat'   },
  { to: '/exit',    icon: Navigation,    label: 'Exit'      },
  { to: '/alerts',  icon: Bell,          label: 'Alerts'    },
]

export default function Navbar({ alertCount = 0, eventName = '' }) {
  return (
    <>
      {/* Top header */}
      <header role="banner" className="fixed top-0 left-0 right-0 z-50 bg-void/95 backdrop-blur border-b border-border">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-accent flex items-center justify-center">
              <span className="font-display font-black text-void text-sm">Q</span>
            </div>
            <span className="font-display font-bold text-bright text-lg tracking-tight">QueueZero</span>
            <span className="hidden sm:block text-muted text-xs font-mono border border-border px-2 py-0.5 rounded">
              {eventName || "LIVE EVENT"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="live-dot w-2 h-2 rounded-full bg-accent inline-block" />
            <span className="text-accent text-xs font-mono font-medium">LIVE</span>
          </div>
        </div>
      </header>

      {/* Bottom nav (mobile-first) */}
      <nav role="navigation" aria-label="Main navigation" className="fixed bottom-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur border-t border-border">
        <div className="max-w-5xl mx-auto flex">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors relative',
                  isActive ? 'text-accent' : 'text-muted hover:text-text'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                    {label === 'Alerts' && alertCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                        {alertCount}
                      </span>
                    )}
                  </div>
                  <span>{label}</span>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-accent rounded-b" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
