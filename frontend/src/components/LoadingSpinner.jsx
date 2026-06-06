import { Loader2 } from 'lucide-react'

export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <Loader2 size={32} className="text-blue-400 animate-spin" />
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  )
}
