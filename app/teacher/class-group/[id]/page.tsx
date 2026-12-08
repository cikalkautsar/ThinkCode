'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useTeacher } from '../../components/TeacherWorkspaceShell'

interface ClassDetail {
  id: string
  name: string
  term: string | null
  join_code: string
  is_active: boolean
}

interface StudentRow {
  id: string
  full_name: string
  nis: string
  email?: string
  source: 'registered' | 'pending'
}

const steps = [
  { num: '01.', label: 'Informasi kelas', active: false },
  { num: '02', label: 'Tambahkan siswa', active: true },
  { num: '03', label: 'Pilih Student Plus', active: false },
  { num: '04', label: 'Selesai', active: false },
]

function ClassDetailContent() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const classId = params?.id || ''
  const justCreated = searchParams.get('created') === '1'
  const addedCount = searchParams.get('added')

  const supabase = useMemo(() => createClient(), [])
  const { profile } = useTeacher()

  const [classInfo, setClassInfo] = useState<ClassDetail | null>(null)
  const [students, setStudents] = useState<StudentRow[]>([])
  const [groupCount, setGroupCount] = useState(0)
  const [sessionCount, setSessionCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!classId || !profile.id) return

    let cancelled = false

    async function loadDetail() {
      setLoading(true)
      try {
        // 1. Ambil detail kelas
        const { data: cls } = await supabase
          .from('classes')
          .select('id, name, term, join_code, is_active')
          .eq('id', classId)
          .maybeSingle()

        if (!cancelled && cls) {
          setClassInfo(cls)
        }

        // 2. Ambil anggota terdaftar dari class_members + profiles
        const { data: memberRows } = await supabase
          .from('class_members')
          .select('student_id, profiles(id, full_name, nis, email)')
          .eq('class_id', classId)

        const registeredStudents: StudentRow[] = []
        if (memberRows) {
          for (const row of memberRows) {
            const p = row.profiles as unknown as {
              id?: string
              full_name?: string
              nis?: string
              email?: string
            } | null
            if (p) {
              registeredStudents.push({
                id: p.id || row.student_id,
                full_name: p.full_name || 'Siswa',
                nis: p.nis || '-',
                email: p.email,
                source: 'registered',
              })
            }
          }
        }

        // 3. Gabungkan daftar siswa pending (yang diimpor sebelum siswa mendaftar) dari localStorage jika ada
        let pendingStudents: StudentRow[] = []
        try {
          const raw = window.localStorage.getItem(`thinkcode_pending_students_${classId}`)
          if (raw) {
            const parsed = JSON.parse(raw) as Array<{ full_name: string; nis: string }>
            const registeredNis = new Set(registeredStudents.map((s) => s.nis))
            pendingStudents = parsed
              .filter((s) => !registeredNis.has(s.nis))
              .map((s, idx) => ({
                id: `pending-${s.nis}-${idx}`,
                full_name: s.full_name,
                nis: s.nis,
                source: 'pending' as const,
              }))
          }
        } catch {
          pendingStudents = []
        }

        // 4. Hitung sesi pada kelas ini
        const { data: sessionRows } = await supabase
          .from('sessions')
          .select('id')
          .eq('class_id', classId)

        if (!cancelled) {
          setStudents([...registeredStudents, ...pendingStudents])
          setSessionCount(sessionRows?.length ?? 0)
          setGroupCount(0)
        }
      } catch {
        // Biarkan state default jika tabel belum tersedia
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadDetail()

    return () => {
      cancelled = true
    }
  }, [classId, profile.id, supabase])

  async function handleCopyCode() {
    if (!classInfo?.join_code) return
    try {
      await navigator.clipboard.writeText(classInfo.join_code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[420px]">
        <p className="font-mono text-xs text-gray-500">MEMUAT DETAIL KELAS...</p>
      </div>
    )
  }

  if (!classInfo) {
    return (
      <div className="p-6 flex flex-col items-start gap-4">
        <div className="p-4 bg-white border border-zinc-300 rounded-sm w-full">
          <h1 className="text-lg font-semibold text-gray-900">Kelas tidak ditemukan</h1>
          <p className="text-xs text-gray-500 mt-1">
            Pastikan kelas masih aktif dan dimiliki oleh akun guru Anda.
          </p>
        </div>
        <Link
          href="/teacher/class-group"
          className="h-9 px-4 bg-white hover:bg-stone-100 rounded-sm outline outline-1 outline-gray-900 text-xs font-semibold text-gray-900 inline-flex items-center"
        >
          ← Kembali ke daftar kelas
        </Link>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-blue-800 text-[10px] font-mono font-semibold tracking-wide uppercase">
            CLASS &amp; GROUP / DETAIL KELAS
          </span>
          <h1 className="text-gray-900 text-2xl sm:text-[28px] font-semibold leading-tight">
            {classInfo.name}
          </h1>
          <p className="text-gray-500 text-xs sm:text-[13px] leading-5">
            {classInfo.term || '2026/2027'} · {profile.institution || 'ThinkCode'} ·{' '}
            {students.length} siswa / {groupCount} kelompok.
          </p>
        </div>

        <Link
          href="/teacher/class-group"
          className="h-9 px-3.5 bg-white hover:bg-stone-100 rounded-sm outline outline-1 outline-gray-900 text-gray-900 text-xs font-semibold inline-flex items-center self-start sm:self-end transition"
        >
          ← Semua kelas
        </Link>
      </div>

      {/* Stepper Bar */}
      <div className="w-full px-5 py-4 bg-white rounded-sm border border-zinc-300 grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-[13px]">
        {steps.map((step) => (
          <div
            key={step.num}
            className={`flex items-center gap-2.5 ${
              step.active ? 'text-blue-800 font-semibold' : 'text-gray-500 font-normal'
            }`}
          >
            <span>{step.num}</span>
            <span>{step.label}</span>
          </div>
        ))}
      </div>

      {/* Success Banner */}
      {(justCreated || addedCount) && (
        <div className="w-full px-4 py-3.5 bg-emerald-50 rounded-sm border border-zinc-300 text-emerald-800 text-sm font-semibold">
          {addedCount
            ? `✓ ${addedCount} siswa berhasil ditambahkan ke daftar kelas ${classInfo.name}.`
            : '✓ Kelas berhasil dibuat. Selanjutnya, tambahkan siswa ke kelas Anda.'}
        </div>
      )}

      {/* Card Informasi Kelas */}
      <div className="w-full bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-gray-900 text-lg font-semibold">Informasi kelas</h2>
          <p className="text-gray-900 text-sm">
            Guru pengampu: {profile.full_name || 'Guru Pengampu'}
          </p>
          <p className="text-gray-500 text-[13px]">
            {classInfo.term || '2026/2027'} ·{' '}
            {sessionCount === 0 ? 'Belum ada sesi pembelajaran' : `${sessionCount} sesi pembelajaran`}
          </p>
        </div>

        <div className="flex flex-col md:items-end gap-2.5 shrink-0">
          <div className="text-blue-800 text-[15px] font-mono font-semibold">
            KODE KELAS · {classInfo.join_code}
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="h-10 px-6 bg-white hover:bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm font-semibold cursor-pointer transition self-start md:self-end"
          >
            {copied ? 'Kode tersalin!' : 'Salin kode'}
          </button>
        </div>
      </div>

      {/* Daftar Siswa & Kelompok */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.85fr_1fr] gap-5 items-stretch">
        {/* Card Daftar Siswa */}
        <div className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-gray-900 text-lg font-semibold">Daftar siswa</h2>
            {students.length > 0 && (
              <Link
                href={`/teacher/class-group/${classInfo.id}/add-students`}
                className="h-9 px-4 bg-blue-800 hover:bg-blue-700 rounded-sm outline outline-1 outline-gray-900 text-white text-xs font-semibold inline-flex items-center transition"
              >
                + Tambah siswa
              </Link>
            )}
          </div>

          {students.length === 0 ? (
            <div className="flex-1 min-h-[230px] flex flex-col items-center justify-center text-center py-8 px-4">
              <h3 className="text-gray-900 text-2xl font-semibold">
                Belum ada siswa di kelas ini
              </h3>
              <p className="mt-2 text-gray-500 text-sm max-w-md">
                Bagikan kode <span className="font-mono font-semibold text-blue-800">{classInfo.join_code}</span> atau tambahkan daftar siswa Anda.
              </p>
              <Link
                href={`/teacher/class-group/${classInfo.id}/add-students`}
                className="mt-6 h-10 px-8 bg-blue-800 hover:bg-blue-700 active:translate-y-0.5 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-white text-sm font-semibold inline-flex items-center justify-center transition"
              >
                + Tambah siswa
              </Link>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-zinc-300 bg-stone-100 font-mono text-[10px] uppercase text-gray-500">
                    <th className="px-3 py-2.5 font-semibold">Nama Lengkap</th>
                    <th className="px-3 py-2.5 font-semibold">NIS</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-zinc-200 last:border-0">
                      <td className="px-3 py-2.5 text-gray-900 font-medium">
                        {student.full_name}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-gray-600">{student.nis}</td>
                      <td className="px-3 py-2.5">
                        {student.source === 'registered' ? (
                          <span className="text-emerald-700 font-medium">✓ Terdaftar</span>
                        ) : (
                          <span className="text-amber-700 font-medium">Menunggu akun siswa</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Card Kelompok */}
        <div className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-gray-900 text-lg font-semibold">Kelompok</h2>
            <h3 className="mt-5 text-gray-900 text-xl font-semibold">
              Belum ada kelompok
            </h3>
            <p className="mt-2 text-gray-500 text-sm leading-5">
              Tambahkan siswa terlebih dahulu, lalu tentukan jumlah dan pembagian kelompok.
            </p>
          </div>

          <button
            type="button"
            disabled={students.length === 0}
            className={`w-full h-10 rounded-sm outline outline-1 outline-offset-[-1px] text-sm font-semibold transition ${
              students.length > 0
                ? 'bg-blue-800 hover:bg-blue-700 outline-gray-900 text-white cursor-pointer'
                : 'bg-stone-100 outline-zinc-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Atur kelompok
          </button>
        </div>
      </div>

      {/* Card Riwayat Sesi */}
      <div className="w-full bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-gray-900 text-lg font-semibold">Riwayat sesi</h2>
          <p className="text-gray-500 text-sm">
            Belum ada sesi. Lengkapi siswa dan kelompok untuk memulai pembelajaran.
          </p>
        </div>

        <button
          type="button"
          disabled={students.length === 0 || groupCount === 0}
          className="h-10 px-8 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 text-gray-500 text-sm font-semibold shrink-0 cursor-not-allowed"
        >
          Buat sesi
        </button>
      </div>
    </div>
  )
}

export default function ClassDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 flex items-center justify-center min-h-[420px]">
          <p className="font-mono text-xs text-gray-500">MEMUAT DETAIL KELAS...</p>
        </div>
      }
    >
      <ClassDetailContent />
    </Suspense>
  )
}
