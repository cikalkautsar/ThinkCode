'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export interface TeacherNavItem {
  label: string
  href: string
  icon: string
  breadcrumb: string
  windowTitle: string
}

export const TEACHER_NAV_ITEMS: TeacherNavItem[] = [
  {
    label: 'Dashboard',
    href: '/teacher/dashboard',
    icon: '/icons/Teacher/dashboard.svg',
    breadcrumb: 'DESKTOP / GURU / DASHBOARD',
    windowTitle: 'THINKCODE — TEACHER DASHBOARD',
  },
  {
    label: 'Case Management',
    href: '/teacher/case-management',
    icon: '/icons/Teacher/case-management.svg',
    breadcrumb: 'DESKTOP / GURU / CASE MANAGEMENT',
    windowTitle: 'THINKCODE — CASE MANAGEMENT',
  },
  {
    label: 'Class & Group',
    href: '/teacher/class-group',
    icon: '/icons/Teacher/class-group.svg',
    breadcrumb: 'DESKTOP / GURU / CLASS & GROUP',
    windowTitle: 'THINKCODE — CLASS & GROUP',
  },
  {
    label: 'Role Assignment',
    href: '/teacher/role-management',
    icon: '/icons/Teacher/role.svg',
    breadcrumb: 'DESKTOP / GURU / ROLE ASSIGNMENT',
    windowTitle: 'THINKCODE — ROLE ASSIGNMENT',
  },
  {
    label: 'Leaderboard',
    href: '/teacher/leaderboard',
    icon: '/icons/Teacher/leaderboard.svg',
    breadcrumb: 'DESKTOP / GURU / LEADERBOARD',
    windowTitle: 'THINKCODE — LEADERBOARD',
  },
  {
    label: 'Results & Analytics',
    href: '/teacher/analytics',
    icon: '/icons/Teacher/analytic.svg',
    breadcrumb: 'DESKTOP / GURU / RESULTS & ANALYTICS',
    windowTitle: 'THINKCODE — RESULTS & ANALYTICS',
  },
  {
    label: 'Student Reflections',
    href: '/teacher/reflections',
    icon: '/icons/Teacher/reflection.svg',
    breadcrumb: 'DESKTOP / GURU / STUDENT REFLECTIONS',
    windowTitle: 'THINKCODE — STUDENT REFLECTIONS',
  },
  {
    label: 'Admin Profile',
    href: '/teacher/profile',
    icon: '/icons/Teacher/admin-profile.svg',
    breadcrumb: 'DESKTOP / GURU / ADMIN PROFILE',
    windowTitle: 'THINKCODE — ADMIN PROFILE',
  },
]

interface TeacherSidebarProps {
  institution: string
  subject: string
}

export default function TeacherSidebar({ institution, subject }: TeacherSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="w-full lg:w-48 shrink-0 flex flex-col justify-start items-start gap-5">
      <Link href="/" className="block">
        <img
          className="w-44 h-auto object-contain cursor-pointer drop-shadow-sm"
          src="/logo.png"
          alt="ThinkCode Logo"
        />
      </Link>

      <div className="px-2 py-[3px] bg-sky-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 inline-flex">
        <span className="text-gray-500 text-[10px] font-semibold font-mono tracking-wide">
          GURU / FACILITATOR
        </span>
      </div>

      <nav className="w-full flex flex-col gap-2">
        {TEACHER_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`w-full min-h-11 p-2.5 rounded-sm inline-flex items-center gap-2.5 select-none transition ${
                isActive
                  ? 'bg-sky-100 outline outline-2 outline-offset-[-2px] outline-gray-900 shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)]'
                  : 'bg-stone-100 hover:bg-stone-200/70 outline outline-1 outline-offset-[-1px] outline-zinc-400'
              }`}
            >
              <img
                src={item.icon}
                alt={item.label}
                className="w-4 h-4 object-contain shrink-0"
              />
              <span
                className={`flex-1 text-xs ${
                  isActive ? 'text-blue-800 font-semibold' : 'text-gray-900 font-normal'
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="w-full p-3 bg-stone-200 outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-1.5 font-mono">
        <div className="text-gray-900 text-xs font-semibold leading-4">
          {institution ? institution.toUpperCase() : 'INSTITUSI BELUM DIATUR'}
        </div>
        <div className="text-gray-500 text-[11px] leading-4">
          {subject ? `${subject} · 2026/2027` : 'Mapel: Belum diatur'}
        </div>
        <div className="text-gray-500 text-[10px] leading-4 font-sans">
          Akses pengelolaan guru. Bukan tampilan siswa.
        </div>
      </div>
    </aside>
  )
}
