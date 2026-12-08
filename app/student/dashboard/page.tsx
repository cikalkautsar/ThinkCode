'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import LoadingScreen from '@/components/LoadingScreen'

import DesktopIcon from './components/DesktopIcon'
import RetroWindow from './components/RetroWindow'
import Taskbar from './components/Taskbar'

import CaseWindow from './components/windows/CaseWindow'
import ProfileWindow from './components/windows/ProfileWindow'
import EvidenceWindow from './components/windows/EvidenceWindow'
import DiscussionWindow from './components/windows/DiscussionWindow'
import RecentInvestigationWindow from './components/windows/RecentInvestigationWindow'

export interface StudentProfile {
  id: string
  full_name: string
  username: string
  email: string
  role: string
  institution: string
  subject?: string
  nis?: string
  class_name?: string
  group_name?: string
  onboarding_completed: boolean
}

export type WindowType = 'case01' | 'profile' | 'evidence' | 'discussions' | 'recent'

export default function StudentDashboardPage() {
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<StudentProfile>({
    id: '',
    full_name: '',
    username: '',
    email: '',
    role: 'siswa',
    institution: 'SMKN X BANDUNG',
    onboarding_completed: true,
  })

  // Status jendela OS: terbuka atau minimalkan
  const [openWindows, setOpenWindows] = useState<Record<WindowType, boolean>>({
    case01: true,
    profile: false,
    evidence: false,
    discussions: false,
    recent: false,
  })

  const [minimizedWindows, setMinimizedWindows] = useState<Record<WindowType, boolean>>({
    case01: false,
    profile: false,
    evidence: false,
    discussions: false,
    recent: false,
  })

  // Jendela yang sedang fokus & susunan z-index tumpukan jendela
  const [activeWindow, setActiveWindow] = useState<WindowType>('case01')
  const [zIndexes, setZIndexes] = useState<Record<WindowType, number>>({
    case01: 10,
    profile: 20,
    evidence: 15,
    discussions: 16,
    recent: 12,
  })

  // Jam UTC sesuai Figma
  const [currentTime, setCurrentTime] = useState('')

  // Efek jam UTC
  useEffect(() => {
    function updateClock() {
      const now = new Date()
      const utcHours = String(now.getUTCHours()).padStart(2, '0')
      const utcMinutes = String(now.getUTCMinutes()).padStart(2, '0')
      setCurrentTime(`${utcHours}:${utcMinutes} UTC`)
    }

    updateClock()
    const timer = setInterval(updateClock, 1000)
    return () => clearInterval(timer)
  }, [])

  // Autentikasi dan muat profil siswa
  useEffect(() => {
    async function loadUser() {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        router.push('/login')
        return
      }

      const { data: dbProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      const userMeta = user.user_metadata || {}
      const rawRole = (dbProfile?.role || userMeta.role || 'siswa').toString().toLowerCase()
      const isGuru = rawRole === 'guru' || rawRole === 'facilitator' || rawRole === 'teacher'

      if (isGuru) {
        router.replace('/teacher/dashboard')
        return
      }

      const onboardingCompleted = Boolean(dbProfile?.onboarding_completed || userMeta.onboarding_completed)
      if (!onboardingCompleted) {
        router.replace('/onboarding/student')
        return
      }

      setProfile({
        id: user.id,
        full_name: dbProfile?.full_name || userMeta.full_name || userMeta.name || 'Mavin Agrapraja',
        username: dbProfile?.username || userMeta.username || user.email?.split('@')[0] || 'Mavinmuffin',
        email: user.email || '',
        role: 'siswa',
        institution: dbProfile?.institution || userMeta.institution || 'SMKN X BANDUNG',
        subject: dbProfile?.subject || userMeta.subject || '',
        nis: dbProfile?.nis || userMeta.nis || '2306115',
        class_name: dbProfile?.class_name || userMeta.class_name || 'XI-PPLG 1',
        group_name: dbProfile?.group_name || userMeta.group_name || '',
        onboarding_completed: true,
      })

      setLoading(false)
    }

    loadUser()
  }, [router, supabase])

  // Fungsi Manajemen Jendela Retro OS
  function bringToFront(w: WindowType) {
    setActiveWindow(w)
    setZIndexes((prev) => {
      const highest = Math.max(...Object.values(prev))
      return { ...prev, [w]: highest + 1 }
    })
  }

  function toggleWindow(w: WindowType) {
    if (!openWindows[w]) {
      setOpenWindows((prev) => ({ ...prev, [w]: true }))
      setMinimizedWindows((prev) => ({ ...prev, [w]: false }))
      bringToFront(w)
    } else if (minimizedWindows[w]) {
      setMinimizedWindows((prev) => ({ ...prev, [w]: false }))
      bringToFront(w)
    } else if (activeWindow === w) {
      setMinimizedWindows((prev) => ({ ...prev, [w]: true }))
    } else {
      bringToFront(w)
    }
  }

  function closeWindow(w: WindowType) {
    setOpenWindows((prev) => ({ ...prev, [w]: false }))
    setMinimizedWindows((prev) => ({ ...prev, [w]: false }))
  }

  function minimizeWindow(w: WindowType) {
    setMinimizedWindows((prev) => ({ ...prev, [w]: true }))
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    if (typeof window !== 'undefined') {
      window.sessionStorage.clear()
      window.location.href = '/login'
    }
  }

  if (loading) {
    return (
      <LoadingScreen
        message="MEMUAT ThinkCode (STUDENT DASHBOARD)..."
        subtext="Menghubungkan ke sesi investigasi siswa..."
      />
    )
  }

  return (
    <div className="w-full h-screen min-h-screen relative overflow-hidden bg-stone-900 bg-[url('/background.jpg')] bg-cover bg-center select-none font-sans">
      
      {/* ============================================================ */}
      {/* 1. SHORTCUT IKON DESKTOP (Posisi Sisi Kiri)                  */}
      {/* ============================================================ */}
      <div className="w-48 left-[44px] top-[58px] absolute inline-flex flex-col justify-start items-start gap-7 z-10">
        <DesktopIcon
          iconSrc="/folder.png"
          label="Cases"
          active={openWindows.case01 && !minimizedWindows.case01}
          onClick={() => toggleWindow('case01')}
        />
        <DesktopIcon
          iconSrc="/recent-investigation.png"
          label="Recent Investigation"
          active={openWindows.recent && !minimizedWindows.recent}
          onClick={() => toggleWindow('recent')}
        />
        <DesktopIcon
          iconSrc="/evidence.png"
          label="Evidence"
          active={openWindows.evidence && !minimizedWindows.evidence}
          onClick={() => toggleWindow('evidence')}
        />
        <DesktopIcon
          iconSrc="/discuss.png"
          label="Discussions"
          active={openWindows.discussions && !minimizedWindows.discussions}
          onClick={() => toggleWindow('discussions')}
        />
      </div>

      {/* ============================================================ */}
      {/* 2. SISTEM JENDELA RETRO (Window Stacking & Z-Index)           */}
      {/* ============================================================ */}

      {/* Jendela Kasus [01] */}
      <RetroWindow
        title="KASUS [01] — Investigasi Kerentanan Autentikasi"
        isOpen={openWindows.case01}
        isMinimized={minimizedWindows.case01}
        zIndex={zIndexes.case01}
        initialPosition={{ x: 280, y: 40 }}
        onClose={() => closeWindow('case01')}
        onMinimize={() => minimizeWindow('case01')}
        onFocus={() => bringToFront('case01')}
        className="w-[calc(100vw-24px)] sm:w-[860px] max-w-[880px]"
      >
        <CaseWindow
          studentName={profile.full_name}
          institution={profile.institution}
          onOpenEvidence={() => toggleWindow('evidence')}
          onOpenDiscussions={() => toggleWindow('discussions')}
        />
      </RetroWindow>

      {/* Jendela Profil Agen */}
      <RetroWindow
        title="PROFIL AGEN — student_profile.exe"
        isOpen={openWindows.profile}
        isMinimized={minimizedWindows.profile}
        zIndex={zIndexes.profile}
        initialPosition={{ x: 251, y: 58 }}
        onClose={() => closeWindow('profile')}
        onMinimize={() => minimizeWindow('profile')}
        onFocus={() => bringToFront('profile')}
        className="w-[calc(100vw-24px)] lg:w-[1110px] max-w-[1110px]"
        showFooter={false}
      >
        <ProfileWindow
          profile={profile}
          onUpdateProfile={(updated) => setProfile((prev) => ({ ...prev, ...updated }))}
          onClose={() => closeWindow('profile')}
          onLogout={handleLogout}
        />
      </RetroWindow>

      {/* Jendela Ruang Bukti (Evidence Locker) */}
      <RetroWindow
        title="RUANG BUKTI DIGITAL — Evidence Locker"
        isOpen={openWindows.evidence}
        isMinimized={minimizedWindows.evidence}
        zIndex={zIndexes.evidence}
        initialPosition={{ x: 310, y: 85 }}
        onClose={() => closeWindow('evidence')}
        onMinimize={() => minimizeWindow('evidence')}
        onFocus={() => bringToFront('evidence')}
        className="w-[calc(100vw-24px)] sm:w-[580px] max-w-[620px]"
      >
        <EvidenceWindow />
      </RetroWindow>

      {/* Jendela Forum Diskusi (Team Discussions) */}
      <RetroWindow
        title="FORUM DISKUSI — Tim Investigasi Alfa"
        isOpen={openWindows.discussions}
        isMinimized={minimizedWindows.discussions}
        zIndex={zIndexes.discussions}
        initialPosition={{ x: 340, y: 105 }}
        onClose={() => closeWindow('discussions')}
        onMinimize={() => minimizeWindow('discussions')}
        onFocus={() => bringToFront('discussions')}
        className="w-[calc(100vw-24px)] sm:w-[520px] max-w-[540px]"
      >
        <DiscussionWindow studentName={profile.full_name} />
      </RetroWindow>

      {/* Jendela Riwayat Kasus (Recent Investigation) */}
      <RetroWindow
        title="RIWAYAT KASUS — Catatan Investigasi Sebelumnya"
        isOpen={openWindows.recent}
        isMinimized={minimizedWindows.recent}
        zIndex={zIndexes.recent}
        initialPosition={{ x: 350, y: 125 }}
        onClose={() => closeWindow('recent')}
        onMinimize={() => minimizeWindow('recent')}
        onFocus={() => bringToFront('recent')}
        className="w-[calc(100vw-24px)] sm:w-[560px] max-w-[580px]"
      >
        <RecentInvestigationWindow />
      </RetroWindow>

      {/* ============================================================ */}
      {/* 3. TASKBAR BAWAH                                             */}
      {/* ============================================================ */}
      <Taskbar
        openWindows={openWindows}
        minimizedWindows={minimizedWindows}
        activeWindow={activeWindow}
        institution={profile.institution}
        currentTime={currentTime}
        onToggleWindow={toggleWindow}
      />
    </div>
  )
}
