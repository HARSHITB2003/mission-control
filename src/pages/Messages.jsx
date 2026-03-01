import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, MessageSquare } from 'lucide-react'
import messagesData from '../data/messages.json'

const messagesList = Array.isArray(messagesData) ? messagesData : []

const CHANNELS = ['#urgent', '#general', '#project-updates', '#random']

const AI_CHANNEL_SUMMARIES = {
  '#urgent':
    '3 active issues: deployment rollback completed (root cause in post-mortem), compliance sign-off pending for Patient Portal change control (March 5), and bridge with Partner Health on API incident.',
  '#general':
    'Upcoming all-hands Monday 11am, Q1 budget review next week, sprint review Friday. Compliance reminder: update change control for GxP work by March 5.',
  '#project-updates':
    'Phase III migration closed; Patient Portal budget approved with fixed go-live. Regulatory and AI Chatbot on track. PV security review March 6; GxP remediation due March 5.',
  '#random':
    'Light traffic: lunch plans, coffee machine update, and a recommendation on clinical trial diversity doc.',
}

const AI_FLAGGED_IDS = new Set([
  'm1', 'm2', 'm3', 'm8', 'm13', 'm15', 'm16', 'm17', 'm20', 'm22', 'm24',
])

const AVATAR_COLORS = [
  'bg-rose-500/90',
  'bg-violet-500/90',
  'bg-amber-500/90',
  'bg-emerald-500/90',
  'bg-cyan-500/90',
  'bg-orange-500/90',
  'bg-pink-500/90',
  'bg-teal-500/90',
]

function hashName(name) {
  let h = 0
  for (let i = 0; i < (name || '').length; i++) {
    h = (h << 5) - h + (name || '').charCodeAt(i)
    h |= 0
  }
  return Math.abs(h)
}

function avatarColor(author) {
  return AVATAR_COLORS[hashName(author) % AVATAR_COLORS.length]
}

function getInitials(author) {
  const parts = (author || '?').trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return (parts[0] || '?').slice(0, 2).toUpperCase()
}

function formatTime(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffMins < 1) return 'now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined })
}

export default function Messages() {
  const [channel, setChannel] = useState('#urgent')

  const channelMessages = useMemo(
    () =>
      [...messagesList]
        .filter((m) => m.channel === channel)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)),
    [channel]
  )

  const counts = useMemo(() => {
    const c = {}
    CHANNELS.forEach((ch) => {
      c[ch] = messagesList.filter((m) => m.channel === ch).length
    })
    return c
  }, [])

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-0 rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md overflow-hidden">
      {/* Left: Channel list (25%) */}
      <div className="w-[25%] min-w-0 flex flex-col border-r border-gray-700/50 bg-black/20">
        <div className="px-4 py-3 border-b border-gray-700/50">
          <h2 className="font-heading text-sm font-semibold text-white">Channels</h2>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {CHANNELS.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannel(ch)}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-white/10 focus:outline-none focus:ring-0 ${
                channel === ch ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <span className="flex items-center gap-2 shrink-0">
                {ch === '#urgent' && (
                  <span
                    className="w-2 h-2 rounded-full bg-red-500 shrink-0"
                    aria-hidden
                  />
                )}
                <span className="font-mono text-sm">{ch}</span>
              </span>
              {counts[ch] > 0 && (
                <span
                  className={`ml-auto text-xs font-mono px-1.5 py-0.5 rounded min-w-[1.25rem] text-center ${
                    ch === '#urgent' ? 'bg-red-500/20 text-red-400' : 'bg-gray-600/50 text-gray-400'
                  }`}
                >
                  {counts[ch]}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main: Message feed (75%) */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="shrink-0 px-4 py-2 border-b border-gray-700/50">
          <span className="font-mono text-lg font-medium text-white">{channel}</span>
        </div>

        {/* AI Channel Summary banner */}
        <div className="shrink-0 px-4 py-3 bg-[#06D6A0]/10 border-b border-[#06D6A0]/20">
          <p className="text-sm text-gray-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#06D6A0] shrink-0" aria-hidden />
            <span className="font-medium text-[#06D6A0]">AI Channel Summary:</span>{' '}
            {AI_CHANNEL_SUMMARIES[channel] ?? 'No summary available.'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {channelMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <MessageSquare className="h-12 w-12 mb-2 opacity-50" />
              <p className="font-medium text-gray-400">No messages in this channel</p>
              <p className="text-sm mt-1">Messages will appear here when posted.</p>
            </div>
          ) : channelMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.isUrgent ? 'pl-3 border-l-2 border-red-500' : ''}`}
            >
              <div
                className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold text-white ${avatarColor(msg.author)}`}
                title={msg.author}
              >
                {getInitials(msg.author)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-white text-sm">{msg.author}</span>
                  <span className="text-xs text-gray-500 font-mono">
                    {formatTime(msg.timestamp)}
                  </span>
                  {msg.isUrgent && (
                    <span className="text-xs font-medium text-red-400 bg-red-500/20 px-1.5 py-0.5 rounded">
                      ⚡ Urgent
                    </span>
                  )}
                  {AI_FLAGGED_IDS.has(msg.id) && (
                    <span
                      className="text-[#06D6A0] inline-flex items-center gap-0.5"
                      title="AI flagged as relevant for managers"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  )}
                </div>
                <p className="text-gray-300 text-sm mt-0.5 whitespace-pre-wrap break-words leading-relaxed">
                  {msg.content}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
