export default function Header({ pageTitle }) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <header className="h-14 shrink-0 border-b border-gray-800 bg-[#0B1120]/80 backdrop-blur-sm flex items-center justify-between px-6">
      <h1 className="font-heading text-xl font-semibold text-white">
        {pageTitle}
      </h1>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-sm font-medium text-white">Good morning, Manager</p>
          <p className="text-xs text-gray-500 font-mono">{today}</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-800/80 border border-gray-700">
          <span
            className="relative flex h-2.5 w-2.5"
            aria-hidden
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#06D6A0]" />
          </span>
          <span className="text-xs font-medium text-gray-300">AI Active</span>
        </div>
      </div>
    </header>
  )
}
