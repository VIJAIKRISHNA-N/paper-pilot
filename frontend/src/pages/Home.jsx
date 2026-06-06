import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Upload, Cpu, Sparkles, ChevronDown } from 'lucide-react'
import Navbar from '../components/Navbar'
import FeatureCard from '../components/FeatureCard'

// ── Typewriter hook ──────────────────────────────────────────
function useTypewriter(phrases, speed = 60, pause = 2200) {
  const [display, setDisplay] = useState('')
  const [phraseIdx, setPhraseIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = phrases[phraseIdx]
    let timeout

    if (!deleting && charIdx < current.length) {
      timeout = setTimeout(() => setCharIdx(i => i + 1), speed)
    } else if (!deleting && charIdx === current.length) {
      timeout = setTimeout(() => setDeleting(true), pause)
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx(i => i - 1), speed / 2)
    } else if (deleting && charIdx === 0) {
      setDeleting(false)
      setPhraseIdx(i => (i + 1) % phrases.length)
    }

    setDisplay(current.slice(0, charIdx))
    return () => clearTimeout(timeout)
  }, [charIdx, deleting, phraseIdx, phrases, speed, pause])

  return display
}

// ── Data ─────────────────────────────────────────────────────
const TYPEWRITER_PHRASES = [
  'Summarize Research Papers',
  'Generate Literature Reviews',
  'Create Viva Questions',
  'Build Presentation Slides',
]

const features = [
  {
    icon: '📄',
    title: 'Smart Summarization',
    description: 'Get a 7-section academic summary with problem statement, methodology, key contributions, results, and conclusions — in seconds.',
    color: 'cyan',
  },
  {
    icon: '📚',
    title: 'Literature Review',
    description: 'Auto-generate a comparison table of all cited methods, datasets, and results — formatted as a clean markdown table.',
    color: 'violet',
  },
  {
    icon: '🎓',
    title: 'Viva Questions',
    description: 'Prepare for your oral exam with 15 AI-generated viva questions across conceptual, technical, comparative, and future-scope categories.',
    color: 'amber',
  },
  {
    icon: '📊',
    title: 'PPT Generator',
    description: 'Download a fully formatted 10-slide PowerPoint presentation covering all major aspects of your research paper.',
    color: 'pink',
  },
]

const steps = [
  {
    icon: <Upload size={22} />,
    step: '01',
    title: 'Upload Your PDF',
    desc: 'Drag and drop any research paper. Paper Pilot extracts, cleans, and chunks the text into semantic segments automatically.',,
    color: '#22D3EE',
  },
  {
    icon: <Cpu size={22} />,
    step: '02',
    title: 'AI Processes It',
    desc: 'Sentence Transformers embed the chunks. FAISS builds a lightning-fast vector index. RAG retrieves the most relevant context.',
    color: '#A78BFA',
  },
  {
    icon: <Sparkles size={22} />,
    step: '03',
    title: 'Get Your Outputs',
    desc: 'Your chosen LLM (Groq / Gemini / GPT) generates summaries, viva questions, literature reviews, and PPT slides — in seconds.',
    color: '#F59E0B',
  },
]

const techStack = ['Sentence Transformers', 'FAISS', 'FastAPI', 'React + Vite', 'Groq LLaMA 3', 'Gemini 1.5', 'PyMuPDF', 'python-pptx']

