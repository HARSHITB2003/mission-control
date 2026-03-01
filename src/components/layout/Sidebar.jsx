import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Mail,
  FolderKanban,
  MessageSquare,
  Bell,
  Satellite,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/emails', icon: Mail, label: 'Emails' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [isSmallScreen, setIsSmallScreen] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const handle = () => setIsSmallScreen(mq.matches)
    handle()
    mq.addEventListener('change', handle)
    return () => mq.removeEventListener('change', handle)
  }, [])

  const isCollapsed = isSmallScreen ? true : collapsed

  return (
    <aside
      className={`flex flex-col bg-[#111827] text-gray-300 transition-all duration-300 ease-in-out shrink-0 ${
        isCollapsed ? 'w-[72px]' : 'w-56'
      }`}
    >
      <div className="flex h-14 items-center justify-between border-b border-gray-700/50 px-4 shrink-0">
        {!isCollapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <Satellite className="h-5 w-5 shrink-0 text-[#06D6A0]" aria-hidden />
            <span className="font-heading text-lg font-semibold text-white truncate">
              Mission Control
            </span>
          </div>
        )}
        {isCollapsed && (
          <div className="flex justify-center w-full">
            <Satellite className="h-5 w-5 shrink-0 text-[#06D6A0]" aria-hidden />
          </div>
        )}
        {!isSmallScreen && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="shrink-0 p-1.5 rounded-md hover:bg-gray-700/50 text-gray-400 hover:text-white transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition-colors border-l-[3px] ${
                isCollapsed ? 'justify-center px-0 pl-2' : 'px-3 pl-[9px]'
              } ${
                isActive
                  ? 'bg-[#06D6A0]/15 text-[#06D6A0] border-[#06D6A0]'
                  : 'border-transparent text-gray-400 hover:bg-gray-700/50 hover:text-white'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden />
            {!isCollapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
