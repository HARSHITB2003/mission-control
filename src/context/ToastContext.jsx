import { createContext, useContext, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

const ToastContext = createContext(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, severity = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`
    setToasts((prev) => [...prev, { id, message, severity }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 5000)
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toastContainer = (
    <div
      className="fixed right-6 bottom-[5.5rem] z-40 flex flex-col gap-2 w-[320px] max-w-[calc(100vw-3rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="pointer-events-auto rounded-lg border border-gray-600 bg-[#111827] shadow-xl px-4 py-3 text-sm text-gray-100"
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {createPortal(toastContainer, document.body)}
    </ToastContext.Provider>
  )
}
