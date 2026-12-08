'use client'

type WindowType = 'case01' | 'profile' | 'evidence' | 'discussions' | 'recent'

interface TaskbarProps {
  openWindows: Record<WindowType, boolean>
  minimizedWindows: Record<WindowType, boolean>
  activeWindow: WindowType
  institution: string
  currentTime: string
  onToggleWindow: (w: WindowType) => void
}

export default function Taskbar({
  openWindows,
  minimizedWindows,
  activeWindow,
  institution,
  currentTime,
  onToggleWindow,
}: TaskbarProps) {
  const isProfileActive = openWindows.profile && !minimizedWindows.profile && activeWindow === 'profile'
  const isCaseActive = openWindows.case01 && !minimizedWindows.case01 && activeWindow === 'case01'

  return (
    <div className="w-full h-10 px-1.5 py-1 fixed left-0 bottom-0 bg-stone-200 border-t-2 border-gray-900 inline-flex justify-between items-center overflow-hidden z-50 select-none">
      
      {/* Sisi Kiri: Profil Agen & Tab Jendela Aktif */}
      <div className="self-stretch flex justify-start items-center gap-2 sm:gap-3 overflow-hidden">
        
        {/* Tombol Profil Agen */}
        <button
          type="button"
          onClick={() => onToggleWindow('profile')}
          className={`self-stretch px-3 transition-all cursor-pointer flex justify-start items-center gap-2 overflow-hidden ${
            isProfileActive
              ? 'bg-stone-100 shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900'
              : 'bg-stone-200 hover:bg-stone-100 outline outline-1 outline-offset-[-1px] outline-stone-400'
          }`}
        >
          <img
            className="w-5 h-5 object-contain"
            src="/icons/Student/agent-profile.svg"
            alt="Profil Agen"
          />
          <div className="justify-start text-gray-900 text-xs font-bold font-sans">
            Profil Agen
          </div>
        </button>

        <div className="w-0.5 h-6 bg-zinc-400 shrink-0" />

        {/* Tab Kasus [01] */}
        {openWindows.case01 && (
          <button
            type="button"
            onClick={() => onToggleWindow('case01')}
            className={`self-stretch px-2.5 transition-all cursor-pointer flex justify-start items-center gap-1.5 overflow-hidden ${
              isCaseActive
                ? 'bg-stone-100 shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900'
                : 'outline outline-2 outline-offset-[-2px] outline-white hover:bg-stone-100/50'
            }`}
          >
            <img
              className="w-5 h-5 object-contain"
              src="/icons/Student/case-active.svg"
              alt="Kasus [01]"
            />
            <div className="justify-start text-gray-900 text-xs font-bold font-sans">
              Kasus [01]
            </div>
          </button>
        )}

        {/* Tab Evidence (jika jendela terbuka) */}
        {openWindows.evidence && (
          <button
            type="button"
            onClick={() => onToggleWindow('evidence')}
            className={`self-stretch px-2.5 transition-all cursor-pointer flex justify-start items-center gap-1.5 overflow-hidden ${
              !minimizedWindows.evidence && activeWindow === 'evidence'
                ? 'bg-stone-100 shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900'
                : 'outline outline-1 outline-stone-400 hover:bg-stone-100/50'
            }`}
          >
            <img className="w-4 h-4 object-contain" src="/evidence.png" alt="Evidence" />
            <div className="text-gray-900 text-xs font-bold font-sans hidden sm:block">Evidence</div>
          </button>
        )}

        {/* Tab Discussions (jika jendela terbuka) */}
        {openWindows.discussions && (
          <button
            type="button"
            onClick={() => onToggleWindow('discussions')}
            className={`self-stretch px-2.5 transition-all cursor-pointer flex justify-start items-center gap-1.5 overflow-hidden ${
              !minimizedWindows.discussions && activeWindow === 'discussions'
                ? 'bg-stone-100 shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900'
                : 'outline outline-1 outline-stone-400 hover:bg-stone-100/50'
            }`}
          >
            <img className="w-4 h-4 object-contain" src="/discuss.png" alt="Discussions" />
            <div className="text-gray-900 text-xs font-bold font-sans hidden sm:block">Discussions</div>
          </button>
        )}

        {/* Tab Recent Investigation (jika jendela terbuka) */}
        {openWindows.recent && (
          <button
            type="button"
            onClick={() => onToggleWindow('recent')}
            className={`self-stretch px-2.5 transition-all cursor-pointer flex justify-start items-center gap-1.5 overflow-hidden ${
              !minimizedWindows.recent && activeWindow === 'recent'
                ? 'bg-stone-100 shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900'
                : 'outline outline-1 outline-stone-400 hover:bg-stone-100/50'
            }`}
          >
            <img className="w-4 h-4 object-contain" src="/recent-investigation.png" alt="Recent" />
            <div className="text-gray-900 text-xs font-bold font-sans hidden sm:block">Recent</div>
          </button>
        )}
      </div>

      {/* Sisi Kanan: System Tray */}
      <div className="self-stretch px-2.5 bg-stone-300 shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-1 outline-offset-[-1px] outline-gray-900 flex justify-start items-center gap-3 overflow-hidden shrink-0">
        <div className="flex justify-start items-center gap-1.5 overflow-hidden">
          <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse shrink-0" />
          <div className="justify-start text-green-800 text-[10px] font-semibold font-mono hidden md:block">
            REALTIME ONLINE
          </div>
        </div>
        
        <div className="px-1.5 py-0.5 bg-blue-800 flex justify-start items-start overflow-hidden">
          <div className="justify-start text-white text-[10px] font-semibold font-sans uppercase tracking-wider truncate max-w-[140px]">
            {institution || 'SMKN X BANDUNG'}
          </div>
        </div>

        <div className="w-3 h-3 bg-slate-700 flex items-center justify-center text-[7px] text-white shrink-0">
          ▲
        </div>

        <div className="justify-start text-gray-900 text-xs font-semibold font-mono shrink-0">
          {currentTime || '09:52 UTC'}
        </div>
      </div>
    </div>
  )
}
