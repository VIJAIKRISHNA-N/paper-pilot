import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

// ── Tool color map ──────────────────────────────────────────
const toolMeta = {
  summary:    { color: '#06B6D4', label: 'Summary',          badge: 'badge-cyan',   ring: 'ring-cyan'   },
  literature: { color: '#8B5CF6', label: 'Literature Review', badge: 'badge-violet', ring: 'ring-violet' },
  viva:       { color: '#F59E0B', label: 'Viva Questions',    badge: 'badge-amber',  ring: 'ring-amber'  },
  ppt:        { color: '#EC4899', label: 'PPT Generator',     badge: 'badge-pink',   ring: 'ring-pink'   },
}

// ── AI step labels shown while loading ─────────────────────
const AI_STEPS = [
  'Retrieving relevant chunks from FAISS...',
  'Building context window...',
  'Querying language model...',
  'Formatting output...',
]

// ── Skeleton placeholder ────────────────────────────────────
function Skeleton() {
  return (
    <div className="space-y-3 animate-fade-in">
      {[100, 85, 95, 70, 88, 60, 78].map((w, i) => (
        <div
          key={i}
          className="h-3.5 rounded-full shimmer"
          style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }}
        />
      ))}
      <div className="h-px bg-white/5 my-4" />
      {[90, 75, 65].map((w, i) => (
        <div
          key={i}
          className="h-3.5 rounded-full shimmer"
          style={{ width: `${w}%`, animationDelay: `${(i + 7) * 0.1}s` }}
        />
      ))}
    </div>
  )
}

