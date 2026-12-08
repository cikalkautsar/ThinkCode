'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useTeacher } from '../../components/TeacherWorkspaceShell'

const steps = [
  { num: '01', label: 'Informasi kelas', active: true },
  { num: '02', label: 'Tambahkan siswa', active: false },
  { num: '03', label: 'Atur kelompok', active: false },
  { num: '04', label: 'Siap digunakan', active: false },
]

const gradeOptions = ['Kelas X', 'Kelas XI', 'Kelas XII']
const schoolYearOptions = ['2025/2026', '2026/2027', '2027/2028']

export default function CreateClassPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const { profile } = useTeacher()

  const [className, setClassName] = useState('')
  const [gradeLevel, setGradeLevel] = useState('Kelas XI')
  const [schoolYear, setSchoolYear] = useState('2026/2027')
  const [subject, setSubject] = useState(() => profile.subject || 'Basis Data')
  const [description, setDescription] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const cleanName = className.trim()
    const cleanSubject = subject.trim()

    if (!cleanName || !cleanSubject) {
      setErrorMsg('Nama kelas dan mata pelajaran wajib diisi!')
      return
    }

    if (!profile.id) {
      setErrorMsg('Sesi guru tidak ditemukan. Silakan muat ulang halaman.')
      return
    }

    setSubmitting(true)
    setErrorMsg('')

    try {
      const { data, error } = await supabase
        .from('classes')
        .insert({
          teacher_id: profile.id,
          name: cleanName,
          term: `${schoolYear} · ${gradeLevel} · ${cleanSubject}`,
        })
        .select('id')
        .single()

      if (error) throw error

      router.push(data?.id ? `/teacher/class-group/${data.id}?created=1` : '/teacher/class-group')
      router.refresh()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Gagal membuat kelas. Pastikan tabel classes dan akses guru sudah aktif di Supabase.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 sm:p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <span className="text-blue-800 text-[10px] font-mono font-semibold tracking-wide uppercase">
          CLASS &amp; GROUP / KELAS BARU
        </span>
        <h1 className="text-gray-900 text-2xl sm:text-[28px] font-semibold leading-tight">
          Buat kelas baru
        </h1>
        <p className="text-gray-500 text-xs sm:text-[13px] leading-5">
          Lengkapi informasi dasar. Siswa dan kelompok dapat diatur setelah kelas dibuat.
        </p>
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

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-3 bg-red-100 border-2 border-red-800 text-red-900 font-mono text-xs shadow-[2px_2px_0px_0px_rgba(153,27,27,1.00)]">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* 2-Column Content */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_368px] gap-5 items-start">
        {/* Left Card: Informasi kelas */}
        <div className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 sm:p-6 flex flex-col gap-5">
          <div>
            <h2 className="text-gray-900 text-xl font-semibold leading-snug">
              Informasi kelas
            </h2>
            <p className="mt-1 text-gray-500 text-[13px]">
              Tanda * wajib diisi.
            </p>
          </div>

          {/* Nama kelas */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="class-name" className="text-gray-900 text-[13px] font-semibold">
              Nama kelas *
            </label>
            <input
              id="class-name"
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Contoh: XI-PPLG 1"
              className="w-full h-11 px-3 bg-white rounded-sm border border-zinc-300 text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-blue-800 transition"
            />
            <span className="text-gray-500 text-xs">
              Gunakan nama yang mudah dikenali oleh siswa.
            </span>
          </div>

          {/* Tingkat kelas & Tahun ajaran */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="grade-level" className="text-gray-900 text-[13px] font-semibold">
                Tingkat kelas *
              </label>
              <select
                id="grade-level"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full h-11 px-3 bg-white rounded-sm border border-zinc-300 text-gray-900 text-sm focus:outline-none focus:border-blue-800 transition cursor-pointer"
              >
                {gradeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="school-year" className="text-gray-900 text-[13px] font-semibold">
                Tahun ajaran *
              </label>
              <select
                id="school-year"
                value={schoolYear}
                onChange={(e) => setSchoolYear(e.target.value)}
                className="w-full h-11 px-3 bg-white rounded-sm border border-zinc-300 text-gray-900 text-sm focus:outline-none focus:border-blue-800 transition cursor-pointer"
              >
                {schoolYearOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mata pelajaran */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="class-subject" className="text-gray-900 text-[13px] font-semibold">
              Mata pelajaran *
            </label>
            <input
              id="class-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Basis Data"
              className="w-full h-11 px-3 bg-white rounded-sm border border-zinc-300 text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-blue-800 transition"
            />
          </div>

          {/* Deskripsi kelas */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="class-description" className="text-gray-900 text-[13px] font-semibold">
              Deskripsi kelas (opsional)
            </label>
            <input
              id="class-description"
              type="text"
              maxLength={200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Belajar basis data melalui pemecahan kasus berkelompok."
              className="w-full h-11 px-3 bg-white rounded-sm border border-zinc-300 text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-blue-800 transition"
            />
            <div className="flex justify-between items-center text-gray-500 text-xs">
              <span>Maksimal 200 karakter · Deskripsi dapat diubah kapan saja.</span>
              <span className="font-mono shrink-0 ml-2">{description.length}/200</span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Preview & Info */}
        <div className="flex flex-col gap-5">
          <div className="bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col gap-4">
            <span className="text-blue-800 text-[11px] font-mono font-semibold tracking-wide">
              KELAS BARU
            </span>

            <div>
              <h3 className="text-gray-900 text-2xl font-semibold leading-snug break-words">
                {className.trim() || 'Nama Kelas'}
              </h3>
              <p className="mt-1.5 text-gray-500 text-sm leading-5">
                {subject.trim() || 'Mata Pelajaran'} · {gradeLevel}
                <br />
                Tahun ajaran {schoolYear}
              </p>
            </div>

            <div className="pt-2 border-t border-zinc-300 flex flex-col gap-1">
              <span className="text-gray-500 text-xs">Guru pengampu</span>
              <span className="text-gray-900 text-[15px] font-semibold">
                {profile.full_name || 'Guru Pengampu'}
              </span>
              <span className="text-gray-500 text-sm">
                {profile.institution || 'Institusi belum diatur'}
              </span>
            </div>

            <div className="p-3.5 bg-sky-50 rounded-sm border border-zinc-300 text-blue-800 text-[13px] leading-5">
              Kode kelas akan dibuat otomatis setelah Anda membuat kelas.
            </div>
          </div>

          <div className="p-4 bg-sky-50 rounded-sm border border-zinc-300 text-blue-800 text-[13px] leading-5">
            Kelas baru dimulai dengan 0 siswa dan 0 kelompok. Belum ada sesi yang berjalan.
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <Link
          href="/teacher/class-group"
          className="h-10 px-7 bg-white hover:bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm font-semibold inline-flex items-center justify-center transition"
        >
          Batal
        </Link>

        <button
          type="submit"
          disabled={submitting}
          className="h-10 px-8 bg-blue-800 hover:bg-blue-700 active:translate-y-0.5 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-white text-sm font-semibold inline-flex items-center justify-center cursor-pointer transition disabled:opacity-50"
        >
          {submitting ? 'Membuat kelas...' : 'Buat kelas →'}
        </button>
      </div>
    </form>
  )
}
