import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Upload, FileText, CheckCircle, X, GitCompare, Loader2 } from 'lucide-react'

const API_BASE = 'http://localhost:8000/api'
const SKY = '#0EA5E9'

export default function MultiUploadCard({ onUploadSuccess }) {
  const [files, setFiles]       = useState([])   // selected File objects
  const [uploading, setUploading] = useState(false)
  const [done, setDone]         = useState(false)
  const [papers, setPapers]     = useState([])   // processed paper info

  const onDrop = useCallback((accepted) => {
    const pdfs = accepted.filter(f => f.type === 'application/pdf' || f.name.endsWith('.pdf'))
    if (pdfs.length === 0) { toast.error('Please select PDF files only.'); return }
    const combined = [...files, ...pdfs].slice(0, 4)  // max 4
    setFiles(combined)
    setDone(false)
    setPapers([])
  }, [files])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: true,
    disabled: uploading,
  })

  const removeFile = (idx) => {
    setFiles(prev => prev.filter((_, i) => i !== idx))
    setDone(false)
    setPapers([])
  }

  const handleUpload = async () => {
    if (files.length < 2) { toast.warn('Add at least 2 PDFs to compare.'); return }
    setUploading(true)
    setDone(false)

    const formData = new FormData()
    files.forEach(f => formData.append('files', f))

    try {
      const res = await axios.post(`${API_BASE}/multi-upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,  // 5 min for multiple PDFs
      })
      setPapers(res.data.papers || [])
      setDone(true)
      toast.success(`✅ ${res.data.papers.length} papers indexed for comparison!`)
      onUploadSuccess(res.data.papers.map(p => p.filename))
    } catch (err) {
      const msg = err.response?.data?.detail || 'Upload failed. Try again.'
      toast.error(`❌ ${msg}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
          transition-all duration-300 overflow-hidden
          ${isDragActive
            ? 'border-sky-400 bg-sky-500/10 scale-[1.01]'
            : done
            ? 'border-emerald-500/40 bg-emerald-500/5 cursor-default'
            : 'border-white/10 bg-white/[0.02] hover:border-sky-500/40 hover:bg-sky-500/[0.04]'
          }
        `}
      >
        <input {...getInputProps()} />

        {isDragActive && (
          <>
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-sky-400 rounded-tl-lg" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-sky-400 rounded-tr-lg" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-sky-400 rounded-bl-lg" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-sky-400 rounded-br-lg" />
          </>
        )}

        <div className="relative z-10 flex flex-col items-center gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300"
            style={{
              background: isDragActive ? 'rgba(14,165,233,0.2)' : 'rgba(255,255,255,0.04)',
              border: isDragActive ? '1px solid rgba(14,165,233,0.4)' : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <GitCompare size={26} style={{ color: isDragActive ? SKY : '#475569' }} />
          </div>

          {isDragActive ? (
            <p className="font-bold text-lg" style={{ color: SKY }}>Drop PDFs here!</p>
          ) : (
            <>
              <p className="text-white font-bold text-lg">Drop 2–4 Research Papers</p>
              <p className="text-slate-500 text-sm">
                or <span style={{ color: SKY }} className="underline underline-offset-2 cursor-pointer">click to browse</span>
              </p>
              <div className="flex items-center gap-4 text-slate-700 text-xs">
                <span>PDF only</span>
                <span>•</span>
                <span>Max 4 papers</span>
                <span>•</span>
                <span>{files.length}/4 selected</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2 animate-fade-in">
          <p className="text-slate-600 text-xs uppercase tracking-widest">Selected Papers</p>
          {files.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border transition-all"
              style={{
                background: done ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.03)',
                borderColor: done ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)',
              }}
            >
              <FileText size={14} className={done ? 'text-emerald-400' : 'text-slate-500'} />
              <span className="flex-1 text-sm text-slate-300 truncate" title={file.name}>{file.name}</span>
              <span className="text-slate-600 text-xs">{(file.size / 1024).toFixed(0)} KB</span>
              {done
                ? <CheckCircle size={13} className="text-emerald-400 flex-shrink-0" />
                : (
                  <button onClick={() => removeFile(idx)} className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0 p-0.5">
                    <X size={13} />
                  </button>
                )
              }
            </div>
          ))}
        </div>
      )}

      {/* Action button */}
      {files.length >= 2 && !done && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-semibold text-white text-sm transition-all duration-200 disabled:opacity-50 animate-fade-in"
          style={{
            background: uploading ? 'rgba(14,165,233,0.3)' : `linear-gradient(135deg, ${SKY}, #0284C7)`,
            boxShadow: uploading ? 'none' : '0 4px 20px rgba(14,165,233,0.3)',
          }}
        >
          {uploading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Processing {files.length} papers…
            </>
          ) : (
            <>
              <GitCompare size={16} />
              Index {files.length} Papers for Comparison
            </>
          )}
        </button>
      )}

      {/* Success confirmation */}
      {done && papers.length > 0 && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl animate-scale-in"
          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)' }}
        >
          <CheckCircle size={18} className="text-emerald-400 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-emerald-300 font-semibold text-sm">{papers.length} papers indexed!</p>
            <p className="text-slate-500 text-xs mt-0.5">Click "Generate Comparison" to analyze</p>
          </div>
          <button
            onClick={() => { setFiles([]); setDone(false); setPapers([]) }}
            className="text-slate-600 hover:text-slate-400 text-xs transition-colors border border-white/10 px-2.5 py-1 rounded-lg"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  )
}
