// Per-tool color config
const toolColors = {
  cyan:   { top: 'card-cyan',   icon: 'tool-icon-cyan',   glow: '#06B6D4' },
  violet: { top: 'card-violet', icon: 'tool-icon-violet', glow: '#8B5CF6' },
  amber:  { top: 'card-amber',  icon: 'tool-icon-amber',  glow: '#F59E0B' },
  pink:   { top: 'card-pink',   icon: 'tool-icon-pink',   glow: '#EC4899' },
}

export default function FeatureCard({ icon, title, description, color = 'cyan', index = 0 }) {
  const c = toolColors[color] || toolColors.cyan

  return (
    <div
      className={`glass-card-hover p-7 group relative overflow-hidden ${c.top}`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Subtle corner glow on hover */}
      <div
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${c.glow}18 0%, transparent 70%)` }}
      />

      {/* Icon container */}
      <div
        className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl mb-5 w-14 h-14
          ${c.icon} group-hover:scale-110 transition-all duration-300 shadow-lg`}
        style={{ boxShadow: `0 0 20px ${c.glow}20` }}
      >
        {icon}
      </div>

      {/* Title */}
      <h3 className="text-white font-bold text-lg mb-2.5 group-hover:text-white transition-colors">
        {title}
      </h3>

      {/* Description */}
      <p className="text-slate-400 text-sm leading-relaxed group-hover:text-slate-300 transition-colors">
        {description}
      </p>

      {/* Hover indicator line */}
      <div
        className="absolute bottom-0 left-0 h-0.5 w-0 group-hover:w-full transition-all duration-500 rounded-b-2xl"
        style={{ background: `linear-gradient(90deg, ${c.glow}80, transparent)` }}
      />
    </div>
  )
}