// ── Loading state ───────────────────────────────────────────
function LoadingState({ toolId, stepIndex }) {
  const meta = toolMeta[toolId] || toolMeta.summary

  return (
    <div className="glass-card p-8 mt-6 animate-fade-in overflow-hidden">
      {/* Colored top strip */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, ${meta.color}80, transparent)` }}
      />

      <div className="flex gap-6 items-start">
        {/* Spinning ring */}
        <div className="relative w-12 h-12 flex-shrink-0 mt-1">
          <div
            className="absolute inset-0 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: `${meta.color}60`, borderTopColor: meta.color }}
          />
          <div
            className="absolute inset-1.5 rounded-full border border-white/5"
            style={{ background: `${meta.color}10` }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold mb-1">AI is generating your {meta.label}…</p>
          <p
            key={stepIndex}
            className="text-sm animate-step-reveal mb-5"
            style={{ color: meta.color }}
          >
            {AI_STEPS[stepIndex % AI_STEPS.length]}
          </p>
          <Skeleton />
        </div>
      </div>
    </div>
  )
}

// ── Markdown renderer ───────────────────────────────────────
function RenderContent({ content, toolId }) {
  if (!content) return null

  const meta = toolMeta[toolId] || toolMeta.summary
  const hasTable = content.includes('|') && content.includes('---')

  if (hasTable) {
    const lines = content.split('\n')
    const tableStart = lines.findIndex(l => l.includes('|'))
    const preTable = lines.slice(0, tableStart).join('\n')
    const tableLines = lines.slice(tableStart)
    const afterTable = []
    const tableOnlyLines = []
    let inTable = true
    for (const l of tableLines) {
      if (inTable && (l.includes('|') || l.trim() === '')) tableOnlyLines.push(l)
      else { inTable = false; afterTable.push(l) }
    }

    const rows = tableOnlyLines.filter(l => l.includes('|') && !l.match(/^\|[-|\s:]+\|$/))
    const headerRow = rows[0]
    const dataRows  = rows.slice(1)
    const headers   = headerRow?.split('|').map(h => h.trim()).filter(Boolean) || []

    return (
      <div className="space-y-4">
        {preTable && <RenderText text={preTable} color={meta.color} />}
        <div className="overflow-x-auto markdown-table rounded-xl border border-white/[0.07]">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide border border-white/[0.07]"
                    style={{ background: `${meta.color}18`, color: meta.color }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataRows.map((row, ri) => {
                const cells = row.split('|').map(c => c.trim()).filter(Boolean)
                return (
                  <tr key={ri} className={ri % 2 === 0 ? 'bg-white/[0.015]' : 'bg-transparent'}>
                    {cells.map((cell, ci) => (
                      <td key={ci} className="px-4 py-3 text-slate-300 text-sm border border-white/[0.06]">{cell}</td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {afterTable.length > 0 && <RenderText text={afterTable.join('\n')} color={meta.color} />}
      </div>
    )
  }

  return <RenderText text={content} color={meta.color} />
}

function RenderText({ text, color }) {
  const lines = text.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={i} className="h-3" />

        // Numbered list
        if (/^\d+\./.test(trimmed)) {
          return (
            <div key={i} className="flex gap-3 py-1 group/item">
              <span className="font-bold text-sm min-w-[22px] mt-0.5" style={{ color }}>{trimmed.match(/^\d+/)[0]}.</span>
              <span className="text-slate-200 text-sm leading-relaxed">{trimmed.replace(/^\d+\.\s*/, '')}</span>
            </div>
          )
        }

        // Section headers / bold
        if (trimmed.match(/^[A-Z][A-Z\s]+:$/) || trimmed.startsWith('**')) {
          return (
            <h4 key={i} className="font-semibold text-sm mt-5 mb-2 uppercase tracking-wider flex items-center gap-2"
              style={{ color }}>
              <span className="w-1 h-1 rounded-full inline-block" style={{ background: color }} />
              {trimmed.replace(/\*\*/g, '').replace(/:$/, '')}
            </h4>
          )
        }

        // # Heading
        if (trimmed.startsWith('# ')) {
          return <h3 key={i} className="text-white font-bold text-base mt-4 mb-2">{trimmed.slice(2)}</h3>
        }

        // ## Sub-heading
        if (trimmed.startsWith('## ')) {
          return <h4 key={i} className="text-slate-200 font-semibold text-sm mt-3 mb-1">{trimmed.slice(3)}</h4>
        }

        // Bullet points
        if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex gap-2.5 py-0.5">
              <span className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
              <span className="text-slate-300 text-sm leading-relaxed">{trimmed.slice(2)}</span>
            </div>
          )
        }

        // Category labels like [CONCEPTUAL]
        if (trimmed.match(/^\[.+\]$/)) {
          return (
            <div key={i} className="mt-3 mb-1">
              <span className="inline-block text-xs font-bold px-3 py-1 rounded-full border"
                style={{ background: `${color}15`, borderColor: `${color}40`, color }}>
                {trimmed}
              </span>
            </div>
          )
        }

        return <p key={i} className="text-slate-300 text-sm leading-relaxed">{trimmed}</p>
      })}
    </div>
  )
}

// ── Main OutputBox ──────────────────────────────────────────
export default function OutputBox({ title, content, isLoading, toolId = 'summary', stepIndex = 0 }) {
  const [copied, setCopied] = useState(false)
  const meta = toolMeta[toolId] || toolMeta.summary

  if (isLoading) return <LoadingState toolId={toolId} stepIndex={stepIndex} />
  if (!content)  return null

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="glass-card mt-6 overflow-hidden animate-slide-up relative">
      {/* Colored top accent */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, ${meta.color}, ${meta.color}00)` }}
      />

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: meta.color }} />
          <h3 className="font-semibold text-sm text-white">{title}</h3>
          <span className="text-xs text-slate-500 font-normal hidden sm:inline">— AI Generated</span>
        </div>

        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all duration-200"
          style={copied
            ? { background: `${meta.color}15`, borderColor: `${meta.color}50`, color: meta.color }
            : { background: 'transparent', borderColor: 'rgba(255,255,255,0.1)', color: '#64748B' }
          }
        >
          {copied
            ? <><Check size={12} /> Copied!</>
            : <><Copy size={12} /> Copy</>
          }
        </button>
      </div>

      {/* Content area */}
      <div className="p-6 max-h-[640px] overflow-y-auto scrollbar-thin">
        <RenderContent content={content} toolId={toolId} />
      </div>

      {/* Footer word count */}
      <div className="px-6 py-2.5 border-t border-white/[0.04] bg-white/[0.01] flex items-center justify-between">
        <span className="text-slate-600 text-xs">
          {content.split(/\s+/).length} words
        </span>
        <span className="text-slate-700 text-xs">Paper Pilot output</span>
      </div>
    </div>
  )
}
