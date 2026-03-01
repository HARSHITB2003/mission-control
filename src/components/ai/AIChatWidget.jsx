import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Send } from 'lucide-react'

const WELCOME_MESSAGE = `Hi! I'm your Mission Control AI assistant. I have context on all your emails, projects, messages, and KPI signals. Ask me anything — e.g., "What should I focus on today?" or "Summarise the compliance situation."`

function getAIResponse(query) {
  const q = (query || '').toLowerCase()
  if (/\bfocus\b|\btoday\b/.test(q)) {
    return `Here’s what to focus on today:\n\n1. **Critical:** Join the Partner Health governance call at 4pm and approve GxP compliance sign-off before Friday.\n2. **High:** Reply to Sarah Chen on the Clinical Trial vendor delay; review Patient Portal budget (burn rate 87%); confirm EMA pipeline on track for March 15.\n3. **Medium:** Schedule 1:1 with James on team morale; upload Patient Portal change control docs by March 5.\n4. **Low:** Acknowledge the Phase III migration milestone with the team.`
  }
  if (/\brisk\b|\bproject\b/.test(q)) {
    return `**Project risk summary:**\n\n• **Patient Portal Redesign** (Delayed): Budget overrun and API stability issues; steering approved revised runway with fixed go-live. Reliability work prioritised this sprint.\n• **Pharmacovigilance Dashboard** (At risk): Security review March 6 may surface findings; pre-questionnaire due March 4.\n• **GxP Compliance Audit System** (On track): Remediation docs for Patient Portal change control due March 5.\n• **Regulatory Submission Automation** (On track): One minor validation finding to close before March 10; March 15 deadline on track.\n• **Clinical Trial Phase III** (Completed): No open risks.`
  }
  if (/\bemail\b|\bsarah\b|\bjames\b|\bmaria\b|\bdavid\b|\bpriya\b|\balex\b|\bhr\b|\bfinance\b|\bcompliance\b/.test(q)) {
    return `**Email snapshot:**\n\n• **Urgent:** Partner Health escalation (Patient Portal API downtime); Sarah flagged vendor delay on Phase III equipment; finance alert on Patient Portal budget overrun (18%).\n• **Action needed:** GxP audit remediation docs by March 5; EMA submission reminder (March 15); HR follow-up on team sentiment (March 2 call).\n• **FYI:** Phase III migration complete; Regulatory validation sign-off; revised Patient Portal forecast approved.`
  }
  if (/\bteam\b|\bmorale\b|\bsentiment\b/.test(q)) {
    return `**Team health:**\n\n• Pulse survey shows Digital team below company average on sustainable pace and work–life balance.\n• HR has requested a follow-up call to discuss capacity and deadlines (March 2 at 2pm).\n• Suggested actions: protect focus time, acknowledge Phase III effort, and align on priorities in the next all-hands (Monday 11am).`
  }
  if (/\bcompliance\b|\baudit\b|\bgxp\b/.test(q)) {
    return `**Compliance status:**\n\n• **GxP audit:** 3 minor non-conformances in Patient Portal change control docs. Remediation review scheduled March 5; upload revised docs by then to unblock sign-off.\n• **Regulatory:** eCTD validation signed off; one minor finding to close before March 10. EMA submission pipeline on track for March 15.\n• **AI Chatbot pilot:** Legal and Compliance review complete; demo March 4.`
  }
  if (/\bbudget\b|\bspend\b|\bburn\b/.test(q)) {
    return `**Budget snapshot:**\n\n• **Patient Portal Redesign:** Q1 overrun ~18% ($127K); steering has approved revised runway with no further timeline slip.\n• **KPI:** Budget burn rate is above plan; primary driver is Patient Portal (vendor SOW and infra scaling).\n• **Next:** Confirm commitment to revised timeline in status updates; budget review next week — ensure forecasts are updated in the planning tool by EOD Wednesday.`
  }
  return `That's a great question. Based on your current data, here’s what I can tell you: your main pressure points are Patient Portal (budget and API stability), GxP remediation by March 5, and the Partner Health governance follow-up. Phase III migration is complete and Regulatory is on track for March 15. I can go deeper on any of these — just ask.`
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-2">
      <motion.span
        className="w-2 h-2 rounded-full bg-gray-500"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: 0 }}
          />
      <motion.span
        className="w-2 h-2 rounded-full bg-gray-500"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: 0.15 }}
          />
      <motion.span
        className="w-2 h-2 rounded-full bg-gray-500"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, delay: 0.3 }}
          />
    </div>
  )
}

function MessageBubble({ message, role }) {
  const isUser = role === 'user'
  const parts = (message || '').split(/(\*\*[^*]+\*\*)/g)
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
          isUser
            ? 'bg-[#06D6A0] text-[#0B1120] rounded-br-md'
            : 'bg-gray-700/80 text-gray-100 rounded-bl-md'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap leading-relaxed">
          {parts.map((part, i) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={i}>{part.slice(2, -2)}</strong>
            ) : (
              part
            )
          )}
        </p>
      </motion.div>
    </div>
  )
}

export default function AIChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { id: 'welcome', role: 'assistant', text: WELCOME_MESSAGE },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const listRef = useRef(null)

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, isTyping])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isTyping) return
    setInput('')
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setIsTyping(true)
    setTimeout(() => {
      const response = getAIResponse(trimmed)
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: response },
      ])
      setIsTyping(false)
    }, 1500)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* Floating button */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#06D6A0] text-[#0B1120] shadow-lg flex items-center justify-center hover:bg-[#06D6A0]/90 transition-colors focus:outline-none focus:ring-2 focus:ring-[#06D6A0] focus:ring-offset-2 focus:ring-offset-[#0B1120] ${!open ? 'animate-pulse' : ''}`}
        aria-label={open ? 'Close chat' : 'Open AI chat'}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
      >
        <Sparkles className="h-7 w-7" aria-hidden />
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-[400px] h-[500px] rounded-xl border border-gray-700 bg-[#0B1120] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-4 py-3 border-b border-gray-700 flex items-center gap-2 bg-[#111827]/80">
              <Sparkles className="h-5 w-5 text-[#06D6A0]" aria-hidden />
              <span className="font-heading font-semibold text-white">Mission Control AI</span>
            </div>

            <div
              ref={listRef}
              className="flex-1 overflow-y-auto p-4 space-y-3"
            >
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m.text} role={m.role} />
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-gray-700/80 px-4 py-2.5">
                    <TypingIndicator />
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 p-3 border-t border-gray-700 bg-[#111827]/50">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything..."
                  className="flex-1 rounded-lg bg-gray-800 border border-gray-600 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#06D6A0]/50 focus:border-[#06D6A0]"
                  disabled={isTyping}
                />
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className="shrink-0 w-10 h-10 rounded-lg bg-[#06D6A0] text-[#0B1120] flex items-center justify-center hover:bg-[#06D6A0]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity focus:outline-none focus:ring-2 focus:ring-[#06D6A0] focus:ring-offset-2 focus:ring-offset-gray-900"
                  aria-label="Send"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
