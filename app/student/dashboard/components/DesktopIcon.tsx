'use client'

interface DesktopIconProps {
  /** Sumber gambar ikon (misal: "/folder.png") */
  iconSrc: string
  /** Nama label shortcut (misal: "Cases") */
  label: string
  /** Callback saat shortcut diklik */
  onClick: () => void
  /** Apakah ikon sedang dalam status aktif/terbuka */
  active?: boolean
}

export default function DesktopIcon({
  iconSrc,
  label,
  onClick,
  active = false,
}: DesktopIconProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-48 p-1.5 flex flex-col justify-center items-center group cursor-pointer rounded transition-all text-left focus:outline-none focus:ring-1 focus:ring-cyan-300 active:scale-95 ${
        active ? 'bg-white/15 ring-1 ring-cyan-300/60' : 'hover:bg-white/10'
      }`}
    >
      <img
        className="w-20 h-20 object-contain drop-shadow-md group-hover:scale-105 transition-transform"
        src={iconSrc}
        alt={label}
      />
      <div className="w-48 text-center text-white text-xl font-semibold font-sans [text-shadow:_0px_4px_4px_rgb(0_0_0_/_0.25)] group-hover:text-cyan-200 truncate px-1">
        {label}
      </div>
    </button>
  )
}
