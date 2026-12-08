'use client'

import React, { useState, useEffect, useRef } from 'react'

interface Position {
  x: number
  y: number
}

interface RetroWindowProps {
  /** Judul di bilah atas jendela */
  title: string
  /** Apakah jendela sedang terbuka */
  isOpen: boolean
  /** Apakah jendela sedang diminimalkan ke taskbar */
  isMinimized: boolean
  /** Nilai z-index untuk kontrol tumpukan jendela (stacking) */
  zIndex: number
  /** Posisi awal jendela { x, y } dalam pixel */
  initialPosition?: Position
  /** Callback saat tombol close (✕) diklik */
  onClose: () => void
  /** Callback saat tombol minimize (_) diklik */
  onMinimize: () => void
  /** Callback saat jendela diklik (untuk membawa ke depan) */
  onFocus: () => void
  /** Custom class untuk ukuran lebar/tinggi jendela */
  className?: string
  /** Keterangan footer kiri */
  footerLeft?: string
  /** Keterangan footer kanan */
  footerRight?: string
  /** Apakah menampilkan footer bar bawah (default: true) */
  showFooter?: boolean
  /** Konten isi jendela */
  children: React.ReactNode
}

export default function RetroWindow({
  title,
  isOpen,
  isMinimized,
  zIndex,
  initialPosition = { x: 280, y: 50 },
  onClose,
  onMinimize,
  onFocus,
  className = '',
  footerLeft = 'THINKCODE OS · AGENT TERMINAL',
  footerRight = 'STATUS: ONLINE SYNC',
  showFooter = true,
  children,
}: RetroWindowProps) {
  const [position, setPosition] = useState<Position>(initialPosition)
  const [isDragging, setIsDragging] = useState(false)

  const dragStartRef = useRef<{
    startX: number
    startY: number
    initialX: number
    initialY: number
  }>({
    startX: 0,
    startY: 0,
    initialX: initialPosition.x,
    initialY: initialPosition.y,
  })

  // Sesuaikan posisi jika dibuka di layar HP / mobile
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setPosition({ x: 12, y: 16 })
    }
  }, [])

  // Mulai drag saat klik pada title bar
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return // Hanya klik kiri
    if ((e.target as HTMLElement).closest('button')) return // Abaikan jika klik tombol kontrol

    onFocus()
    setIsDragging(true)

    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }

  // Geser posisi jendela saat kursor bergerak
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return

    const deltaX = e.clientX - dragStartRef.current.startX
    const deltaY = e.clientY - dragStartRef.current.startY

    const maxX = typeof window !== 'undefined' ? window.innerWidth - 80 : 1200
    const maxY = typeof window !== 'undefined' ? window.innerHeight - 90 : 800

    const newX = Math.max(0, Math.min(maxX, dragStartRef.current.initialX + deltaX))
    const newY = Math.max(0, Math.min(maxY, dragStartRef.current.initialY + deltaY))

    setPosition({ x: newX, y: newY })
  }

  // Selesai drag
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false)
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch {}
    }
  }

  if (!isOpen || isMinimized) return null

  return (
    <div
      onClick={onFocus}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        zIndex,
      }}
      className={`fixed top-0 left-0 bg-stone-100 shadow-[6px_6px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 rounded-sm flex flex-col overflow-hidden max-h-[calc(100vh-80px)] select-none transition-shadow ${
        isDragging ? 'shadow-[10px_10px_0px_0px_rgba(14,26,38,0.85)] opacity-95' : ''
      } ${className}`}
    >
      {/* Retro OS Titlebar (Bisa di-drag geser) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`h-8 px-3 bg-blue-800 border-b-2 border-gray-900 flex justify-between items-center select-none shrink-0 touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        title="Klik dan tahan untuk menggeser jendela"
      >
        <div className="flex items-center gap-2 overflow-hidden mr-2 pointer-events-none">
          <div className="w-2 h-2 opacity-80 bg-white rounded-full shrink-0" />
          <div className="w-2 h-2 opacity-80 bg-white rounded-full shrink-0" />
          <div className="w-2 h-2 opacity-80 bg-white rounded-full shrink-0" />
          <span className="text-white text-xs font-semibold font-mono tracking-wide truncate">
            {title}
          </span>
        </div>

        {/* Window Control Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onMinimize()
            }}
            className="w-5 h-5 bg-stone-200 hover:bg-stone-300 outline outline-1 outline-offset-[-1px] outline-gray-900 flex justify-center items-center text-gray-900 text-xs font-mono font-bold leading-none cursor-pointer active:translate-y-0.5"
            title="Minimize"
          >
            _
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            className="w-5 h-5 bg-orange-700 hover:bg-orange-600 outline outline-1 outline-offset-[-1px] outline-gray-900 flex justify-center items-center text-white text-xs leading-none cursor-pointer active:translate-y-0.5"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Window Body (Scrollable) */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>

      {/* Window Footer Bar */}
      {showFooter && (
        <div className="h-7 px-3 bg-stone-200 border-t border-zinc-400 flex justify-between items-center font-mono text-[10px] text-gray-600 shrink-0">
          <div>{footerLeft}</div>
          <div>{footerRight}</div>
        </div>
      )}
    </div>
  )
}
