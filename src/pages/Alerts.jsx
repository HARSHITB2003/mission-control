import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, MessageSquare, BarChart3, FolderKanban, Copy, X, Bell } from 'lucide-react'

const SOURCE_CONFIG = {
  Email: { icon: Mail, label: 'Email' },
  '#urgent': { icon: MessageSquare, label: '#urgent' },
  'KPI Signal': { icon: BarChart3, label: 'KPI Signal' },
  'Project Update': { icon: FolderKanban, label: 'Project Update' },
}

const PRIORITY_CONFIG = {
  Critical: 'bg-red-500/20 text-red-400 border border-red-500/40',
  High: 'bg-amber-500/20 text-amber-400 border border-amber-500/40',
  Medium: 'bg-blue-500/20 text-blue-400 border border-blue-500/40',
  Low: 'bg-gray-500/20 text-gray-400 border border-gray-500/40',
}

const ACTION_ITEMS = [
  {
    id: 'a1',
    description: 'Reply to Sarah Chen about Clinical Trial vendor delay',
    source: 'Email',
    priority: 'High',
    timeframe: 'Due: EOD Wednesday',
  },
  {
    id: 'a2',
    description: 'Approve GxP compliance audit sign-off before Friday',
    source: '#urgent',
    priority: 'Critical',
    timeframe: 'Due: Friday March 5',
  },
  {
    id: 'a3',
    description: 'Review Patient Portal budget — burn rate at 87%',
    source: 'KPI Signal',
    priority: 'High',
    timeframe: 'Suggested: this week',
  },
  {
    id: 'a4',
    description: 'Schedule 1:1 with James to discuss team morale concerns',
    source: 'Email',
    priority: 'Medium',
    timeframe: 'Suggested: next week',
  },
  {
    id: 'a5',
    description: 'Acknowledge Phase III data migration milestone with the team',
    source: 'Project Update',
    priority: 'Low',
    timeframe: 'Suggested: before next all-hands',
  },
  {
    id: 'a6',
    description: 'Confirm EMA submission pipeline on track for March 15',
    source: 'Email',
    priority: 'High',
    timeframe: 'Due: March 10 sign-off',
  },
  {
    id: 'a7',
    description: 'Join Partner Health governance call re API incident',
    source: '#urgent',
    priority: 'Critical',
    timeframe: 'Due: 4pm today',
  },
  {
    id: 'a8',
    description: 'Upload Patient Portal change control docs to compliance portal',
    source: 'Email',
    priority: 'High',
    timeframe: 'Due: March 5',
  },
  {
    id: 'a9',
    description: 'Share post-incident summary with Partner Health',
    source: 'Email',
    priority: 'Medium',
    timeframe: 'Suggested: before governance meeting',
  },
  {
    id: 'a10',
    description: 'Reply to HR with 2–3 slots for team sentiment follow-up',
    source: 'Email',
    priority: 'Medium',
    timeframe: 'Due: March 2 call at 2pm',
  },
]

const WEEKLY_DIGEST = `Subject: Digital Team Weekly Digest – Week of 24 Feb 2025

Hi team,

Here’s a short summary of where we stand and what’s ahead.

—— PROJECTS ——

• Clinical Trial Phase III Data Migration — COMPLETE. Thanks to everyone who made this happen. We’ll run a retro Thursday 3pm and capture lessons learned.

• Patient Portal Redesign — Revised budget approved by steering; go-live date is fixed. We’re prioritising API stability and capacity this sprint. Please ensure change control docs are uploaded by March 5 for GxP remediation.

• Regulatory Submission Automation — Validation sign-off received; one minor finding to close before March 10. On track for March 15 EMA submission.

• Internal AI Chatbot Pilot — Legal & Compliance review done; stakeholder demo March 4 at 3pm. Please keep the pilot env stable that day.

• Pharmacovigilance Dashboard — Security review scheduled March 6. Pre-questionnaire and architecture diagrams due March 4.

• GxP Compliance Audit System — Remediation review for Patient Portal change control scheduled March 5. Template in the compliance share.

—— RISKS & ACTIONS ——

• Compliance: GxP audit remediation (Patient Portal change control) due March 5. This unblocks sign-off — please prioritise.

• Budget: Patient Portal burn rate is above plan; we have steering approval for revised runway with no further timeline slip.

• Partner Health: We’re aligned on the API incident and post-mortem. Governance follow-up as scheduled.

—— WINS ——

• Phase III Data Migration signed off with 100% data integrity.
• Regulatory eCTD validation signed off; pipeline on track.
• AI Chatbot pilot cleared by Legal & Compliance for demo.

—— ADMIN ——

• All-hands Monday 11am — Q1 priorities, Phase III success, Patient Portal timeline.
• Pulse survey closes EOD Friday — please complete if you haven’t.
• Q1 budget review next week — ensure project forecasts are updated in the planning tool by EOD Wednesday.

Thanks,
[Your name]`

