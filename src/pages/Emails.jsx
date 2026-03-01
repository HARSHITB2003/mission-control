import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail } from 'lucide-react'
import emailsData from '../data/emails.json'

const emailsList = Array.isArray(emailsData) ? emailsData : []
const sortedEmails = [...emailsList].sort(
  (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
)

function formatTimeAgo(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

function senderLabel(from) {
  const local = (from || '').split('@')[0] || ''
  return local
    .split(/[._-]/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(' ')
    .trim() || from
}

const AI_ANALYSES = {
  e1: {
    category: 'Urgent Action',
    sentiment: 'negative',
    sentimentLabel: '⚠️ Urgent / Negative',
    suggestedAction: 'Reply with updated timeline and confirm impact on Clinical Trial migration.',
    keyEntities: ['MedEquip', 'Order #88472', 'Phase III Data Migration', '14 days', 'EOD Wednesday'],
  },
  e2: {
    category: 'Urgent Action',
    sentiment: 'attention',
    sentimentLabel: '⚡ Needs attention',
    suggestedAction: 'Schedule remediation review by March 5; assign owner for change control docs.',
    keyEntities: ['GxP Compliance Audit System', 'Patient Portal', 'March 5', '3 non-conformances'],
  },
  e3: {
    category: 'Urgent Action',
    sentiment: 'negative',
    sentimentLabel: '⚠️ Urgent / Negative',
    suggestedAction: 'Prepare revised forecast and mitigation plan for Friday steering committee.',
    keyEntities: ['Patient Portal Redesign', 'Q1 budget', '$127K over', '18% overrun'],
  },
  e4: {
    category: 'Scheduling',
    sentiment: 'info',
    sentimentLabel: 'ℹ️ Informational',
    suggestedAction: 'No action needed — add to calendar if not already.',
    keyEntities: ['Sarah Chen', 'Patient Portal Steering', 'Thursday 10am'],
  },
  e5: {
    category: 'Scheduling',
    sentiment: 'info',
    sentimentLabel: 'ℹ️ Informational',
    suggestedAction: 'No action needed — attend if product or compliance stakeholder.',
    keyEntities: ['James Wong', 'Regulatory Submission Automation', 'Feb 28, 2pm', 'eCTD demo'],
  },
  e6: {
    category: 'Urgent Action',
    sentiment: 'negative',
    sentimentLabel: '🚨 Critical / Negative',
    suggestedAction: 'Join governance call at 4pm; prepare status update and ETA for resolution.',
    keyEntities: ['Partner Health', 'Patient Portal API', '502/503 errors', '4pm call'],
  },
  e7: {
    category: 'Positive Update',
    sentiment: 'positive',
    sentimentLabel: '✅ Positive',
    suggestedAction: 'No action needed — share with team and archive.',
    keyEntities: ['Phase III Data Migration', 'signed off', '100% data integrity', 'retrospective'],
  },
  e8: {
    category: 'FYI',
    sentiment: 'attention',
    sentimentLabel: '⚡ Needs attention',
    suggestedAction: 'Reply with 2–3 time slots for HR call next week.',
    keyEntities: ['HR', 'Digital team', 'pulse survey', 'work-life balance'],
  },
  e9: {
    category: 'Urgent Action',
    sentiment: 'attention',
    sentimentLabel: '⚡ Needs attention',
    suggestedAction: 'Confirm automation on track in next status report; sign-off by March 10.',
    keyEntities: ['EMA', 'March 15', 'March 10', 'Regulatory Submission Automation'],
  },
  e10: {
    category: 'Scheduling',
    sentiment: 'info',
    sentimentLabel: 'ℹ️ Informational',
    suggestedAction: 'No action needed — attend all-hands Monday 11am.',
    keyEntities: ['Sarah Chen', 'March 3, 11am', 'Q1 priorities', 'Patient Portal timeline'],
  },
  e11: {
    category: 'FYI',
    sentiment: 'info',
    sentimentLabel: 'ℹ️ Informational',
    suggestedAction: 'Upload pre-questionnaire and architecture diagrams by March 4.',
    keyEntities: ['Pharmacovigilance Dashboard', 'Security review', 'March 6', 'March 4'],
  },
  e12: {
    category: 'FYI',
    sentiment: 'positive',
    sentimentLabel: '✅ Positive',
    suggestedAction: 'Confirm partial delivery acceptable with migration team.',
    keyEntities: ['MedEquip', 'March 3', 'March 10', '60% order', 'partial shipment'],
  },
  e13: {
    category: 'Urgent Action',
    sentiment: 'attention',
    sentimentLabel: '⚡ Needs attention',
    suggestedAction: 'Upload revised change control docs to compliance portal by March 5.',
    keyEntities: ['GxP audit', 'Patient Portal', 'March 5', 'last 3 releases'],
  },
  e14: {
    category: 'Scheduling',
    sentiment: 'info',
    sentimentLabel: 'ℹ️ Informational',
    suggestedAction: 'No action needed — keep pilot env stable on March 4.',
    keyEntities: ['James Wong', 'AI Chatbot Pilot', 'March 4, 3pm', 'Legal & Compliance'],
  },
  e15: {
    category: 'FYI',
    sentiment: 'attention',
    sentimentLabel: '⚡ Needs attention',
    suggestedAction: 'Share post-incident summary and root cause with Partner Health.',
    keyEntities: ['Partner Health', 'governance meeting', 'post-incident summary'],
  },
  e16: {
    category: 'Positive Update',
    sentiment: 'positive',
    sentimentLabel: '✅ Positive',
    suggestedAction: 'Confirm commitment to revised timeline in next status update.',
    keyEntities: ['Patient Portal', 'steering committee', 'go-live date', 'revised forecast'],
  },
  e17: {
    category: 'Positive Update',
    sentiment: 'positive',
    sentimentLabel: '✅ Positive',
    suggestedAction: 'Address minor finding before March 10; celebrate validation sign-off.',
    keyEntities: ['Regulatory Submission Automation', 'March 10', 'eCTD assembly', 'validation team'],
  },
  e18: {
    category: 'Scheduling',
    sentiment: 'info',
    sentimentLabel: 'ℹ️ Informational',
    suggestedAction: 'No action needed — attend sentiment follow-up call March 2 at 2pm.',
    keyEntities: ['HR', 'March 2, 2pm', 'team sentiment', 'workload'],
  },
}

function sentimentDot(sentiment) {
  if (sentiment === 'negative') return 'bg-red-500'
  if (sentiment === 'attention') return 'bg-amber-500'
  return 'bg-emerald-500'
}

export default function Emails() {
  const [selectedId, setSelectedId] = useState(null)
  const selectedEmail = selectedId ? emailsList.find((e) => e.id === selectedId) : null
  const selectedAnalysis = selectedId ? AI_ANALYSES[selectedId] : null

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-0 gap-4">
      {/* Left: Email list (40%) */}
      <div className="w-[40%] min-w-0 flex flex-col rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-700/50">
          <h2 className="font-heading text-sm font-semibold text-white">Inbox</h2>
          <p className="text-xs text-gray-500 mt-0.5">{sortedEmails.length} emails</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {sortedEmails.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Mail className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="font-medium text-gray-400">No emails</p>
              <p className="text-sm mt-1">Emails will appear here when available.</p>
            </div>
          ) : sortedEmails.map((email) => {
            const analysis = AI_ANALYSES[email.id]
            const sentiment = analysis?.sentiment ?? 'info'
            return (
              <button
                key={email.id}
                type="button"
                onClick={() => setSelectedId(email.id)}
                className={`w-full text-left px-4 py-3 border-b border-gray-700/30 transition-all duration-200 hover:bg-white/10 hover:shadow-md focus:outline-none focus:ring-1 focus:ring-[#06D6A0]/50 ${
                  selectedId === email.id ? 'bg-white/10 border-l-2 border-l-[#06D6A0]' : ''
                }`}
              >
                <div className="flex gap-3">
                  <span
                    className={`shrink-0 mt-1.5 w-2 h-2 rounded-full ${sentimentDot(sentiment)}`}
                    title={analysis?.sentimentLabel}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-gray-500 truncate">
                        {senderLabel(email.from)}
                      </span>
                      <span className="text-xs text-gray-500 shrink-0 font-mono">
                        {formatTimeAgo(email.timestamp)}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 truncate text-sm ${
                        email.isRead ? 'text-gray-300' : 'font-semibold text-white'
                      }`}
                    >
                      {email.subject}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {email.body.replace(/\s+/g, ' ').slice(0, 60)}…
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Right: Detail (60%) */}
      <div className="flex-1 min-w-0 rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          {selectedEmail ? (
            <motion.div
              key={selectedEmail.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col flex-1 min-h-0 overflow-y-auto p-6"
            >
              <div className="border-b border-gray-700/50 pb-4">
                <h1 className="font-heading text-xl font-semibold text-white">
                  {selectedEmail.subject}
                </h1>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-400">
                  <span><strong className="text-gray-500">From:</strong> {selectedEmail.from}</span>
                  <span><strong className="text-gray-500">To:</strong> {selectedEmail.to}</span>
                  <span className="font-mono">{formatTimeAgo(selectedEmail.timestamp)}</span>
                  {selectedEmail.hasAttachment && (
                    <span className="text-amber-400">Has attachment</span>
                  )}
                </div>
              </div>

              <div className="py-4 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                {selectedEmail.body}
              </div>

              {selectedAnalysis && (
                <div className="mt-4 p-4 rounded-xl border-2 border-[#06D6A0]/50 bg-[#06D6A0]/5">
                  <h3 className="font-heading text-sm font-semibold text-[#06D6A0] mb-3">
                    AI Analysis
                  </h3>
                  <dl className="space-y-2 text-sm">
                    <div>
                      <dt className="text-gray-500 font-medium">Category</dt>
                      <dd className="text-white mt-0.5">{selectedAnalysis.category}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500 font-medium">Sentiment</dt>
                      <dd className="text-white mt-0.5">{selectedAnalysis.sentimentLabel}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500 font-medium">Suggested Action</dt>
                      <dd className="text-white mt-0.5">{selectedAnalysis.suggestedAction}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500 font-medium">Key Entities</dt>
                      <dd className="text-gray-300 mt-0.5 flex flex-wrap gap-1.5">
                        {selectedAnalysis.keyEntities.map((entity) => (
                          <span
                            key={entity}
                            className="inline-flex px-2 py-0.5 rounded bg-gray-700/80 text-xs font-mono"
                          >
                            {entity}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8"
            >
              <Mail className="h-16 w-16 mb-4 opacity-50" />
              <p className="font-heading text-lg font-medium text-gray-400">
                Select an email to view
              </p>
              <p className="text-sm mt-1">Choose one from the list on the left</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
