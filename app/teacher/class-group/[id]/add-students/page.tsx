'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useTeacher } from '../../../components/TeacherWorkspaceShell'

type AddMethod = 'import' | 'manual' | 'code'

interface PreviewStudent {
  id: string
  full_name: string
  nis: string
  status: 'valid' | 'duplicate' | 'invalid'
  reason?: string
}

const steps = [
  { num: '01.', label: 'Informasi kelas', active: false },
  { num: '02', label: 'Tambahkan siswa', active: true },
  { num: '03.', label: 'Pilih Student Plus', active: false },
  { num: '04', label: 'Siap digunakan', active: false },
]

function validateStudentList(
  rows: Array<{ full_name: string; nis: string }>
): PreviewStudent[] {
  const seenNis = new Set<string>()
  return rows.slice(0, 100).map((row, idx) => {
    const cleanName = row.full_name.trim()
    const cleanNis = row.nis.trim()

    if (!cleanName || !cleanNis || !/^[0-9]{4,20}$/.test(cleanNis)) {
      return {
        id: `row-${idx}-${cleanNis}`,
        full_name: cleanName || '(Tanpa nama)',
        nis: cleanNis || '-',
        status: 'invalid',
        reason: !cleanName ? 'Nama kosong' : 'NIS harus 4–20 digit angka',
      }
    }

    if (seenNis.has(cleanNis)) {
      return {
        id: `row-${idx}-${cleanNis}`,
        full_name: cleanName,
        nis: cleanNis,
        status: 'duplicate',
        reason: 'NIS duplikat',
      }
    }

    seenNis.add(cleanNis)
    return {
      id: `row-${idx}-${cleanNis}`,
      full_name: cleanName,
      nis: cleanNis,
      status: 'valid',
    }
  })
}

function parseCsvRows(text: string): Array<{ full_name: string; nis: string }> {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) return []

  const parsed: Array<{ full_name: string; nis: string }> = []
  for (let i = 0; i < lines.length; i++) {
    const sep = lines[i].includes(';') ? ';' : ','
    const cols = lines[i].split(sep).map((c) => c.replace(/^"|"$/g, '').trim())
    if (cols.length < 2) continue

    // Lewati baris header jika kolom pertama berisi kata 'nama'
    if (i === 0 && cols[0].toLowerCase().includes('nama')) {
      continue
    }

    parsed.push({
      full_name: cols[0] || '',
      nis: cols[1] || '',
    })
  }
  return parsed
}

