import { Download } from 'lucide-react'

export default function DownloadButton({ onClick, loading, label = 'Download PPT' }) {
  return (
    <button
      id="download-ppt-btn"
      onClick={onClick}
      disabled={loading}
      className="
        flex items-center gap-3 px-8 py-3.5 rounded-xl font-semibold text-white
        bg-gradient-to-r from-green-500 to-emerald-600
        hover:from-green-400 hover:to-emerald-500
        disabled:opacity-60 disabled:cursor-not-allowed
        transition-all duration-200 hover:shadow-lg hover:shadow-green-500/30
        active:scale-95 group
      "
    >
      <Download size={18} className="group-hover:animate-bounce" />
      {label}
    </button>
  )
}
