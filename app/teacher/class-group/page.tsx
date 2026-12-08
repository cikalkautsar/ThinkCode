'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { useTeacher } from '../components/TeacherWorkspaceShell'

interface ClassRecord {
  id: string
  name: string
  term: string | null
  join_code: string
  is_active: boolean
  created_at: string
  member_count: number
}

const onboardingSteps = [
  {
    step: '01',
    title: 'Buat kelas',
    description: 'Isi nama kelas dan informasi pelajaran.',
  },
  {
    step: '02',
    title: 'Undang siswa',
    description: 'Tambahkan manual, impor, atau bagikan kode.',
  },
  {
    step: '03',
    title: 'Atur kelompok',
    description: 'Tentukan jumlah dan pembagian anggota.',
  },
]

export default function TeacherClassGroupPage() {
  const supabase = useMemo(() => createClient(), [])
  const { profile } = useTeacher()

  const [classes, setClasses] = useState<ClassRecord[]>([])
  const [fetchingClasses, setFetchingClasses] = useState(true)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    if (!profile.id) return

    let cancelled = false

    async function loadClasses() {
      setFetchingClasses(true)
      try {
        const { data, error } = await supabase
          .from('classes')
          .select('id, name, term, join_code, is_active, created_at, class_members(count)')
          .eq('teacher_id', profile.id)
          .order('created_at', { ascending: false })

        if (error) {
          if (!cancelled) setClasses([])
          return
        }

        if (!cancelled && data) {
          const mapped: ClassRecord[] = data.map((row) => {
            const membersRelation = row.class_members as Array<{ count?: number }> | null
            return {
              id: row.id,
              name: row.name,
              term: row.term,
              join_code: row.join_code,
              is_active: row.is_active,
              created_at: row.created_at,
              member_count: membersRelation?.[0]?.count ?? 0,
            }
          })
          setClasses(mapped)
        }
      } catch {
        if (!cancelled) setClasses([])
      } finally {
        if (!cancelled) setFetchingClasses(false)
      }
    }

    loadClasses()

    return () => {
      cancelled = true
    }
  }, [profile.id, supabase])

  const totalStudents = classes.reduce((acc, item) => acc + item.member_count, 0)
  const formattedClassCount = String(classes.length).padStart(2, '0')
  const formattedStudentCount = String(totalStudents).padStart(2, '0')

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      window.setTimeout(() => setCopiedCode(null), 2000)
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-blue-800 text-[10px] font-mono font-semibold tracking-wide uppercase">
            CLASS &amp; GROUP / {classes.length === 0 ? 'MULAI DARI SINI' : 'SEMUA KELAS'}
          </span>
          <h1 className="text-gray-900 text-2xl sm:text-[28px] font-semibold leading-tight">
            Class &amp; Group
          </h1>
          <p className="text-gray-500 text-xs sm:text-[13px] leading-5">
            Kelola kelas, siswa, dan kelompok belajar Anda.
          </p>
        </div>

        <Link
          href="/teacher/class-group/create"
          className="h-10 px-5 bg-blue-800 hover:bg-blue-700 active:translate-y-0.5 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-white text-sm font-semibold inline-flex items-center justify-center transition shrink-0 self-start sm:self-center"
        >
          + Buat kelas
        </Link>
      </div>

      {/* Summary Bar */}
      <div className="w-full min-h-[68px] px-5 py-4 bg-white rounded-sm border border-zinc-300 grid grid-cols-1 sm:grid-cols-3 items-center gap-3 font-mono">
        <div className="flex items-center gap-3 text-[15px] font-semibold text-gray-900">
          <span>{formattedClassCount}</span>
          <span>KELAS</span>
        </div>
        <div className="flex items-center gap-3 text-[15px] font-semibold text-gray-500">
          <span>{formattedStudentCount}</span>
          <span>SISWA</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-500 sm:justify-end">
          <span>2026/2027</span>
          <span>TAHUN AJARAN</span>
        </div>
      </div>

      {/* Main Content: Empty State atau Daftar Kelas */}
      {fetchingClasses ? (
        <div className="w-full min-h-[320px] bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 flex items-center justify-center p-8">
          <p className="font-mono text-xs text-gray-500">MEMUAT DAFTAR KELAS...</p>
        </div>
      ) : classes.length === 0 ? (
        <div className="w-full min-h-[380px] bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 px-6 py-14 sm:py-20 flex flex-col items-center justify-center text-center">
          <h2 className="text-gray-900 text-2xl sm:text-[28px] font-semibold leading-snug max-w-2xl">
            Kelas pertama Anda dimulai di sini.
          </h2>
          <p className="mt-3 text-gray-500 text-sm sm:text-base leading-relaxed max-w-xl">
            Buat ruang belajar untuk mengundang siswa, membagi kelompok, dan menjalankan sesi pemecahan kasus bersama.
          </p>
          <Link
            href="/teacher/class-group/create"
            className="mt-7 h-10 px-6 bg-blue-800 hover:bg-blue-700 active:translate-y-0.5 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-white text-sm font-semibold inline-flex items-center justify-center transition"
          >
            + Buat kelas pertama
          </Link>
          <p className="mt-5 text-gray-500 text-xs sm:text-[13px]">
            Belum perlu menambahkan siswa sekarang. Anda bisa melakukannya nanti.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <article
              key={cls.id}
              className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col justify-between gap-4 hover:outline-gray-900 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] font-semibold text-blue-800 uppercase">
                    {cls.term || '2026/2027'}
                  </span>
                  <Link href={`/teacher/class-group/${cls.id}`} className="block group">
                    <h3 className="mt-1 text-lg font-semibold text-gray-900 group-hover:text-blue-800 group-hover:underline transition">
                      {cls.name}
                    </h3>
                  </Link>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-sm font-mono text-[10px] font-semibold outline outline-1 outline-offset-[-1px] ${
                    cls.is_active
                      ? 'bg-emerald-50 text-emerald-800 outline-emerald-700'
                      : 'bg-stone-200 text-gray-600 outline-zinc-400'
                  }`}
                >
                  {cls.is_active ? 'AKTIF' : 'NONAKTIF'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Kode:</span>
                  <code className="px-2 py-0.5 bg-sky-50 border border-zinc-300 font-mono font-bold text-blue-800">
                    {cls.join_code}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(cls.join_code)}
                    className="text-[11px] font-mono text-gray-600 hover:text-blue-800 underline cursor-pointer"
                  >
                    {copiedCode === cls.join_code ? 'Tersalin!' : 'Salin'}
                  </button>
                </div>
                <span className="font-mono text-gray-600 font-semibold">
                  {cls.member_count} siswa
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 3 Step Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {onboardingSteps.map((item) => (
          <div
            key={item.step}
            className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col gap-2"
          >
            <div className="text-gray-900 text-base font-semibold leading-snug flex items-center gap-2.5">
              <span className="font-mono text-sm text-gray-900">{item.step}</span>
              <span>{item.title}</span>
            </div>
            <p className="text-gray-500 text-sm leading-5">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      {/* Bottom Notice Banner */}
      <div className="w-full px-4 py-3.5 bg-sky-50 rounded-sm border border-zinc-300 text-blue-800 text-xs sm:text-[13px] leading-5">
        Khusus guru / fasilitator · Data kelas hanya dapat dikelola oleh guru pengampu.
      </div>
    </div>
  )
}
