'use client'

interface LoadingScreenProps {
  /** Pesan utama yang ditampilkan, misal: "MEMUAT DASHBOARD..." */
  message?: string
  /** Sub-keterangan tambahan di bawah progress bar */
  subtext?: string
  /** Apakah memenuhi satu layar penuh (fullScreen), default: true */
  fullScreen?: boolean
}

export default function LoadingScreen({
  message = 'MEMUAT SISTEM...',
  subtext = 'Menghubungkan ke jaringan investigasi ThinkCode...',
  fullScreen = true,
}: LoadingScreenProps) {
  return (
    <div
      className={`w-full flex flex-col items-center justify-center p-4 select-none font-mono bg-stone-100 text-stone-900 ${
        fullScreen ? 'min-h-screen fixed inset-0 z-[9999]' : 'min-h-[380px] h-full'
      }`}
    >
      <div className="w-full max-w-[440px] bg-stone-50 outline outline-2 outline-offset-[-2px] outline-stone-900 shadow-[6px_6px_0px_0px_rgba(27,28,25,1.00)] flex flex-col">
        {/* Retro OS Title Bar */}
        <div className="h-9 px-3 bg-blue-800 border-b-2 border-stone-900 flex justify-between items-center select-none">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-3.5 bg-cyan-300" />
            <div className="text-stone-50 text-xs font-bold font-mono uppercase tracking-wide">
              thinkcode // system
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-gray-200 outline outline-1 outline-offset-[-1px] outline-stone-900 flex justify-center items-center text-stone-900 text-xs font-mono leading-none select-none">
              _
            </div>
            <div className="w-5 h-5 bg-gray-200 outline outline-1 outline-offset-[-1px] outline-stone-900 flex justify-center items-center text-stone-900 text-xs leading-none select-none">
              □
            </div>
            <div className="w-5 h-5 bg-orange-700 outline outline-1 outline-offset-[-1px] outline-stone-900 flex justify-center items-center text-white text-xs leading-none select-none">
              ✕
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 flex flex-col items-center gap-5">
          {/* Logo */}
          <div className="flex flex-col items-center pt-1">
            <img
              src="/logo.png"
              alt="ThinkCode Logo"
              className="w-48 h-auto object-contain drop-shadow-sm"
            />
          </div>

          {/* Spinner & Message */}
          <div className="w-full flex flex-col items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 border-2 border-blue-900 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-bold font-mono tracking-wide text-stone-900 uppercase">
                {message}
              </span>
            </div>

            {/* Retro Progress Bar */}
            <div className="w-full h-3.5 p-0.5 bg-stone-200 outline outline-1 outline-offset-[-1px] outline-stone-900 flex gap-0.5 overflow-hidden">
              <div className="h-full w-full bg-blue-800 animate-pulse transition-all" />
            </div>

            {/* Subtext info */}
            {subtext && (
              <p className="text-[11px] text-center leading-relaxed font-mono text-stone-600">
                {subtext}
              </p>
            )}
          </div>
        </div>

        {/* Card Footer Bar */}
        <div className="px-3 py-1.5 bg-stone-200 border-t-2 border-stone-900 flex justify-between items-center select-none text-[10px] font-mono text-stone-700">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse" />
            <span>STATUS: INITIALIZING...</span>
          </div>
          <div>BUILD: v1.1.1</div>
        </div>
      </div>
    </div>
  )
}
