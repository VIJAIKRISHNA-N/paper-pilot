import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import {
  FileText, BookOpen, GraduationCap, Presentation,
  Sparkles, CheckCircle, AlertCircle, ChevronRight,
  FileSearch, BarChart2, Clock, Hash, Layers,
  MessageCircle, GitCompare, Microscope,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import UploadCard from '../components/UploadCard'
import OutputBox from '../components/OutputBox'
import ChatBox from '../components/ChatBox'
import MultiUploadCard from '../components/MultiUploadCard'
import MetricsCard from '../components/MetricsCard'

const API_BASE = 'http://localhost:8000/api'

// ── All tabs (AI Tools + Advanced) ───────────────────────────
const AI_TOOLS = [
  {
    id: 'summary', label: 'Summary', icon: <FileText size={15} />,
    endpoint: '/summarize', responseKey: 'summary',
    description: 'Structured 7-section academic summary of the research paper.',
    buttonLabel: 'Generate Summary',
    color: 'cyan',   hex: '#06B6D4', sidebarActive: 'sidebar-active-cyan',
  },
  {
    id: 'literature', label: 'Literature Review', icon: <BookOpen size={15} />,
    endpoint: '/literature', responseKey: 'review',
    description: 'Markdown comparison table of all methods, datasets, and results.',
    buttonLabel: 'Generate Review',
    color: 'violet', hex: '#8B5CF6', sidebarActive: 'sidebar-active-violet',
  },
  {
    id: 'viva', label: 'Viva Questions', icon: <GraduationCap size={15} />,
    endpoint: '/viva', responseKey: 'questions',
    description: '15 AI-generated viva questions: conceptual, technical, comparative, future scope.',
    buttonLabel: 'Generate Questions',
    color: 'amber',  hex: '#F59E0B', sidebarActive: 'sidebar-active-amber',
  },
  {
    id: 'ppt', label: 'PPT Generator', icon: <Presentation size={15} />,
    endpoint: '/generate-ppt', responseKey: null,
    description: 'Styled 10-slide PowerPoint presentation generated from your paper.',
    buttonLabel: 'Generate & Download PPT',
    color: 'pink',   hex: '#EC4899', sidebarActive: 'sidebar-active-pink',
  },
  {
    id: 'gaps', label: 'Research Gaps', icon: <Microscope size={15} />,
    endpoint: '/gaps', responseKey: 'gaps',
    description: 'Identify explicit gaps, implicit limitations, future directions, novelty score, and low-hanging fruit.',
    buttonLabel: 'Identify Research Gaps',
    color: 'emerald', hex: '#10B981', sidebarActive: 'sidebar-active-emerald',
  },
]

const ADVANCED_TABS = [
  {
    id: 'chat', label: 'Chat with Paper', icon: <MessageCircle size={15} />,
    hex: '#14B8A6', sidebarActive: 'sidebar-active-teal',
    description: 'Ask any question about your research paper in a conversation.',
  },
  {
    id: 'compare', label: 'Compare Papers', icon: <GitCompare size={15} />,
    hex: '#0EA5E9', sidebarActive: 'sidebar-active-sky',
    description: 'Upload 2–4 papers and generate a structured academic comparison.',
  },
]

// ── Paper metadata card ───────────────────────────────────────
function PaperMetaCard({ pdfName }) {
  const base = pdfName.replace(/\.[^/.]+$/, '')
  const displayName = base.length > 26 ? base.slice(0, 26) + '…' : base
  return (
    <div className="animate-slide-in-left glass-card p-4 mb-3"
      style={{ background: 'rgba(6,182,212,0.04)', borderColor: 'rgba(6,182,212,0.15)' }}>
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-11 rounded-lg flex flex-col items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }}>
          <FileSearch size={14} className="text-cyan-400 mb-0.5" />
          <span className="text-cyan-400 text-[8px] font-bold uppercase">PDF</span>
        </div>
        <div className="min-w-0">
          <p className="text-white text-xs font-semibold truncate" title={pdfName}>{displayName}</p>
          <p className="text-emerald-400 text-[10px] mt-0.5 flex items-center gap-1">
            <CheckCircle size={9} /> Indexed & ready
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {[
          { icon: <Hash size={9} />,    label: 'RAG',       val: 'Active' },
          { icon: <Layers size={9} />,  label: 'FAISS',     val: 'Built'  },
          { icon: <BarChart2 size={9} />, label: 'Embeds', val: 'Ready'  },
          { icon: <Clock size={9} />,   label: 'Status',    val: 'Online' },
        ].map(m => (
          <div key={m.label} className="rounded-lg px-2 py-1.5" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <div className="flex items-center gap-1 text-slate-500" style={{ fontSize: 9 }}>{m.icon} {m.label}</div>
            <p className="text-white text-[10px] font-semibold mt-0.5">{m.val}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

const AI_STEPS = [
  'Retrieving relevant chunks from FAISS…',
  'Building context window…',
  'Querying language model…',
  'Formatting your output…',
]

// ── Dashboard ─────────────────────────────────────────────────
export default function Dashboard() {
  const [pdfUploaded, setPdfUploaded]   = useState(false)
  const [pdfName, setPdfName]           = useState('')
  const [activeTab, setActiveTab]       = useState('summary')
  const [outputs, setOutputs]           = useState({ summary: '', literature: '', viva: '', ppt: '', gaps: '' })
  const [metrics, setMetrics]           = useState({ summary: null, literature: null, viva: null, gaps: null })
  const [loadingTab, setLoadingTab]     = useState(null)
  const [pptGenerated, setPptGenerated] = useState(false)
  const [stepIndex, setStepIndex]       = useState(0)

  // Compare tab state
  const [multiPapers, setMultiPapers]       = useState([])
  const [compareOutput, setCompareOutput]   = useState('')
  const [compareLoading, setCompareLoading] = useState(false)
  const [compareStep, setCompareStep]       = useState(0)

  const stepTimer    = useRef(null)
  const compareTimer = useRef(null)

  useEffect(() => {
    if (loadingTab) {
      setStepIndex(0)
      stepTimer.current = setInterval(() => setStepIndex(i => Math.min(i + 1, AI_STEPS.length - 1)), 3500)
    } else clearInterval(stepTimer.current)
    return () => clearInterval(stepTimer.current)
  }, [loadingTab])

  useEffect(() => {
    if (compareLoading) {
      setCompareStep(0)
      compareTimer.current = setInterval(() => setCompareStep(i => Math.min(i + 1, AI_STEPS.length - 1)), 4000)
    } else clearInterval(compareTimer.current)
    return () => clearInterval(compareTimer.current)
  }, [compareLoading])

  const handleUploadSuccess = (filename) => {
    setPdfUploaded(true)
    setPdfName(filename)
    setOutputs({ summary: '', literature: '', viva: '', ppt: '', gaps: '' })
    setMetrics({ summary: null, literature: null, viva: null, gaps: null })
    setPptGenerated(false)
  }

  const handleGenerate = async (tab) => {
    if (!pdfUploaded) { toast.warn('⚠️ Please upload a PDF first!'); return }
    setLoadingTab(tab.id)
    try {
      if (tab.id === 'ppt') {
        const res = await axios({ url: `${API_BASE}${tab.endpoint}`, method: 'GET', responseType: 'blob', timeout: 120000 })
        const url  = window.URL.createObjectURL(new Blob([res.data]))
        const link = document.createElement('a')
        link.href  = url
        link.setAttribute('download', 'PaperPilot_Presentation.pptx')
        document.body.appendChild(link); link.click(); link.remove()
        window.URL.revokeObjectURL(url)
        setPptGenerated(true)
        toast.success('✅ PPT downloaded!')
      } else {
        const res = await axios.get(`${API_BASE}${tab.endpoint}`, { timeout: 120000 })
        setOutputs(prev => ({ ...prev, [tab.id]: res.data[tab.responseKey] }))
        if (res.data.metrics) {
          setMetrics(prev => ({ ...prev, [tab.id]: res.data.metrics }))
        }
        toast.success(`✅ ${tab.label} generated!`)
      }
    } catch (err) {
      toast.error(`❌ ${err.response?.data?.detail || `Failed to generate ${tab.label}.`}`)
    } finally {
      setLoadingTab(null)
    }
  }

  const handleCompare = async () => {
    if (multiPapers.length < 2) { toast.warn('Upload at least 2 papers first.'); return }
    setCompareLoading(true)
    setCompareOutput('')
    try {
      const res = await axios.get(`${API_BASE}/compare`, { timeout: 300000 })
      setCompareOutput(res.data.comparison)
      toast.success(`✅ Comparison of ${res.data.paper_count} papers generated!`)
    } catch (err) {
      toast.error(`❌ ${err.response?.data?.detail || 'Comparison failed. Try again.'}`)
    } finally {
      setCompareLoading(false)
    }
  }

  const allTabs   = [...AI_TOOLS, ...ADVANCED_TABS]
  const currentTab = allTabs.find(t => t.id === activeTab)

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      <div className="flex h-screen pt-16">

        {/* ══ SIDEBAR ═══════════════════════════════════════════ */}
        <aside className="w-64 flex-shrink-0 border-r border-white/[0.06] bg-black/20 backdrop-blur-sm flex flex-col">

          {/* Brand */}
          <div className="px-5 py-5 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="logo-icon" style={{ width: 28, height: 28, fontSize: 11 }} />
              <span className="logo-mark text-base"><span className="logo-s">Paper </span><span className="logo-glyph">Pilot</span></span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse-glow ml-auto" />
            </div>
            <p className="text-slate-700 text-[10px] ml-10">Research Assistant</p>
          </div>

          {/* Paper status */}
          <div className="px-4 py-4 border-b border-white/[0.06]">
            {pdfUploaded ? (
              <PaperMetaCard pdfName={pdfName} />
            ) : (
              <div className="flex items-center gap-3 px-3 py-3 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-700 flex-shrink-0" />
                <div>
                  <p className="text-slate-500 text-xs font-semibold">No Paper Uploaded</p>
                  <p className="text-slate-700 text-[10px] mt-0.5">Upload a PDF to begin</p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-thin space-y-0.5">

            {/* AI Tools section */}
            <p className="text-slate-700 text-[10px] uppercase tracking-widest px-3 mb-2 font-semibold">AI Tools</p>
            {AI_TOOLS.map(tab => {
              const isActive  = activeTab === tab.id
              const hasDone   = tab.id !== 'ppt' ? !!outputs[tab.id] : pptGenerated
              const isRunning = loadingTab === tab.id
              return (
                <button key={tab.id} id={`nav-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group ${
                    isActive ? tab.sidebarActive : 'hover:bg-white/[0.04] text-slate-400 hover:text-white'
                  }`}
                >
                  <span style={isActive ? { color: tab.hex } : {}}>{tab.icon}</span>
                  <span className="text-sm font-medium flex-1">{tab.label}</span>
                  {isRunning && <div className="w-3 h-3 rounded-full border border-t-transparent animate-spin" style={{ borderColor: `${tab.hex}60`, borderTopColor: tab.hex }} />}
                  {hasDone && !isRunning && <CheckCircle size={11} className="text-emerald-400 flex-shrink-0" />}
                  {isActive && !isRunning && !hasDone && <ChevronRight size={13} className="flex-shrink-0 opacity-40" />}
                </button>
              )
            })}

            {/* Advanced section */}
            <p className="text-slate-700 text-[10px] uppercase tracking-widest px-3 mt-5 mb-2 font-semibold">Advanced</p>
            {ADVANCED_TABS.map(tab => {
              const isActive = activeTab === tab.id
              const hasDone  = tab.id === 'compare' ? !!compareOutput : false
              return (
                <button key={tab.id} id={`nav-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 ${
                    isActive ? tab.sidebarActive : 'hover:bg-white/[0.04] text-slate-400 hover:text-white'
                  }`}
                >
                  <span style={isActive ? { color: tab.hex } : {}}>{tab.icon}</span>
                  <span className="text-sm font-medium flex-1">{tab.label}</span>
                  {hasDone && <CheckCircle size={11} className="text-emerald-400 flex-shrink-0" />}
                  {isActive && !hasDone && <ChevronRight size={13} className="flex-shrink-0 opacity-40" />}
                </button>
              )
            })}
          </nav>

          <div className="px-4 py-4 border-t border-white/[0.05]">
            <p className="text-slate-800 text-[10px] text-center">RAG · FAISS · Multi-LLM</p>
          </div>
        </aside>

        {/* ══ MAIN CONTENT ══════════════════════════════════════ */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-4xl mx-auto px-8 py-8">

            {/* Upload (only show for single-paper tabs) */}
            {activeTab !== 'compare' && (
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
                    <FileText size={13} className="text-cyan-400" />
                  </div>
                  <h2 className="text-white font-bold text-lg">Upload Research Paper</h2>
                  {pdfUploaded && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle size={9} /> Indexed
                    </span>
                  )}
                </div>
                <UploadCard onUploadSuccess={handleUploadSuccess} />
              </div>
            )}

            {/* Divider */}
            {activeTab !== 'compare' && (
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/[0.06]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 text-slate-700 text-[10px] uppercase tracking-widest" style={{ background: 'var(--bg-base)' }}>
                    {activeTab === 'chat' ? 'Chat' : activeTab === 'gaps' ? 'Research Gaps' : 'AI Tools'}
                  </span>
                </div>
              </div>
            )}

            {/* ══ CHAT TAB ═══════════════════════════════════ */}
            {activeTab === 'chat' && (
              <div className="animate-fade-in">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.3)' }}>
                    <MessageCircle size={20} style={{ color: '#14B8A6' }} />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-xl">Chat with Paper</h3>
                    <p className="text-slate-500 text-sm mt-0.5">Ask any question about your uploaded research paper — conversationally.</p>
                  </div>
                </div>
                <ChatBox pdfUploaded={pdfUploaded} />
              </div>
            )}

            {/* ══ COMPARE TAB ════════════════════════════════ */}
            {activeTab === 'compare' && (
              <div className="animate-fade-in">
                {/* Compare header */}
                <div className="flex items-start gap-4 mb-6 mt-8">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.3)' }}>
                    <GitCompare size={20} style={{ color: '#0EA5E9' }} />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-xl">Compare Papers</h3>
                    <p className="text-slate-500 text-sm mt-0.5">Upload 2–4 research papers and get a structured academic comparison with methodology, strengths, and verdict.</p>
                  </div>
                </div>

                {/* Multi-upload card */}
                <div className="glass-card p-6 mb-6" style={{ borderColor: 'rgba(14,165,233,0.15)' }}>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#0EA5E9' }} />
                    <p className="text-white font-semibold text-sm">Upload Papers to Compare</p>
                  </div>
                  <MultiUploadCard onUploadSuccess={(papers) => setMultiPapers(papers)} />
                </div>

                {/* Generate compare button */}
                {multiPapers.length >= 2 && (
                  <div className="mb-6 animate-fade-in">
                    <button
                      onClick={handleCompare}
                      disabled={compareLoading}
                      className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl font-bold text-white text-base transition-all duration-200 disabled:opacity-50"
                      style={{
                        background: compareLoading ? 'rgba(14,165,233,0.3)' : 'linear-gradient(135deg, #0EA5E9, #0284C7)',
                        boxShadow: compareLoading ? 'none' : '0 4px 25px rgba(14,165,233,0.35)',
                      }}
                    >
                      {compareLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          {AI_STEPS[compareStep]}
                        </>
                      ) : (
                        <>
                          <Sparkles size={18} />
                          Generate Comparison of {multiPapers.length} Papers
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Compare output */}
                {compareLoading && (
                  <OutputBox title="Paper Comparison — AI Output" content={null} isLoading={true} toolId="literature" stepIndex={compareStep} />
                )}
                {compareOutput && !compareLoading && (
                  <OutputBox title={`Comparison of ${multiPapers.length} Papers — AI Output`} content={compareOutput} isLoading={false} toolId="literature" stepIndex={0} />
                )}
              </div>
            )}

            {/* ══ AI TOOL TABS (summary/lit/viva/ppt/gaps) ═══ */}
            {activeTab !== 'chat' && activeTab !== 'compare' && (
              <>
                {/* Locked state */}
                {!pdfUploaded ? (
                  <div className="glass-card p-14 text-center animate-fade-in">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <AlertCircle size={28} className="text-slate-600" />
                    </div>
                    <h3 className="text-slate-400 font-bold text-xl mb-2">Upload a PDF to unlock AI tools</h3>
                    <p className="text-slate-600 text-sm">Drag and drop your research paper above to get started.</p>
                  </div>
                ) : (
                  <div className="animate-fade-in">
                    {AI_TOOLS.map(tab => {
                      if (tab.id !== activeTab) return null
                      const tabIsLoading = loadingTab === tab.id
                      const output = tab.id !== 'ppt' ? outputs[tab.id] : null

                      return (
                        <div key={tab.id} className="animate-slide-up">
                          {/* Tab header card */}
                          <div className="glass-card p-6 mb-5 relative overflow-hidden"
                            style={{ background: `linear-gradient(135deg, ${tab.hex}0C, transparent)`, borderColor: `${tab.hex}20` }}>
                            <div className="absolute top-0 left-0 right-0 h-0.5"
                              style={{ background: `linear-gradient(90deg, ${tab.hex}80, transparent)` }} />
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                                  style={{ background: `${tab.hex}18`, border: `1px solid ${tab.hex}35`, color: tab.hex }}>
                                  {tab.icon}
                                </div>
                                <div>
                                  <h3 className="text-white font-bold text-lg">{tab.label}</h3>
                                  <p className="text-slate-500 text-sm mt-0.5">{tab.description}</p>
                                </div>
                              </div>
                              <button
                                id={`generate-${tab.id}-btn`}
                                onClick={() => handleGenerate(tab)}
                                disabled={tabIsLoading}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm transition-all duration-200 active:scale-95 flex-shrink-0 disabled:opacity-50"
                                style={{
                                  background: tabIsLoading ? `${tab.hex}40` : `linear-gradient(135deg, ${tab.hex}, ${tab.hex}CC)`,
                                  boxShadow: tabIsLoading ? 'none' : `0 4px 20px ${tab.hex}40`,
                                }}
                              >
                                {tabIsLoading ? (
                                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating…</>
                                ) : (
                                  <><Sparkles size={14} /> {tab.buttonLabel}</>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* PPT success */}
                          {tab.id === 'ppt' && pptGenerated && !tabIsLoading && (
                            <div className="glass-card p-6 flex items-center gap-4 border border-emerald-500/20 animate-scale-in mb-4"
                              style={{ background: 'rgba(16,185,129,0.04)' }}>
                              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
                                <CheckCircle size={24} className="text-emerald-400" />
                              </div>
                              <div className="flex-1">
                                <p className="text-emerald-300 font-bold">Presentation Downloaded!</p>
                                <p className="text-slate-400 text-sm mt-0.5">PaperPilot_Presentation.pptx saved to Downloads.</p>
                              </div>
                              <button onClick={() => handleGenerate(tab)}
                                className="text-slate-400 hover:text-white text-sm border border-white/10 hover:border-white/25 px-4 py-2 rounded-xl transition-all">
                                Re-generate
                              </button>
                            </div>
                          )}

                          <OutputBox
                            title={`${tab.label} — AI Output`}
                            content={output}
                            isLoading={tabIsLoading}
                            toolId={tab.id === 'gaps' ? 'summary' : tab.id}
                            stepIndex={stepIndex}
                          />
                          {/* Metrics card — shown after output is ready */}
                          {!tabIsLoading && output && metrics[tab.id] && (
                            <MetricsCard
                              metrics={metrics[tab.id]}
                              toolColor={tab.hex}
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  )
}
