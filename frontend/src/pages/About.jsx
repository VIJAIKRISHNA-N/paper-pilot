import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import {
  Zap, Shield, Brain, Users, Globe, Code2,
  FileText, BookOpen, GraduationCap, Presentation,
  Microscope, MessageCircle, GitCompare, ArrowRight,
  CheckCircle, Star
} from 'lucide-react'

// ── Tech stack ───────────────────────────────────────────────
const TECH = [
  { name: 'FastAPI',              color: '#06B6D4', desc: 'Python web framework' },
  { name: 'React 19',             color: '#61DAFB', desc: 'UI framework' },
  { name: 'FAISS',                color: '#A78BFA', desc: 'Vector similarity search' },
  { name: 'Sentence Transformers',color: '#F59E0B', desc: 'Text embeddings' },
  { name: 'Groq LLaMA 3.3-70B',  color: '#22D3EE', desc: 'Primary LLM' },
  { name: 'Google Gemini 1.5',    color: '#34D399', desc: 'Fallback LLM' },
  { name: 'OpenAI GPT-3.5',       color: '#EC4899', desc: 'Fallback LLM' },
  { name: 'PyMuPDF',              color: '#FB923C', desc: 'PDF text extraction' },
  { name: 'python-pptx',          color: '#818CF8', desc: 'PowerPoint generation' },
  { name: 'Vite 8',               color: '#646CFF', desc: 'Frontend build tool' },
  { name: 'Tailwind CSS',         color: '#38BDF8', desc: 'Utility CSS framework' },
  { name: 'Uvicorn',              color: '#4ADE80', desc: 'ASGI server' },
]

// ── Features ─────────────────────────────────────────────────
const FEATURES = [
  { icon: <FileText size={20} />,     color: '#06B6D4', title: 'Smart Summary',       desc: 'Structured 7-section academic breakdown of any research paper in seconds.' },
  { icon: <BookOpen size={20} />,     color: '#8B5CF6', title: 'Literature Review',   desc: 'Auto-generate a markdown comparison table of all cited methods and datasets.' },
  { icon: <GraduationCap size={20} />,color: '#F59E0B', title: 'Viva Questions',      desc: '15 AI-generated exam questions — conceptual, technical, comparative & future scope.' },
  { icon: <Presentation size={20} />, color: '#EC4899', title: 'PPT Generator',       desc: 'Download a fully styled 10-slide PowerPoint presentation from your paper.' },
  { icon: <Microscope size={20} />,   color: '#10B981', title: 'Research Gaps',       desc: 'Identify explicit gaps, novelty score, and 5 actionable future research directions.' },
  { icon: <MessageCircle size={20} />,color: '#14B8A6', title: 'Chat with Paper',     desc: 'Ask anything about your paper in a multi-turn conversational interface.' },
  { icon: <GitCompare size={20} />,   color: '#0EA5E9', title: 'Compare Papers',      desc: 'Upload 2–4 papers and get a structured academic comparison with a verdict.' },
]

// ── Values ───────────────────────────────────────────────────
const VALUES = [
  { icon: <Zap size={22} />,    color: '#22D3EE', title: 'Lightning Fast',   desc: 'Groq-powered LLaMA 3.3-70B delivers results in seconds, not minutes.' },
  { icon: <Brain size={22} />,  color: '#A78BFA', title: 'RAG-Powered',      desc: 'Retrieval-Augmented Generation ensures answers are grounded in your paper.' },
  { icon: <Shield size={22} />, color: '#34D399', title: 'Privacy First',    desc: 'Your PDFs are processed locally. No data is stored on external servers.' },
  { icon: <Code2 size={22} />,  color: '#F59E0B', title: 'Open Tech Stack',  desc: 'Built entirely on open-source tools — transparent, auditable, and extensible.' },
]