// ── Demo card shown in hero ──────────────────────────────────
function HeroDemoCard() {
  return (
    <div className="demo-card p-5 w-full max-w-sm animate-float">
      {/* Card header */}
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
        </div>
        <span className="text-slate-500 text-xs ml-2 font-mono">Paper Pilot — Summary</span>
        <div className="ml-auto w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
      </div>

      {/* Fake output lines */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">Problem Statement</span>
        </div>
        <div className="space-y-1.5 pl-3">
          {[90, 75, 85, 60].map((w, i) => (
            <div key={i} className="h-2 rounded-full bg-white/[0.07] shimmer" style={{ width: `${w}%`, animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <div className="h-px bg-white/[0.06] my-1" />
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
          <span className="text-xs font-semibold text-violet-400 uppercase tracking-wide">Key Contributions</span>
        </div>
        <div className="space-y-1.5 pl-3">
          {[80, 95, 70].map((w, i) => (
            <div key={i} className="h-2 rounded-full bg-white/[0.07] shimmer" style={{ width: `${w}%`, animationDelay: `${(i + 4) * 0.15}s` }} />
          ))}
        </div>
        <div className="h-px bg-white/[0.06] my-1" />
        <div className="flex items-center justify-between pt-1">
          <span className="text-slate-600 text-xs">346 words</span>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(34,211,238,0.1)', color: '#22D3EE', border: '1px solid rgba(34,211,238,0.25)' }}>
            ✓ Ready
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────
export default function Home() {
  const typeText = useTypewriter(TYPEWRITER_PHRASES)

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden pt-16">

        {/* Grid lines background */}
        <div className="absolute inset-0 grid-lines opacity-100 pointer-events-none" />

        {/* Ambient orbs */}
        <div className="orb w-[500px] h-[500px] bg-cyan-500/10 -top-32 -left-40 animate-drift" />
        <div className="orb w-[400px] h-[400px] bg-violet-600/10 top-20 -right-32 animate-drift-slow" />
        <div className="orb w-72 h-72 bg-indigo-600/08 bottom-10 left-1/3 animate-drift" />

        {/* Badge */}
        <div className="animate-fade-in mb-8" style={{ animationDelay: '0.1s' }}>
          <span className="badge badge-cyan">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            AI-Powered Research Assistant
          </span>
        </div>

        {/* Heading */}
        <h1 className="animate-slide-up text-5xl md:text-7xl font-black tracking-tight leading-tight mb-4 max-w-4xl" style={{ animationDelay: '0.15s' }}>
          Research Smarter
          <br />
          <span className="gradient-text">with Paper Pilot</span>
        </h1>

        {/* Typewriter subtitle */}
        <div className="animate-fade-in mb-6 h-10 flex items-center justify-center" style={{ animationDelay: '0.25s' }}>
          <span className="text-xl md:text-2xl font-medium text-slate-400">
            {typeText}
            <span className="cursor-blink text-cyan-400 ml-0.5">|</span>
          </span>
        </div>

        {/* Description */}
        <p className="animate-fade-in text-slate-500 text-base md:text-lg max-w-xl leading-relaxed mb-10" style={{ animationDelay: '0.35s' }}>
          Upload any research paper PDF and get structured summaries, literature reviews, viva questions, and PowerPoint slides — powered by RAG + your choice of LLM.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 animate-slide-up mb-16" style={{ animationDelay: '0.4s' }}>
          <Link
            to="/dashboard"
            id="get-started-btn"
            className="btn-primary text-base px-8 py-4 rounded-2xl glow-cyan"
          >
            <span>Get Started Free</span>
            <ArrowRight size={18} style={{ position: 'relative', zIndex: 1 }} />
          </Link>
          <a
            href="#features"
            className="btn-ghost text-base px-8 py-4 rounded-2xl"
          >
            Explore Features
          </a>
        </div>

        {/* Demo card + stats row */}
        <div className="flex flex-col lg:flex-row items-center gap-12 animate-fade-in w-full max-w-4xl" style={{ animationDelay: '0.5s' }}>
          {/* Stats */}
          <div className="flex gap-10 lg:flex-col lg:gap-6 lg:text-left">
            {[
              { val: 'RAG',        sub: 'Powered Pipeline',  color: '#22D3EE' },
              { val: 'FAISS',      sub: 'Vector Search',     color: '#A78BFA' },
              { val: 'Multi-LLM',  sub: 'Groq / Gemini / GPT', color: '#F59E0B' },
            ].map(({ val, sub, color }) => (
              <div key={val} className="text-center lg:text-left">
                <p className="text-xl font-bold" style={{ color }}>{val}</p>
                <p className="text-slate-600 text-xs mt-0.5">{sub}</p>
              </div>
            ))}
          </div>

          {/* Demo card */}
          <div className="flex-1 flex justify-center lg:justify-end">
            <HeroDemoCard />
          </div>
        </div>

        {/* Scroll hint */}
        <a href="#features" className="absolute bottom-10 left-1/2 -translate-x-1/2 text-slate-600 hover:text-slate-400 transition-colors animate-float">
          <ChevronDown size={22} />
        </a>
      </section>

      {/* ══════════════════ FEATURES ══════════════════ */}
      <section id="features" className="py-28 px-6 relative">
        <div className="max-w-6xl mx-auto">
          {/* Section label */}
          <div className="text-center mb-16">
            <span className="badge badge-cyan mb-4 inline-flex">Four AI Tools</span>
            <h2 className="text-4xl md:text-5xl font-black text-white mt-3">
              Everything you need,<br />
              <span className="gradient-text">from one PDF upload</span>
            </h2>
            <p className="text-slate-500 mt-5 max-w-lg mx-auto">
              Our RAG pipeline extracts meaning from your paper and generates structured academic outputs using state-of-the-art language models.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <FeatureCard key={f.title} {...f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ HOW IT WORKS ══════════════════ */}
      <section id="how-it-works" className="py-28 px-6 relative">
        {/* Subtle divider orb */}
        <div className="orb w-96 h-96 bg-violet-600/06 top-0 left-1/2 -translate-x-1/2" />

        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <span className="badge badge-violet mb-4 inline-flex">How It Works</span>
            <h2 className="text-4xl md:text-5xl font-black text-white mt-3">
              Three steps to <span className="gradient-text">deep insights</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-14 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.3), rgba(167,139,250,0.3), transparent)' }} />

            {steps.map((s, i) => (
              <div
                key={s.step}
                className="glass-card-hover p-8 text-center relative group"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                {/* Icon */}
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-all duration-300"
                  style={{
                    background: `${s.color}15`,
                    border: `1px solid ${s.color}35`,
                    color: s.color,
                    boxShadow: `0 0 20px ${s.color}10`,
                  }}
                >
                  {s.icon}
                </div>

                {/* Step number */}
                <span className="text-xs font-black tracking-widest mb-3 block" style={{ color: s.color }}>{s.step}</span>

                {/* Title */}
                <h3 className="text-white font-bold text-lg mb-3">{s.title}</h3>

                {/* Desc */}
                <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>

                {/* Bottom glow on hover */}
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-16 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(circle, ${s.color}20 0%, transparent 70%)`, bottom: '-8px' }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ TECH STACK ══════════════════ */}
      <section className="py-16 px-6 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-slate-700 text-xs uppercase tracking-widest mb-6">Powered by</p>
          <div className="flex flex-wrap justify-center gap-3">
            {techStack.map(t => (
              <span
                key={t}
                className="text-slate-500 text-sm border border-white/[0.06] px-4 py-2 rounded-full hover:border-cyan-500/30 hover:text-slate-300 transition-all duration-200 cursor-default"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ CTA SECTION ══════════════════ */}
      <section className="py-28 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="glass-card p-14 text-center relative overflow-hidden">
            {/* Background orbs inside card */}
            <div className="orb w-64 h-64 bg-cyan-600/15 -top-16 -left-16" />
            <div className="orb w-48 h-48 bg-violet-600/15 -bottom-12 -right-12" />

            <div className="relative z-10">
              <span className="badge badge-cyan mb-6 inline-flex">Start for Free</span>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                Ready to analyze<br />your research paper?
              </h2>
              <p className="text-slate-500 mb-10 text-lg max-w-md mx-auto">
                Upload your PDF and let Paper Pilot handle the heavy lifting — summaries, questions, reviews, and slides in minutes.
              </p>
              <Link
                to="/dashboard"
                className="btn-primary text-lg px-10 py-4 rounded-2xl glow-cyan inline-flex items-center gap-3"
              >
                <span>Start Analyzing Now</span>
                <ArrowRight size={20} style={{ position: 'relative', zIndex: 1 }} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <footer className="py-10 px-6 border-t border-white/[0.04] text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          {/* Mini hex icon */}
          <div className="logo-icon" style={{ width: 22, height: 22, fontSize: 9 }} />
          <span className="logo-mark text-base">
            <span className="logo-s">Paper </span>
            <span className="logo-glyph">Pilot</span>
          </span>
        </div>
        <p className="text-slate-700 text-sm">Paper Pilot © 2026 — AI-Powered Academic Research Assistant</p>
        <p className="text-slate-800 text-xs mt-1">Built with RAG · FAISS · FastAPI · React</p>
      </footer>
    </div>
  )
}
