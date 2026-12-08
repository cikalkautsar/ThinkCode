'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import LoadingScreen from '@/components/LoadingScreen'
import TeacherSidebar, { TEACHER_NAV_ITEMS } from './TeacherSidebar'

export interface TeacherProfile {
  id: string
  full_name: string
  username: string
  email: string
  role: string
  institution: string
  subject: string
}

interface TeacherContextValue {
  profile: TeacherProfile
  setProfile: React.Dispatch<React.SetStateAction<TeacherProfile>>
  initials: string
  currentTime: string
  handleLogout: () => Promise<void>
}

const TeacherContext = createContext<TeacherContextValue | null>(null)

export function useTeacher(): TeacherContextValue {
  const ctx = useContext(TeacherContext)
  if (!ctx) {
    throw new Error('useTeacher harus digunakan di dalam TeacherWorkspaceShell')
  }
  return ctx
}

export default function TeacherWorkspaceShell({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = useMemo(() => createClient(), [])

  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState('')
  const [profile, setProfile] = useState<TeacherProfile>({
    id: '',
    full_name: '',
    username: '',
    email: '',
    role: 'guru',
    institution: '',
    subject: '',
  })

  useEffect(() => {
    function updateClock() {
      const now = new Date()
      const days = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU']
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES']
      const date = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')

      setCurrentTime(
        `${days[now.getDay()]}, ${date} ${months[now.getMonth()]} ${now.getFullYear()} · ${hours}:${minutes} WIB`
      )
    }

    updateClock()
    const timer = window.setInterval(updateClock, 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadTeacherData() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        router.replace('/login')
        return
      }

      const userMeta = user.user_metadata || {}
      const { data: dbProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      const rawRole = (dbProfile?.role || userMeta.role || 'guru').toString().toLowerCase()
      const isStudent = rawRole === 'siswa' || rawRole === 'student'

      if (isStudent) {
        router.replace('/student/dashboard')
        return
      }

      if (!cancelled) {
        setProfile({
          id: user.id,
          full_name: dbProfile?.full_name || userMeta.full_name || userMeta.name || 'Guru Fasilitator',
          username: dbProfile?.username || userMeta.username || user.email?.split('@')[0] || 'guru',
          email: user.email || '',
          role: dbProfile?.role || userMeta.role || 'guru',
          institution: dbProfile?.institution || userMeta.institution || '',
          subject: dbProfile?.subject || userMeta.subject || '',
        })
        setLoading(false)
      }
    }

    loadTeacherData()

    return () => {
      cancelled = true
    }
  }, [router, supabase])

  const initials =
    profile.full_name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'GK'

  async function handleLogout() {
    await supabase.auth.signOut()
    if (typeof window !== 'undefined') {
      window.sessionStorage.clear()
      window.location.href = '/login'
    }
  }

  const activeNav = TEACHER_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  )
  const windowTitle = activeNav?.windowTitle ?? 'THINKCODE — TEACHER WORKSPACE'
  let breadcrumb = activeNav?.breadcrumb ?? 'DESKTOP / GURU'
  if (pathname === '/teacher/class-group/create') {
    breadcrumb = 'DESKTOP / GURU / CLASS & GROUP / KELAS BARU'
  } else if (pathname.startsWith('/teacher/class-group/') && pathname.endsWith('/add-students')) {
    breadcrumb = 'DESKTOP / GURU / CLASS & GROUP / TAMBAH SISWA'
  } else if (pathname.startsWith('/teacher/class-group/')) {
    breadcrumb = 'DESKTOP / GURU / CLASS & GROUP / DETAIL KELAS'
  }

  return (
    <TeacherContext.Provider
      value={{ profile, setProfile, initials, currentTime, handleLogout }}
    >
      {loading && (
        <LoadingScreen
          message="MEMUAT DASHBOARD GURU..."
          subtext="Menyiapkan data kelas dan manajemen investigasi..."
        />
      )}

      <div
        aria-hidden={loading}
        className={`w-full min-h-screen bg-stone-50 flex flex-col justify-between overflow-x-hidden ${
          loading ? 'invisible pointer-events-none' : ''
        }`}
      >
        <div className="w-full flex-1 p-4 sm:p-5 lg:p-6 flex flex-col lg:flex-row gap-5">
          <TeacherSidebar
            institution={profile.institution}
            subject={profile.subject}
          />

          <main className="flex-1 min-w-0 bg-stone-100 rounded shadow-[4px_4px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 flex flex-col overflow-hidden">
            {/* Title bar */}
            <div className="w-full h-8 px-2.5 bg-blue-800 border-b-2 border-gray-900 flex justify-between items-center gap-3 select-none">
              <div className="flex items-center gap-[5px]">
                <div className="w-1.5 h-1.5 opacity-75 bg-white rounded-full" />
                <div className="w-1.5 h-1.5 opacity-75 bg-white rounded-full" />
                <div className="w-1.5 h-1.5 opacity-75 bg-white rounded-full" />
              </div>
              <div className="flex-1 text-white text-xs font-semibold font-mono tracking-wide">
                {windowTitle}
              </div>
              <button
                onClick={handleLogout}
                title="Logout"
                className="w-4 h-4 bg-orange-700 outline outline-[1.5px] outline-offset-[-1.5px] outline-gray-900 flex justify-center items-center text-white text-xs leading-none cursor-pointer hover:bg-orange-600 transition"
              >
                ×
              </button>
            </div>

            {/* Breadcrumb */}
            <div className="w-full h-8 px-4 sm:px-5 bg-stone-200 border-b border-zinc-400 flex justify-between items-center select-none font-mono text-[10px]">
              <span className="text-gray-500 truncate">{breadcrumb}</span>
              <span className="text-blue-800 font-semibold shrink-0 ml-2">
                TEACHER ONLY
              </span>
            </div>

            {/* Info waktu & profil singkat */}
            <div className="w-full px-4 sm:px-6 py-3 border-b border-zinc-400 flex flex-wrap justify-between items-center gap-3">
              <div className="text-gray-500 text-xs font-mono leading-4">
                {currentTime}
              </div>
              <Link
                href="/teacher/profile"
                className="flex items-center gap-2.5 hover:opacity-80 transition"
                title="Buka Profil Guru"
              >
                <div className="w-9 h-9 bg-sky-100 outline outline-1 outline-offset-[-1px] outline-gray-900 flex justify-center items-center font-mono font-semibold text-xs text-blue-800">
                  {initials}
                </div>
                <div className="flex flex-col">
                  <span className="text-gray-900 text-xs font-semibold">
                    {profile.full_name}
                  </span>
                  <span className="text-gray-500 text-[9px] font-mono uppercase">
                    GURU / FASILITATOR
                  </span>
                </div>
              </Link>
            </div>

            {/* Konten halaman aktif */}
            {children}

            {/* Workspace status bar */}
            <div className="mt-auto flex h-7 w-full items-center justify-between border-t border-zinc-400 bg-stone-200 px-3 font-mono text-[9px]">
              <span className="text-gray-500">THINKCODE / TEACHER WORKSPACE · v1.1.1</span>
              <span className="font-semibold text-green-800">● AKSES GURU</span>
            </div>
          </main>
        </div>

        {/* Desktop footer */}
        <footer className="flex min-h-10 w-full items-center justify-between border-t-2 border-gray-900 bg-stone-200 px-3 py-1 select-none">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-stone-100 px-3 py-1 shadow-[1px_1px_0px_0px_rgba(14,26,38,1)] outline outline-2 outline-gray-900">
              <img src="/icons/guru.svg" alt="" className="h-3.5 w-3.5 object-contain" />
              <span className="font-mono text-xs font-semibold text-gray-900">Ruang Guru</span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-orange-700 px-2 py-0.5 font-mono text-[11px] text-white outline outline-1 outline-stone-900 transition hover:bg-orange-600 cursor-pointer"
            >
              Logout
            </button>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px]">
            <span className="hidden font-semibold text-green-800 sm:inline">● WORKSPACE AKTIF</span>
            <span className="hidden font-semibold text-blue-800 md:inline">
              {profile.institution ? profile.institution.toUpperCase() : 'GURU'}
            </span>
            <span className="font-medium text-black">{currentTime.split('·')[1] || 'WIB'}</span>
          </div>
        </footer>
      </div>
    </TeacherContext.Provider>
  )
}