export default function Alerts() {
  const [doneIds, setDoneIds] = useState(new Set())
  const [digestOpen, setDigestOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const toggleDone = (id) => {
    setDoneIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const criticalCount = ACTION_ITEMS.filter((a) => a.priority === 'Critical').length
  const completedCount = doneIds.size

  const handleCopyDigest = () => {
    navigator.clipboard.writeText(WEEKLY_DIGEST).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-gray-400 text-sm">
          <span className="font-mono font-medium text-white">{ACTION_ITEMS.length}</span> action items
          {' · '}
          <span className="font-mono font-medium text-red-400">{criticalCount}</span> critical
          {' · '}
          <span className="font-mono font-medium text-[#06D6A0]">{completedCount}</span> completed
          today
        </p>
        <button
          type="button"
          onClick={() => setDigestOpen(true)}
          className="px-4 py-2 rounded-lg bg-[#06D6A0]/20 text-[#06D6A0] border border-[#06D6A0]/40 font-medium text-sm hover:bg-[#06D6A0]/30 transition-colors"
        >
          Generate Weekly Digest
        </button>
      </div>

      {/* Action list */}
      <div className="rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md overflow-hidden">
        <ul className="divide-y divide-gray-700/50">
          {ACTION_ITEMS.length === 0 ? (
            <li className="px-4 py-12 text-center">
              <Bell className="h-12 w-12 text-gray-500 mx-auto mb-2 opacity-50" />
              <p className="text-gray-400">No action items</p>
              <p className="text-sm text-gray-500 mt-1">Action items will appear here when identified.</p>
            </li>
          ) : (
          <AnimatePresence mode="popLayout">
            {ACTION_ITEMS.map((item) => {
              const isDone = doneIds.has(item.id)
              const sourceConf = SOURCE_CONFIG[item.source]
              const SourceIcon = sourceConf?.icon ?? Mail
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-4 px-4 py-4 hover:bg-white/5 transition-all duration-200 hover:shadow-inner"
                >
                  <button
                    type="button"
                    onClick={() => toggleDone(item.id)}
                    className="shrink-0 mt-0.5 w-5 h-5 rounded border-2 border-gray-500 flex items-center justify-center hover:border-[#06D6A0] hover:bg-[#06D6A0]/10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#06D6A0]/50"
                    aria-label={isDone ? 'Mark not done' : 'Mark done'}
                  >
                    {isDone && (
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#06D6A0]" aria-hidden />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <motion.p
                      initial={false}
                      animate={{ opacity: isDone ? 0.6 : 1 }}
                      transition={{ duration: 0.25 }}
                      className={`leading-snug ${isDone ? 'line-through text-gray-500' : 'text-gray-200'}`}
                    >
                      {item.description}
                    </motion.p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                        <SourceIcon className="h-3.5 w-3.5" aria-hidden />
                        {sourceConf?.label ?? item.source}
                      </span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${PRIORITY_CONFIG[item.priority] ?? PRIORITY_CONFIG.Low}`}
                      >
                        {item.priority}
                      </span>
                      <span className="text-xs text-gray-500 font-mono">{item.timeframe}</span>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
          )}
        </ul>
      </div>

      {/* Weekly Digest modal */}
      <AnimatePresence>
        {digestOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setDigestOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="rounded-xl border border-gray-700 bg-[#0B1120] shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
                <h2 className="font-heading text-lg font-semibold text-white">
                  Weekly Digest — Copy to send
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyDigest}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#06D6A0]/20 text-[#06D6A0] text-sm font-medium hover:bg-[#06D6A0]/30 transition-colors"
                  >
                    <Copy className="h-4 w-4" aria-hidden />
                    {copied ? 'Copied!' : 'Copy to clipboard'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDigestOpen(false)}
                    className="p-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <pre className="flex-1 overflow-y-auto px-6 py-4 text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                {WEEKLY_DIGEST}
              </pre>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
