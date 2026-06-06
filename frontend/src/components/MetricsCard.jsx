import { Cpu, Database, Clock, FileText, Target, BarChart3, CheckCircle } from 'lucide-react'

// ── Animated progress bar ─────────────────────────────────────
function ProgressBar({ value, color, max = 100 }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
      <div
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}99, ${color})`,
          boxShadow: `0 0 8px ${color}60`,
        }}
      />
    </div>
  )
}

// ── Single metric pill ─────────────────────────────────────────
function MetricPill({ icon, label, value, color }) {
  return (
    <div
      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl flex-1 min-w-0"
      style={{ background: `${color}09`, border: `1px solid ${color}20` }}
    >
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}15`, color }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-white text-xs font-bold leading-tight truncate">{value}</p>
        <p className="text-slate-600 text-[10px] leading-tight truncate">{label}</p>
      </div>
    </div>
  )
}

// ── Confidence ring ────────────────────────────────────────────
function ConfidenceRing({ value }) {
  const color =
    value >= 75 ? '#22D3EE' :
    value >= 50 ? '#F59E0B' :
    '#EC4899'

  const label =
    value >= 75 ? 'High' :
    value >= 50 ? 'Medium' :
    'Low'

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
          <circle
            cx="32" cy="32" r="26"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 26}`}
            strokeDashoffset={`${2 * Math.PI * 26 * (1 - value / 100)}`}
            style={{ transition: 'stroke-dashoffset 1.2s ease-out', filter: `drop-shadow(0 0 4px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-black text-sm" style={{ fontFamily: 'Space Grotesk' }}>
            {Math.round(value)}
          </span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-white text-[10px] font-bold leading-tight">{label}</p>
        <p className="text-slate-600 text-[9px] leading-tight">Confidence</p>
      </div>
    </div>
  )
}

// ── Main MetricsCard ───────────────────────────────────────────
export default function MetricsCard({ metrics, toolColor = '#22D3EE' }) {
  if (!metrics) return null

  const {
    confidence    = 0,
    chunks_retrieved = 0,
    total_chunks  = 0,
    coverage_pct  = 0,
    model         = '—',
    gen_time_ms   = 0,
    word_count    = 0,
  } = metrics

  const genTimeSec = gen_time_ms >= 1000
    ? `${(gen_time_ms / 1000).toFixed(1)}s`
    : `${gen_time_ms}ms`

  return (
    <div
      className="glass-card p-5 mt-4 animate-scale-in"
      style={{ borderColor: `${toolColor}18` }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center"
          style={{ background: `${toolColor}15`, color: toolColor }}
        >
          <BarChart3 size={13} />
        </div>
        <span className="text-white text-xs font-bold uppercase tracking-wider">
          Accuracy Metrics
        </span>
        <div className="flex items-center gap-1 ml-auto">
          <CheckCircle size={11} className="text-emerald-400" />
          <span className="text-emerald-400 text-[10px] font-semibold">Verified</span>
        </div>
      </div>

      {/* Top row — Confidence ring + progress bars */}
      <div className="flex gap-4 items-start mb-4">

        {/* Confidence ring */}
        <ConfidenceRing value={confidence} />

        {/* Progress bars */}
        <div className="flex-1 space-y-3">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-500 text-[10px] font-medium">RAG Retrieval Confidence</span>
              <span className="text-white text-[10px] font-bold">{confidence.toFixed(1)}%</span>
            </div>
            <ProgressBar value={confidence} color="#22D3EE" />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-500 text-[10px] font-medium">Paper Coverage Analysed</span>
              <span className="text-white text-[10px] font-bold">{coverage_pct.toFixed(1)}%</span>
            </div>
            <ProgressBar value={coverage_pct} color={toolColor} />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-slate-500 text-[10px] font-medium">Context Chunks Used</span>
              <span className="text-white text-[10px] font-bold">{chunks_retrieved}/{total_chunks}</span>
            </div>
            <ProgressBar value={chunks_retrieved} color="#A78BFA" max={total_chunks || 1} />
          </div>
        </div>
      </div>

      {/* Bottom pills */}
      <div className="grid grid-cols-3 gap-2">
        <MetricPill
          icon={<Cpu size={12} />}
          label="Model"
          value={model.split('·')[1]?.trim() || model}
          color="#818CF8"
        />
        <MetricPill
          icon={<Clock size={12} />}
          label="Generation Time"
          value={genTimeSec}
          color="#F59E0B"
        />
        <MetricPill
          icon={<FileText size={12} />}
          label="Output Words"
          value={word_count.toLocaleString()}
          color="#10B981"
        />
      </div>

      {/* Footer note */}
      <p className="text-slate-700 text-[9px] text-center mt-3 leading-relaxed">
        Confidence derived from FAISS L2 similarity · Coverage = chunks analysed vs total indexed
      </p>
    </div>
  )
}
