import { useState, useCallback, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify'
import axios from 'axios'
import { Upload, FileText, CheckCircle, Loader2 } from 'lucide-react'

const API_BASE = 'http://localhost:8000/api'

// Processing steps shown during upload
const UPLOAD_STEPS = [
  { icon: '📄', label: 'Reading PDF...' },
  { icon: '✂️', label: 'Chunking text...' },
  { icon: '🧠', label: 'Generating embeddings...' },
  { icon: '🗄️', label: 'Building FAISS index...' },
  { icon: '✅', label: 'Ready!' },
]

export default function UploadCard({ onUploadSuccess }) {
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName]   = useState('')
  const [uploadDone, setUploadDone] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  // Cycle through steps while uploading
  useEffect(() => {
    if (!uploading) { setStepIndex(0); return }
    const interval = setInterval(() => {
      setStepIndex(i => Math.min(i + 1, UPLOAD_STEPS.length - 2))
    }, 1800)
    return () => clearInterval(interval)
  }, [uploading])

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    if (file.type !== 'application/pdf') {
      toast.error('⚠️ Please upload a valid PDF file.')
      return
    }

    setUploading(true)
    setFileName(file.name)
    setUploadDone(false)
    setStepIndex(0)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post(`${API_BASE}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      })
      setUploadDone(true)
      toast.success(`✅ "${file.name}" indexed! ${res.data.total_chunks} chunks ready.`)
      onUploadSuccess(file.name)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Upload failed. Please try again.'
      toast.error(`❌ ${msg}`)
      setFileName('')
    } finally {
      setUploading(false)
    }
  }, [onUploadSuccess])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: uploading,
  })

  return (
    <div
      {...getRootProps()}
      id="upload-dropzone"
      className={`
        relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer
        transition-all duration-400 group overflow-hidden
        ${isDragActive
          ? 'border-cyan-400 bg-cyan-500/10 scale-[1.02]'
          : uploadDone
          ? 'border-emerald-500/50 bg-emerald-500/5 cursor-default'
          : uploading
          ? 'border-indigo-500/50 bg-indigo-500/5 cursor-wait'
          : 'border-white/10 bg-white/[0.02] hover:border-cyan-500/40 hover:bg-cyan-500/[0.05]'
        }
      `}
      style={{
        boxShadow: isDragActive
          ? '0 0 40px rgba(6, 182, 212, 0.15), inset 0 0 40px rgba(6, 182, 212, 0.05)'
          : uploadDone
          ? '0 0 30px rgba(16, 185, 129, 0.1)'
          : 'none'
      }}
    >
      <input {...getInputProps()} id="pdf-file-input" />

      {/* Animated corner accents when drag active */}
      {isDragActive && (
        <>
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400 rounded-tl-lg" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400 rounded-tr-lg" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyan-400 rounded-bl-lg" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyan-400 rounded-br-lg" />
        </>
      )}

      {/* Hover gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-indigo-500/0 to-violet-500/0 group-hover:from-cyan-500/5 group-hover:via-indigo-500/3 group-hover:to-violet-500/5 transition-all duration-500 rounded-2xl pointer-events-none" />

      <div className="relative z-10">
        {/* ── UPLOADING STATE ── */}
        {uploading && (
          <div className="flex flex-col items-center gap-5 animate-fade-in">
            {/* Animated ring */}
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20" />
              <div className="absolute inset-0 rounded-full border-2 border-t-indigo-400 border-r-violet-400 animate-spin" />
              <div className="absolute inset-2 rounded-full border border-indigo-500/20" />
              <div className="absolute inset-0 flex items-center justify-center text-2xl">
                {UPLOAD_STEPS[stepIndex]?.icon}
              </div>
            </div>

            <div className="text-center">
              <p className="text-white font-semibold text-lg mb-1">Processing Research Paper</p>
              <p
                key={stepIndex}
                className="text-indigo-300 text-sm animate-step-reveal"
              >
                {UPLOAD_STEPS[stepIndex]?.label}
              </p>
            </div>

            {/* Step dots */}
            <div className="flex items-center gap-2">
              {UPLOAD_STEPS.slice(0, -1).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i < stepIndex
                      ? 'w-6 bg-indigo-400'
                      : i === stepIndex
                      ? 'w-4 bg-indigo-300 animate-pulse'
                      : 'w-1.5 bg-white/15'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── DONE STATE ── */}
        {!uploading && uploadDone && (
          <div className="flex flex-col items-center gap-4 animate-scale-in">
            <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center"
              style={{ boxShadow: '0 0 30px rgba(16, 185, 129, 0.2)' }}>
              <CheckCircle size={36} className="text-emerald-400" />
            </div>
            <div className="text-center">
              <p className="text-emerald-400 font-bold text-xl">Paper Indexed!</p>
              <p className="text-slate-400 text-sm mt-1 flex items-center gap-2 justify-center">
                <FileText size={13} className="text-indigo-400" />
                {fileName}
              </p>
              <p className="text-slate-600 text-xs mt-2">Drop another PDF to replace</p>
            </div>
          </div>
        )}

        {/* ── DRAG ACTIVE STATE ── */}
        {!uploading && !uploadDone && isDragActive && (
          <div className="flex flex-col items-center gap-4 animate-scale-in">
            <div className="w-20 h-20 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center animate-float"
              style={{ boxShadow: '0 0 40px rgba(6, 182, 212, 0.3)' }}>
              <Upload size={34} className="text-cyan-300" />
            </div>
            <p className="text-cyan-300 font-bold text-xl">Release to Upload!</p>
          </div>
        )}

        {/* ── DEFAULT STATE ── */}
        {!uploading && !uploadDone && !isDragActive && (
          <div className="flex flex-col items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center group-hover:border-cyan-500/30 group-hover:bg-cyan-500/[0.08] transition-all duration-300">
              <Upload
                size={32}
                className="text-slate-500 group-hover:text-cyan-400 group-hover:scale-110 transition-all duration-300"
              />
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-xl mb-1">
                Drop your Research Paper
              </p>
              <p className="text-slate-500 text-sm">
                or{' '}
                <span className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 cursor-pointer transition-colors">
                  click to browse
                </span>
              </p>
            </div>
            <div className="flex items-center gap-3 text-slate-600 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-slate-600" />
                PDF only
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-slate-600" />
                Max 50 MB
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-slate-600" />
                Processed locally
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
