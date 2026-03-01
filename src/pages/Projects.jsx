import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import projectsData from '../data/projects.json'

const projectsList = Array.isArray(projectsData) ? projectsData : []

const STATUS_ORDER = { delayed: 0, 'at-risk': 1, 'on-track': 2, completed: 3 }
const SORTED_PROJECTS = [...projectsList].sort(
  (a, b) => (STATUS_ORDER[a.status] ?? 4) - (STATUS_ORDER[b.status] ?? 4)
)

const STATUS_CONFIG = {
  delayed: {
    label: 'Delayed',
    pill: 'bg-red-500/20 text-red-400 border border-red-500/40',
    bar: 'bg-red-500',
  },
  'at-risk': {
    label: 'At Risk',
    pill: 'bg-amber-500/20 text-amber-400 border border-amber-500/40',
    bar: 'bg-amber-500',
  },
  'on-track': {
    label: 'On Track',
    pill: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40',
    bar: 'bg-emerald-500',
  },
  completed: {
    label: 'Completed',
    pill: 'bg-blue-500/20 text-blue-400 border border-blue-500/40',
    bar: 'bg-blue-500',
  },
}

const AI_RISK_SUMMARIES = {
  p1: {
    summary:
      'Project closed successfully with full data integrity. The earlier supplier delay for monitoring equipment was mitigated via partial shipment; no open risks remain. Recommend archiving and sharing lessons learned with the Phase III playbook.',
    suggestedAction: 'Archive project and document lessons learned for future migrations.',
  },
  p2: {
    summary:
      'Budget overrun (18% Q1) and API stability issues have driven partner escalations and downtime. Steering has approved revised runway with a fixed go-live date. Reliability work is prioritized this sprint, but any further slip will trigger governance escalation.',
    suggestedAction: 'Lock API stability milestones and run a weekly checkpoint with Partner Health until UAT.',
  },
  p3: {
    summary:
      'Validation sign-off is complete with one minor finding to close before March 10. EMA pipeline deadline (March 15) is achievable if the fix is merged this sprint. Low residual risk.',
    suggestedAction: 'Close the minor validation finding this sprint and confirm EMA pipeline dry run by March 10.',
  },
  p4: {
    summary:
      'Legal and Compliance review is complete; stakeholder demo is March 4. Main risk is scope creep or last-minute compliance concerns. Test environment stability on demo day is critical.',
    suggestedAction: 'Freeze pilot env changes 24 hours before the March 4 demo and have a rollback plan.',
  },
  p5: {
    summary:
      'Security review (March 6) may surface findings that could delay the April 30 release. Pre-questionnaire and architecture docs are in progress; late submission could push the review and cascade into UAT.',
    suggestedAction: 'Submit pre-questionnaire and architecture diagrams by March 4 and align with security on any early findings.',
  },
  p6: {
    summary:
      'Three minor GxP non-conformances in Patient Portal change control docs require remediation by March 5. Audit workflow is in place; CAPA integration is the next milestone. Remediation delay could affect internal audit sign-off.',
    suggestedAction: 'Upload revised change control docs by March 5 and schedule a short remediation review with compliance.',
  },
}

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'on-track', label: 'On Track' },
  { value: 'at-risk', label: 'At Risk' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'completed', label: 'Completed' },
]

function getInitials(name) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function daysRemaining(deadlineStr) {
  const deadline = new Date(deadlineStr)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  deadline.setHours(0, 0, 0, 0)
  return Math.ceil((deadline - now) / (1000 * 60 * 60 * 24))
}

function ProjectCard({ project }) {
  const [riskExpanded, setRiskExpanded] = useState(false)
  const config = STATUS_CONFIG[project.status] ?? STATUS_CONFIG['on-track']
  const days = daysRemaining(project.deadline)
  const latestMilestone = project.milestones?.length
    ? project.milestones[project.milestones.length - 1]
    : null
  const aiRisk = AI_RISK_SUMMARIES[project.id]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-gray-700/50 bg-white/5 backdrop-blur-md overflow-hidden transition-all duration-200 hover:bg-white/[0.08] hover:shadow-lg hover:-translate-y-0.5 hover:border-gray-600/60"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2 className="font-heading text-xl font-semibold text-white leading-tight flex-1 min-w-0">
            {project.name}
          </h2>
          <span
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border ${config.pill}`}
          >
            {config.label}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <div
            className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-mono font-medium text-gray-300 shrink-0"
            title={project.owner}
          >
            {getInitials(project.owner)}
          </div>
          <span>{project.owner}</span>
        </div>

        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-sm text-gray-500">Deadline</span>
          <span
            className={`text-sm font-mono ${days < 7 && project.status !== 'completed' ? 'text-red-400' : 'text-gray-400'}`}
          >
            {project.deadline}
            {project.status !== 'completed' && (
              <span className="ml-1.5">
                ({days > 0 ? `${days} days left` : days === 0 ? 'Due today' : 'Overdue'})
              </span>
            )}
          </span>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-sm text-gray-500">Progress</span>
            <span className="font-mono text-2xl font-semibold text-white tabular-nums">
              {project.percentComplete}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-gray-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.percentComplete}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={`h-full rounded-full ${config.bar}`}
            />
          </div>
        </div>

        {latestMilestone && (
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            {latestMilestone.done ? (
              <Check className="h-4 w-4 text-emerald-500 shrink-0" />
            ) : (
              <span className="w-4 h-4 rounded-full border border-gray-500 shrink-0" />
            )}
            <span className={latestMilestone.done ? 'text-gray-400' : 'text-gray-500'}>
              {latestMilestone.name}
            </span>
          </div>
        )}

        {aiRisk && (
          <div className="border-t border-gray-700/50 pt-4">
            <button
              type="button"
              onClick={() => setRiskExpanded((e) => !e)}
              className="w-full flex items-center justify-between gap-2 text-left text-sm font-medium text-[#06D6A0] hover:text-[#06D6A0]/90 transition-colors"
            >
              AI Risk Summary
              {riskExpanded ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>
            <AnimatePresence>
              {riskExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 space-y-2 text-sm text-gray-300">
                    <p className="leading-relaxed">{aiRisk.summary}</p>
                    <p className="text-[#06D6A0] font-medium">
                      Suggested action: {aiRisk.suggestedAction}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function Projects() {
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return SORTED_PROJECTS
    return SORTED_PROJECTS.filter((p) => p.status === statusFilter)
  }, [statusFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-500 mr-2">Filter:</span>
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatusFilter(opt.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === opt.value
                ? 'bg-[#06D6A0]/20 text-[#06D6A0] border border-[#06D6A0]/40'
                : 'bg-white/5 text-gray-400 border border-gray-700/50 hover:bg-white/10 hover:text-gray-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <p className="text-gray-500 text-center py-12">No projects match the selected filter.</p>
      )}
    </div>
  )
}
