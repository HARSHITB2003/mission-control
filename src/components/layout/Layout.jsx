import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar'
import Header from './Header'
import AIChatWidget from '../ai/AIChatWidget'

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/emails': 'Emails',
  '/projects': 'Projects',
  '/messages': 'Messages',
  '/alerts': 'Alerts',
}

export default function Layout() {
  const location = useLocation()
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Mission Control'

  return (
    <div className="flex min-h-screen bg-[#0B1120]">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header pageTitle={pageTitle} />
        <main className="flex-1 overflow-auto p-4 md:p-6 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <AIChatWidget />
    </div>
  )
}