export default function About() {
  return (
    <div className="min-h-screen animated-bg">
      <Navbar />

      {/* ══ HERO ══════════════════════════════════════════════════ */}
      <section className="relative pt-36 pb-24 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 grid-lines pointer-events-none" />
        <div className="orb w-[500px] h-[500px] bg-cyan-500/10 -top-32 left-1/2 -translate-x-1/2 animate-drift" />
        <div className="orb w-[300px] h-[300px] bg-violet-600/10 top-20 -right-20 animate-drift-slow" />

        <div className="relative max-w-3xl mx-auto">
          <span className="badge badge-cyan mb-6 inline-flex animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            About Paper Pilot
          </span>

          <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight mb-6 animate-slide-up">
            Navigate research<br />
            <span className="gradient-text">smarter, faster</span>
          </h1>

          <p className="text-slate-400 text-lg leading-relaxed max-w-2xl mx-auto animate-fade-in mb-10" style={{ animationDelay: '0.2s' }}>
            Paper Pilot is an AI-powered academic research assistant that transforms any research paper PDF
            into structured summaries, literature reviews, viva questions, presentations, and more — in seconds.
          </p>

          <div className="flex flex-wrap justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/login" className="btn-primary px-8 py-3.5 rounded-xl text-base glow-cyan flex items-center gap-2">
              <span style={{ position: 'relative', zIndex: 1 }}>Get Started Free</span>
              <ArrowRight size={16} style={{ position: 'relative', zIndex: 1 }} />
            </Link>
            <Link to="/" className="btn-ghost px-8 py-3.5 rounded-xl text-base">
              ← Back to Home
            </Link>
          </div>
        </div>
      </section>

      {/* ══ MISSION ══════════════════════════════════════════════ */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card p-12 text-center relative overflow-hidden">
            <div className="orb w-72 h-72 bg-cyan-600/10 -top-16 -left-16" />
            <div className="orb w-56 h-56 bg-violet-600/10 -bottom-12 -right-12" />
            <div className="relative z-10">
              <span className="badge badge-violet mb-5 inline-flex">Our Mission</span>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-5">
                Making research accessible<br />
                <span className="gradient-text">to everyone</span>
              </h2>
              <p className="text-slate-400 text-base leading-relaxed max-w-2xl mx-auto">
                We believe that understanding a research paper shouldn't take hours. 
                Paper Pilot democratizes academic research by combining cutting-edge RAG pipelines,
                FAISS vector search, and state-of-the-art language models to give every student,
                researcher, and academic an unfair advantage.
              </p>
              <div className="flex flex-wrap justify-center gap-6 mt-8">
                {[
                  { val: 'RAG Pipeline',   sub: 'Grounded AI answers' },
                  { val: 'FAISS Search',   sub: 'Lightning-fast retrieval' },
                  { val: '7 AI Tools',     sub: 'All in one place' },
                  { val: 'Multi-LLM',      sub: 'Groq · Gemini · GPT' },
                ].map(({ val, sub }) => (
                  <div key={val} className="text-center">
                    <p className="text-xl font-black gradient-text">{val}</p>
                    <p className="text-slate-600 text-xs mt-0.5">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FEATURES ══════════════════════════════════════════════ */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="badge badge-cyan mb-4 inline-flex">7 AI-Powered Tools</span>
            <h2 className="text-4xl font-black text-white">Everything you need,<br />
              <span className="gradient-text">from one PDF upload</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="glass-card-hover p-6"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{
                    background: `${f.color}15`,
                    border: `1px solid ${f.color}30`,
                    color: f.color,
                  }}
                >
                  {f.icon}
                </div>
                <h3 className="text-white font-bold text-base mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ═══════════════════════════════════════════ */}
      <section className="py-20 px-6 border-t border-white/[0.04]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="badge badge-violet mb-4 inline-flex">Under The Hood</span>
            <h2 className="text-4xl font-black text-white">
              How <span className="gradient-text">Paper Pilot</span> works
            </h2>
          </div>

          <div className="space-y-4">
            {[
              { step: '01', color: '#22D3EE', title: 'PDF Upload & Text Extraction',   desc: 'PyMuPDF extracts raw text from your uploaded research paper. The text is cleaned and split into 500-character chunks with 50-character overlap to preserve context.' },
              { step: '02', color: '#A78BFA', title: 'Embedding & Vector Indexing',    desc: 'Each chunk is converted into a high-dimensional vector using Sentence Transformers (all-MiniLM-L6-v2). FAISS builds an IndexFlatL2 for lightning-fast similarity search.' },
              { step: '03', color: '#F59E0B', title: 'RAG — Retrieval-Augmented Generation', desc: 'When you trigger a tool, your query is embedded and the top-K most semantically similar chunks are retrieved from FAISS. These form the context window sent to the LLM.' },
              { step: '04', color: '#10B981', title: 'LLM Generation & Structured Output', desc: 'Groq (LLaMA 3.3-70B), Gemini 1.5 Flash, or GPT-3.5 receives the context + a specialized system prompt and generates structured, grounded academic output in seconds.' },
            ].map((item, i) => (
              <div
                key={item.step}
                className="glass-card p-6 flex gap-6 items-start group hover:border-opacity-30 transition-all duration-300"
                style={{ borderColor: `${item.color}15` }}
              >
                <div
                  className="text-3xl font-black flex-shrink-0 w-14 text-center leading-none pt-1"
                  style={{ color: `${item.color}40`, fontFamily: 'Space Grotesk' }}
                >
                  {item.step}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                    <h3 className="text-white font-bold">{item.title}</h3>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ VALUES ════════════════════════════════════════════════ */}
      <section className="py-20 px-6 border-t border-white/[0.04]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="badge badge-amber mb-4 inline-flex">Why Paper Pilot</span>
            <h2 className="text-4xl font-black text-white">
              Built with <span className="gradient-text-warm">purpose</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {VALUES.map((v) => (
              <div key={v.title} className="glass-card-hover p-7 flex gap-5">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${v.color}15`, border: `1px solid ${v.color}30`, color: v.color }}
                >
                  {v.icon}
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">{v.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TECH STACK ════════════════════════════════════════════ */}
      <section className="py-20 px-6 border-t border-white/[0.04]">
        <div className="max-w-5xl mx-auto text-center">
          <span className="badge badge-cyan mb-5 inline-flex">Tech Stack</span>
          <h2 className="text-3xl font-black text-white mb-10">
            Powered by <span className="gradient-text">world-class technology</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {TECH.map((t) => (
              <div
                key={t.name}
                className="glass-card p-4 text-left hover:scale-[1.02] transition-transform duration-200 cursor-default"
                style={{ borderColor: `${t.color}20` }}
              >
                <div className="w-2.5 h-2.5 rounded-full mb-2.5" style={{ background: t.color }} />
                <p className="text-white text-xs font-bold">{t.name}</p>
                <p className="text-slate-600 text-[10px] mt-0.5">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA ═══════════════════════════════════════════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="glass-card p-14 text-center relative overflow-hidden">
            <div className="orb w-64 h-64 bg-cyan-600/15 -top-16 -left-16" />
            <div className="orb w-48 h-48 bg-violet-600/15 -bottom-12 -right-12" />
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-1.5 mb-5">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star key={i} size={16} className="text-amber-400" fill="#F59E0B" />
                ))}
              </div>
              <span className="badge badge-cyan mb-5 inline-flex">Start for Free</span>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                Ready to pilot your<br />research paper?
              </h2>
              <p className="text-slate-500 mb-10 text-base max-w-md mx-auto">
                Join researchers and students using Paper Pilot to save hours on academic work.
              </p>
              <Link
                to="/login"
                className="btn-primary text-base px-10 py-4 rounded-2xl glow-cyan inline-flex items-center gap-3"
              >
                <span style={{ position: 'relative', zIndex: 1 }}>Get Started Free</span>
                <ArrowRight size={18} style={{ position: 'relative', zIndex: 1 }} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ════════════════════════════════════════════════ */}
      <footer className="py-10 px-6 border-t border-white/[0.04] text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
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
