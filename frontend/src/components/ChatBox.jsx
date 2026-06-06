import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { Send, Bot, User, Trash2, Sparkles } from 'lucide-react'

const API_BASE = 'http://localhost:8000/api'
const TEAL = '#14B8A6'

// ── Typing indicator ──────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="w-2 h-2 rounded-full"
          style={{
            background: TEAL,
            animation: 'bounceDot 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  )
}

// ── Single message bubble ─────────────────────────────────────
function MessageBubble({ role, content, isNew }) {
  if (role === 'user') {
    return (
      <div className={`flex justify-end mb-4 ${isNew ? 'animate-slide-up' : ''}`}>
        <div className="flex items-end gap-2.5 max-w-[80%]">
          <div
            className="px-4 py-3 rounded-2xl rounded-br-md text-white text-sm leading-relaxed"
            style={{
              background: 'linear-gradient(135deg, rgba(20,184,166,0.25), rgba(20,184,166,0.12))',
              border: '1px solid rgba(20,184,166,0.3)',
            }}
          >
            {content}
          </div>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.3)' }}
          >
            <User size={13} style={{ color: TEAL }} />
          </div>
        </div>
      </div>
    )
  }

  // AI message — render content with basic formatting
  const lines = content.split('\n')
  return (
    <div className={`flex gap-2.5 mb-4 ${isNew ? 'animate-slide-up' : ''}`}>
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.3)' }}
      >
        <Bot size={13} style={{ color: TEAL }} />
      </div>
      <div
        className="glass-card px-4 py-3 max-w-[85%] text-sm leading-relaxed"
        style={{ borderColor: 'rgba(20,184,166,0.15)' }}
      >
        {lines.map((line, i) => {
          const trimmed = line.trim()
          if (!trimmed) return <div key={i} className="h-2" />
          if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
            return <p key={i} className="font-semibold text-white mb-1">{trimmed.replace(/\*\*/g, '')}</p>
          }
          if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
            return (
              <div key={i} className="flex gap-2 py-0.5">
                <span className="mt-2 w-1 h-1 rounded-full flex-shrink-0" style={{ background: TEAL }} />
                <span className="text-slate-300">{trimmed.slice(2)}</span>
              </div>
            )
          }
          if (/^\d+\./.test(trimmed)) {
            return (
              <div key={i} className="flex gap-2 py-0.5">
                <span className="font-bold text-xs min-w-[20px]" style={{ color: TEAL }}>{trimmed.match(/^\d+/)[0]}.</span>
                <span className="text-slate-300">{trimmed.replace(/^\d+\.\s*/, '')}</span>
              </div>
            )
          }
          return <p key={i} className="text-slate-300 mb-1">{trimmed}</p>
        })}
      </div>
    </div>
  )
}

// ── Starter questions ─────────────────────────────────────────
const STARTERS = [
  'What is the main problem this paper solves?',
  'What dataset was used for evaluation?',
  'What are the key contributions?',
  'How does this compare to existing methods?',
  'What are the main limitations?',
]

// ── Main ChatBox ──────────────────────────────────────────────
export default function ChatBox({ pdfUploaded }) {
  const [messages, setMessages]   = useState([])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const bottomRef                 = useRef(null)
  const inputRef                  = useRef(null)

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (question) => {
    const q = (question || input).trim()
    if (!q || loading) return

    const userMsg = { role: 'user', content: q, isNew: true }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      // Build history (exclude isNew flag)
      const history = messages.map(({ role, content }) => ({ role, content }))
      const res = await axios.post(`${API_BASE}/chat`, {
        question: q,
        history,
      }, { timeout: 60000 })

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: res.data.answer, isNew: true },
      ])
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to get a response. Try again.'
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `❌ ${msg}`, isNew: true },
      ])
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => setMessages([])

  // ── Locked state ──
  if (!pdfUploaded) {
    return (
      <div className="glass-card p-14 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)' }}>
          <Bot size={28} style={{ color: TEAL }} />
        </div>
        <h3 className="text-slate-300 font-bold text-xl mb-2">Upload a paper to start chatting</h3>
        <p className="text-slate-600 text-sm">
          Chat with Paper lets you ask any question about your research paper.<br />
          Upload a PDF above to unlock this feature.
        </p>
      </div>
    )
  }

  return (
    <div className="glass-card overflow-hidden flex flex-col" style={{ height: '600px' }}>

      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'rgba(20,184,166,0.15)', background: 'rgba(20,184,166,0.04)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: TEAL }} />
          <span className="text-white font-semibold text-sm">Chat with Paper</span>
          <span className="text-slate-600 text-xs">— Ask anything about your research paper</span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 text-slate-600 hover:text-slate-400 text-xs transition-colors px-2 py-1 rounded-lg hover:bg-white/5"
          >
            <Trash2 size={11} /> Clear
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-5">

        {/* Empty state — starter prompts */}
        {messages.length === 0 && (
          <div className="animate-fade-in">
            <div className="text-center mb-8 mt-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)' }}
              >
                <Sparkles size={22} style={{ color: TEAL }} />
              </div>
              <p className="text-slate-400 font-medium">Ask anything about your paper</p>
              <p className="text-slate-600 text-xs mt-1">Grounded in your uploaded document</p>
            </div>

            {/* Starter chips */}
            <div className="flex flex-col gap-2">
              <p className="text-slate-700 text-xs uppercase tracking-widest mb-1">Suggested questions</p>
              {STARTERS.map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-left text-sm text-slate-400 hover:text-white px-4 py-2.5 rounded-xl border border-white/[0.06] hover:border-teal-500/30 hover:bg-teal-500/[0.05] transition-all duration-200"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message thread */}
        {messages.map((msg, i) => (
          <MessageBubble key={i} {...msg} isNew={msg.isNew && i === messages.length - 1} />
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-2.5 mb-4 animate-fade-in">
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.3)' }}>
              <Bot size={13} style={{ color: TEAL }} />
            </div>
            <div className="glass-card" style={{ borderColor: 'rgba(20,184,166,0.15)' }}>
              <TypingDots />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div
        className="px-4 py-4 border-t flex-shrink-0"
        style={{ borderColor: 'rgba(20,184,166,0.1)', background: 'rgba(0,0,0,0.2)' }}
      >
        <div
          className="flex items-end gap-3 rounded-xl p-1 pl-4"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: `1px solid ${input ? 'rgba(20,184,166,0.35)' : 'rgba(255,255,255,0.08)'}`,
            transition: 'border-color 0.2s',
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about methodology, results, datasets…"
            rows={1}
            disabled={loading}
            className="flex-1 bg-transparent text-white text-sm placeholder-slate-600 resize-none outline-none py-2.5 leading-relaxed scrollbar-thin"
            style={{ maxHeight: '120px', minHeight: '40px' }}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mb-1 transition-all duration-200 disabled:opacity-30"
            style={{
              background: input.trim() && !loading
                ? 'linear-gradient(135deg, #14B8A6, #0D9488)'
                : 'rgba(255,255,255,0.05)',
              boxShadow: input.trim() && !loading ? '0 4px 15px rgba(20,184,166,0.35)' : 'none',
            }}
          >
            <Send size={14} className="text-white" style={{ marginLeft: 1 }} />
          </button>
        </div>
        <p className="text-slate-700 text-xs mt-2 text-center">
          Enter to send · Shift+Enter for new line
        </p>
      </div>

    </div>
  )
}
