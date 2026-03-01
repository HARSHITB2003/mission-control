import { useState, useEffect, useRef } from 'react'
import { motion, animate } from 'framer-motion'
import {
  Mail,
  MessageSquare,
  FolderKanban,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Minus,
  BarChart3,
  Inbox,
} from 'lucide-react'
import signals from '../data/signals.json'
import projects from '../data/projects.json'
import emails from '../data/emails.json'
import messages from '../data/messages.json'
import { useToast } from '../context/ToastContext'

const BRIEFING_TEXT = `Good morning. Here are 3 things that need your attention today:

🔴 The Clinical Trial Data Migration is 5 days behind schedule — Sarah flagged a vendor delay in her email this morning.
🟡 Budget burn rate has hit 87%, up from 72% last week. The Patient Portal Redesign is the primary driver.
🔴 A compliance blocker was raised in #urgent — the GxP audit system needs sign-off before Friday.`

const signalsList = Array.isArray(signals) ? signals : []
const projectsList = Array.isArray(projects) ? projects : []
const emailsList = Array.isArray(emails) ? emails : []
const messagesList = Array.isArray(messages) ? messages : []

function formatTimeAgo(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return `${diffDays}d ago`
}

function getPriorityItems() {
  const emailItems = emailsList
    .filter((e) => /URGENT|ESCALATION|overrun|blocker|Reminder/i.test(e.subject))
    .map((e) => ({
      id: e.id,
      source: 'email',
      icon: Mail,
      title: e.subject,
      summary: e.body.slice(0, 100) + (e.body.length > 100 ? '…' : ''),
      severity: /URGENT|ESCALATION/i.test(e.subject) ? 'critical' : 'high',
      timestamp: e.timestamp,
    }))
  const messageItems = messagesList
    .filter((m) => m.isUrgent)
    .map((m) => ({
      id: m.id,
      source: 'message',
      icon: MessageSquare,
      title: `${m.channel} – ${m.author}`,
      summary: m.content.slice(0, 100) + (m.content.length > 100 ? '…' : ''),
      severity: 'critical',
      timestamp: m.timestamp,
    }))
  const combined = [...emailItems, ...messageItems].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  )
  return combined.slice(0, 5)
}

const priorityItems = getPriorityItems()

function AnimatedNumber({ value, unit }) {
  const num = Number(value)
  const isInvalid = Number.isNaN(num)
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    if (isInvalid) return
    const controls = animate(0, num, {
      duration: 0.8,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(v),
    })
    return () => controls.stop()
  }, [num, isInvalid])
  if (isInvalid) return <span className="font-mono text-2xl text-gray-500">—</span>
  const isDecimal = unit === '/10' || (unit === '%' && num % 1 !== 0)
  const show = isDecimal ? display.toFixed(1) : Math.round(display)
  const unitSuffix =
    unit === 'tickets' ? ' tickets' :
    unit === 'points' ? ' pts' :
    unit === 'submissions' ? ' pending' :
    unit === 'per week' ? '/wk' :
    unit === '%' || unit === '/10' ? unit : ''
  return (
    <span className="font-mono text-2xl font-semibold text-white tabular-nums">
      {show}{unitSuffix}
    </span>
  )
}

const HIGHER_IS_BAD_METRICS = ['Budget Burn Rate', 'Open Support Tickets']

function MetricCard({ signal }) {
  const change =
    signal.previousValue !== 0
      ? (((signal.value - signal.previousValue) / signal.previousValue) * 100).toFixed(1)
      : '0'
  const trendUp = signal.trend === 'up'
  const trendDown = signal.trend === 'down'
  const isCritical = signal.severity === 'critical'
  const isWarning = signal.severity === 'warning'
  const higherIsBad = HIGHER_IS_BAD_METRICS.some((m) => signal.metric.includes(m))
  const trendIsBad = higherIsBad ? trendUp : trendDown
  const positiveChange =
    signal.metric === 'Regulatory Submissions Pending'
      ? Number(change) < 0
      : higherIsBad ? Number(change) < 0 : Number(change) > 0
  const borderGlow = isCritical
    ? 'shadow-[0_0_20px_rgba(239,68,68,0.25)]'
    : isWarning ? 'shadow-[0_0_20px_rgba(245,158,11,0.2)]' : ''

  return (
    <motion.div
      className={`rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md p-4 transition-shadow duration-200 hover:shadow-lg hover:scale-[1.02] ${borderGlow}`}
    >
      <p className="text-sm text-gray-400 mb-1">{signal.metric}</p>
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <AnimatedNumber value={signal.value} unit={signal.unit} />
        <span
          className={`flex items-center gap-0.5 text-sm ${
            signal.trend === 'flat' ? 'text-gray-500' : trendIsBad ? 'text-red-400' : 'text-emerald-400'
          }`}
        >
          {trendUp && <ArrowUp className="h-4 w-4" />}
          {trendDown && <ArrowDown className="h-4 w-4" />}
          {signal.trend === 'flat' && <Minus className="h-4 w-4" />}
        </span>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        vs last week:{' '}
        <span
          className={
            positiveChange ? 'text-emerald-400' : Number(change) === 0 ? 'text-gray-500' : 'text-red-400'
          }
        >
          {Number(change) > 0 ? '+' : ''}{change}%
        </span>
      </p>
    </motion.div>
  )
}