function AddStudentsContent() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const classId = params?.id || ''

  const supabase = useMemo(() => createClient(), [])
  const { profile } = useTeacher()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [className, setClassName] = useState('Kelas')
  const [joinCode, setJoinCode] = useState('------')
  const [method, setMethod] = useState<AddMethod>('import')

  // State berkas & daftar pratinjau
  const [fileName, setFileName] = useState('')
  const [fileSizeText, setFileSizeText] = useState('')
  const [rawRows, setRawRows] = useState<Array<{ full_name: string; nis: string }>>([])
  const [showAllRows, setShowAllRows] = useState(false)

  // State tambah manual
  const [manualName, setManualName] = useState('')
  const [manualNis, setManualNis] = useState('')
  const [manualError, setManualError] = useState('')

  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!classId || !profile.id) return

    let cancelled = false

    async function loadClassMeta() {
      const { data } = await supabase
        .from('classes')
        .select('name, join_code')
        .eq('id', classId)
        .maybeSingle()

      if (!cancelled && data) {
        setClassName(data.name)
        setJoinCode(data.join_code)
      }
    }

    loadClassMeta()

    return () => {
      cancelled = true
    }
  }, [classId, profile.id, supabase])

  const previewStudents = useMemo(() => validateStudentList(rawRows), [rawRows])
  const validStudents = previewStudents.filter((s) => s.status === 'valid')
  const duplicateCount = previewStudents.filter((s) => s.status === 'duplicate').length
  const invalidCount = previewStudents.filter((s) => s.status === 'invalid').length
  const visibleStudents = showAllRows ? previewStudents : previewStudents.slice(0, 4)

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setErrorMsg('')
    setFileName(file.name)
    const kb = Math.max(1, Math.round(file.size / 1024))
    setFileSizeText(`${kb} KB`)

    if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls')) {
      setErrorMsg('Untuk impor langsung di browser, gunakan format .csv (unduh templat CSV di panel kanan).')
      setRawRows([])
      return
    }

    const text = await file.text()
    const rows = parseCsvRows(text)
    if (rows.length === 0) {
      setErrorMsg('Berkas CSV kosong atau kolom belum sesuai format (Nama Lengkap, NIS).')
      setRawRows([])
      return
    }
    setRawRows(rows)
  }

  function handleDownloadTemplate() {
    const csvContent = [
      'nama_lengkap,nis',
      'Azka Adziman,2306101',
      'Cikal Kautsar,2306102',
      'Daneswara Andi,2306103',
      'Natasha Adinda,2306104',
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `templat-siswa-${className.toLowerCase().replace(/\s+/g, '-')}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function handleAddManualRow(e: React.FormEvent) {
    e.preventDefault()
    const cleanName = manualName.trim()
    const cleanNis = manualNis.trim()

    if (!cleanName || !cleanNis) {
      setManualError('Nama lengkap dan NIS wajib diisi!')
      return
    }
    if (!/^[0-9]{4,20}$/.test(cleanNis)) {
      setManualError('NIS harus berupa 4–20 digit angka.')
      return
    }

    setManualError('')
    setRawRows((prev) => [...prev, { full_name: cleanName, nis: cleanNis }])
    setManualName('')
    setManualNis('')
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(joinCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  }

  async function handleSaveStudents() {
    if (validStudents.length === 0) return

    setSaving(true)
    setErrorMsg('')

    try {
      const nisList = validStudents.map((s) => s.nis)

      // 1. Cari akun siswa yang sudah terdaftar berdasarkan NIS di tabel profiles
      const { data: matchedProfiles } = await supabase
        .from('profiles')
        .select('id, nis')
        .in('nis', nisList)

      if (matchedProfiles && matchedProfiles.length > 0) {
        const rowsToInsert = matchedProfiles.map((p) => ({
          class_id: classId,
          student_id: p.id,
        }))

        await supabase
          .from('class_members')
          .upsert(rowsToInsert, { onConflict: 'class_id,student_id' })
      }

      // 2. Simpan daftar pending lokal untuk siswa yang belum mendaftar akun
      const matchedNisSet = new Set((matchedProfiles || []).map((p) => p.nis))
      const pending = validStudents
        .filter((s) => !matchedNisSet.has(s.nis))
        .map((s) => ({ full_name: s.full_name, nis: s.nis }))

      try {
        const existingRaw = window.localStorage.getItem(`thinkcode_pending_students_${classId}`)
        const existing: Array<{ full_name: string; nis: string }> = existingRaw
          ? JSON.parse(existingRaw)
          : []
        const mergedMap = new Map<string, { full_name: string; nis: string }>()
        for (const item of existing) mergedMap.set(item.nis, item)
        for (const item of pending) mergedMap.set(item.nis, item)
        window.localStorage.setItem(
          `thinkcode_pending_students_${classId}`,
          JSON.stringify(Array.from(mergedMap.values()))
        )
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }

      router.push(`/teacher/class-group/${classId}?added=${validStudents.length}`)
      router.refresh()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Gagal menyimpan daftar siswa. Silakan coba lagi.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <span className="text-blue-800 text-[10px] font-mono font-semibold tracking-wide uppercase">
          {className.toUpperCase()} / TAMBAH SISWA
        </span>
        <h1 className="text-gray-900 text-2xl sm:text-[28px] font-semibold leading-tight">
          Tambahkan siswa ke kelas
        </h1>
        <p className="text-gray-500 text-xs sm:text-[13px] leading-5">
          Pilih cara menambahkan siswa. Daftar dapat diperiksa sebelum disimpan.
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

      {/* Method Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { key: 'import' as const, label: 'Impor daftar siswa' },
          { key: 'manual' as const, label: 'Tambah manual' },
          { key: 'code' as const, label: 'Bagikan kode kelas' },
        ].map((tab) => {
          const isActive = method === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMethod(tab.key)}
              className={`h-12 px-4 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 text-left text-[15px] font-semibold cursor-pointer transition ${
                isActive
                  ? 'bg-sky-50 text-blue-800 outline-gray-900'
                  : 'bg-white text-gray-500 hover:bg-stone-50'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-100 border-2 border-red-800 text-red-900 font-mono text-xs">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Main Grid */}
      {method === 'code' ? (
        <div className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-8 flex flex-col items-center text-center gap-4">
          <span className="font-mono text-xs font-semibold text-blue-800 uppercase">
            KODE GABUNG KELAS {className.toUpperCase()}
          </span>
          <div className="px-6 py-4 bg-sky-50 border-2 border-gray-900 font-mono text-3xl font-bold tracking-widest text-blue-800">
            {joinCode}
          </div>
          <p className="text-sm text-gray-500 max-w-md">
            Bagikan kode ini kepada siswa agar mereka dapat bergabung langsung melalui halaman onboarding atau profil siswa.
          </p>
          <button
            type="button"
            onClick={handleCopyCode}
            className="h-10 px-6 bg-blue-800 hover:bg-blue-700 rounded-sm outline outline-1 outline-gray-900 text-white text-sm font-semibold cursor-pointer transition"
          >
            {copied ? 'Kode tersalin!' : 'Salin kode kelas'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_368px] gap-5 items-start">
          {/* Left Column */}
          <div className="flex flex-col gap-5">
            {method === 'import' ? (
              <div className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col gap-3">
                <h2 className="text-gray-900 text-lg font-semibold">
                  Impor dari CSV atau Excel
                </h2>
                <p className="text-gray-500 text-sm">
                  Kolom wajib: nama lengkap dan NIS. Maksimal 100 siswa per impor.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.txt,.xlsx,.xls"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-10 px-6 bg-white hover:bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm font-semibold cursor-pointer transition"
                  >
                    Pilih berkas
                  </button>
                  {fileName && (
                    <span className="text-blue-800 font-mono text-[13px]">
                      {fileName} · {fileSizeText}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleAddManualRow}
                className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col gap-4"
              >
                <h2 className="text-gray-900 text-lg font-semibold">
                  Tambah siswa secara manual
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-3 items-end">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-900">
                      Nama lengkap *
                    </label>
                    <input
                      type="text"
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="Contoh: Azka Adziman"
                      className="h-10 px-3 bg-white rounded-sm border border-zinc-300 text-sm text-gray-900 focus:outline-none focus:border-blue-800"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-900">NIS *</label>
                    <input
                      type="text"
                      value={manualNis}
                      onChange={(e) => setManualNis(e.target.value)}
                      placeholder="2306101"
                      className="h-10 px-3 bg-white rounded-sm border border-zinc-300 text-sm font-mono text-gray-900 focus:outline-none focus:border-blue-800"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-5 bg-blue-800 hover:bg-blue-700 rounded-sm outline outline-1 outline-gray-900 text-white text-sm font-semibold cursor-pointer transition"
                  >
                    + Tambah
                  </button>
                </div>
                {manualError && (
                  <p className="text-xs font-mono text-red-700">{manualError}</p>
                )}
              </form>
            )}

            {/* Pratinjau daftar siswa */}
            <div className="bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col gap-3">
              <h2 className="text-gray-900 text-lg font-semibold">
                Pratinjau daftar siswa
              </h2>

              <p className="text-emerald-800 font-mono text-[13px] font-semibold">
                {validStudents.length} valid &nbsp;/&nbsp; {duplicateCount} duplikat &nbsp;/&nbsp; {invalidCount} perlu diperbaiki
              </p>

              {previewStudents.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-zinc-300 rounded-sm text-xs text-gray-500">
                  Belum ada data siswa yang dimuat. Pilih berkas CSV atau tambahkan secara manual.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto border border-zinc-300 rounded-sm">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-stone-100 border-b border-zinc-300 font-mono text-[10px] font-semibold text-gray-500 uppercase">
                          <th className="px-3 py-2.5">NAMA LENGKAP</th>
                          <th className="px-3 py-2.5">NIS</th>
                          <th className="px-3 py-2.5">STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleStudents.map((student) => (
                          <tr
                            key={student.id}
                            className="border-b border-zinc-200 last:border-0 text-[13px]"
                          >
                            <td className="px-3 py-2.5 text-gray-900">{student.full_name}</td>
                            <td className="px-3 py-2.5 font-mono text-gray-500">{student.nis}</td>
                            <td className="px-3 py-2.5">
                              {student.status === 'valid' && (
                                <span className="text-emerald-800">✓ Valid</span>
                              )}
                              {student.status === 'duplicate' && (
                                <span className="text-amber-700">⚠ {student.reason}</span>
                              )}
                              {student.status === 'invalid' && (
                                <span className="text-red-700">✕ {student.reason}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {previewStudents.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllRows(!showAllRows)}
                      className="text-left text-blue-800 text-xs hover:underline cursor-pointer"
                    >
                      {showAllRows
                        ? 'Tampilkan ringkas (4 siswa)'
                        : `Menampilkan 4 dari ${previewStudents.length} siswa · Lihat semua daftar →`}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-5">
            <div className="bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-300 p-5 flex flex-col gap-4">
              <h2 className="text-gray-900 text-lg font-semibold">Sebelum mengimpor</h2>

              <div className="flex flex-col gap-2">
                <h3 className="text-gray-900 text-sm font-semibold">
                  01 &nbsp;Gunakan format yang sesuai
                </h3>
                <p className="text-gray-500 text-sm leading-5">
                  Unduh templat agar nama kolom dan format NIS terbaca dengan benar.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="mt-1 h-10 w-full bg-white hover:bg-stone-50 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm font-semibold cursor-pointer transition"
                >
                  Unduh templat CSV
                </button>
              </div>

              <div className="flex flex-col gap-1.5 pt-2 border-t border-zinc-300">
                <h3 className="text-gray-900 text-sm font-semibold">
                  02 &nbsp;Periksa data siswa
                </h3>
                <p className="text-gray-500 text-sm leading-5">
                  NIS harus unik di kelas ini. Baris bermasalah perlu diperbaiki sebelum disimpan.
                </p>
              </div>
            </div>

            <div
              className={`p-4 rounded-sm border border-zinc-300 text-[13px] leading-5 ${
                validStudents.length > 0 && invalidCount === 0
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-sky-50 text-blue-800'
              }`}
            >
              {validStudents.length > 0
                ? `Daftar sudah sesuai. ${validStudents.length} siswa siap ditambahkan ke ${className}.`
                : `Unggah CSV atau tambah siswa secara manual untuk mempratinjau daftar sebelum disimpan ke ${className}.`}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <Link
          href={`/teacher/class-group/${classId}`}
          className="h-10 px-6 bg-white hover:bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm font-semibold inline-flex items-center justify-center transition"
        >
          ← Kembali
        </Link>

        {method !== 'code' && (
          <button
            type="button"
            disabled={saving || validStudents.length === 0}
            onClick={handleSaveStudents}
            className="h-10 px-7 bg-blue-800 hover:bg-blue-700 active:translate-y-0.5 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-white text-sm font-semibold inline-flex items-center justify-center cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving
              ? 'Menyimpan...'
              : `Tambahkan ${validStudents.length} siswa →`}
          </button>
        )}
      </div>
    </div>
  )
}

export default function AddStudentsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 flex items-center justify-center min-h-[420px]">
          <p className="font-mono text-xs text-gray-500">MEMUAT HALAMAN TAMBAH SISWA...</p>
        </div>
      }
    >
      <AddStudentsContent />
    </Suspense>
  )
}