const STATUS_ORDER = { delayed: 0, 'at-risk': 1, 'on-track': 2, completed: 3 }
const STATUS_COLORS = {
  delayed: 'bg-red-500',
  'at-risk': 'bg-amber-500',
  'on-track': 'bg-[#06D6A0]',
  completed: 'bg-emerald-500',
}

function getInitials(name) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}

const sortedProjects = [...projectsList].sort(
  (a, b) => (STATUS_ORDER[a.status] ?? 4) - (STATUS_ORDER[b.status] ?? 4)
)

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}
const itemVariants = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }

function PageSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-40 rounded-xl bg-gray-800/50" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-gray-800/50" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[60%_1fr] gap-6">
        <div className="space-y-2">
          <div className="h-6 w-32 bg-gray-800/50 rounded" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-gray-800/50" />
          ))}
        </div>
        <div className="space-y-2">
          <div className="h-6 w-40 bg-gray-800/50 rounded" />
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 rounded-xl bg-gray-800/50" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [briefingIndex, setBriefingIndex] = useState(0)
  const [briefingDone, setBriefingDone] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const toastFired = useRef(false)
  const { addToast } = useToast()

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 1000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!loaded || toastFired.current) return
    toastFired.current = true
    addToast('🔴 Critical: GxP Compliance sign-off deadline is Friday')
    addToast('🟡 Warning: Budget burn rate exceeded 85% threshold')
  }, [loaded, addToast])

  useEffect(() => {
    if (briefingDone) return
    if (briefingIndex >= BRIEFING_TEXT.length) {
      setBriefingDone(true)
      return
    }
    const t = setTimeout(() => setBriefingIndex((i) => i + 1), 28)
    return () => clearTimeout(t)
  }, [briefingIndex, briefingDone])

  const handleRegenerate = () => {
    setBriefingIndex(0)
    setBriefingDone(false)
  }

  if (!loaded) return <PageSkeleton />

  return (
    <div className="space-y-8">
      {/* Section 1: AI Morning Briefing */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative rounded-xl p-[1px] bg-gradient-to-r from-[#06D6A0] via-teal-400 to-blue-500"
      >
        <div className="rounded-[11px] bg-[#0B1120]/95 backdrop-blur-sm p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-h-[120px]">
              <p className="font-body text-gray-200 whitespace-pre-wrap leading-relaxed">
                {BRIEFING_TEXT.slice(0, briefingIndex)}
                {!briefingDone && (
                  <span className="inline-block w-2 h-4 ml-0.5 bg-[#06D6A0] animate-pulse align-middle" />
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRegenerate}
              className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-gray-300 hover:text-white border border-gray-600/50 transition-colors text-sm font-medium"
            >
              <Sparkles className="h-4 w-4 text-[#06D6A0]" />
              Regenerate Briefing
            </button>
          </div>
        </div>
      </motion.div>

      {/* Section 2: Metric Cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4"
      >
        {signalsList.length === 0 ? (
          <div className="col-span-full rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md p-8 text-center">
            <BarChart3 className="h-12 w-12 text-gray-500 mx-auto mb-2" />
            <p className="text-gray-400">No KPI signals yet</p>
            <p className="text-sm text-gray-500 mt-1">Metrics will appear here when available.</p>
          </div>
        ) : signalsList.map((signal) => (
          <motion.div key={signal.id} variants={itemVariants}>
            <MetricCard signal={signal} />
          </motion.div>
        ))}
      </motion.div>

      {/* Section 3: Priority Inbox + Quick Project Status */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-[60%_1fr] gap-6"
      >
        <motion.section variants={itemVariants} className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-white">Priority Inbox</h2>
          <div className="space-y-2">
            {priorityItems.length === 0 ? (
              <div className="rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md p-8 text-center">
                <Inbox className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400">No priority items</p>
                <p className="text-sm text-gray-500 mt-1">Urgent emails and messages will appear here.</p>
              </div>
            ) : priorityItems.map((item) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  className="rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md p-4 flex gap-4 transition-shadow duration-200 hover:shadow-lg hover:scale-[1.01]"
                >
                  <div className="shrink-0 w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-white truncate">{item.title}</p>
                    <p className="text-sm text-gray-500 truncate mt-0.5">{item.summary}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                          item.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                          item.severity === 'high' ? 'bg-amber-500/20 text-amber-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {item.severity}
                      </span>
                      <span className="text-xs text-gray-600 font-mono">
                        {formatTimeAgo(item.timestamp)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.section>

        <motion.section variants={itemVariants} className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-white">Quick Project Status</h2>
          <div className="space-y-2">
            {sortedProjects.length === 0 ? (
              <div className="rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md p-8 text-center">
                <FolderKanban className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400">No projects</p>
                <p className="text-sm text-gray-500 mt-1">Projects will appear here when added.</p>
              </div>
            ) : sortedProjects.map((project, i) => (
              <motion.div
                key={project.id}
                variants={itemVariants}
                className="rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md p-4 transition-shadow duration-200 hover:shadow-lg hover:scale-[1.01]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-medium text-white text-sm truncate flex-1">{project.name}</p>
                  <div
                    className="shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-mono font-medium text-gray-300"
                    title={project.owner}
                  >
                    {getInitials(project.owner)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-gray-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${project.percentComplete}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
                      className={`h-full rounded-full ${STATUS_COLORS[project.status] ?? 'bg-gray-500'}`}
                    />
                  </div>
                  <span className="font-mono text-xs text-gray-400 shrink-0 w-10 text-right">
                    {project.percentComplete}%
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </motion.div>
    </div>
  )
}
