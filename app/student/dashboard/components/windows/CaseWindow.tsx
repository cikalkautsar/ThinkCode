'use client'

import { useState } from 'react'

interface CaseWindowProps {
  studentName: string
  institution: string
  onOpenEvidence: () => void
  onOpenDiscussions: () => void
}

export default function CaseWindow({
  studentName,
  institution,
  onOpenEvidence,
  onOpenDiscussions,
}: CaseWindowProps) {
  const [caseTab, setCaseTab] = useState<'brief' | 'evidence' | 'hypothesis'>('brief')
  const [hypothesisText, setHypothesisText] = useState('')
  const [hypothesisSuccess, setHypothesisSuccess] = useState(false)

  function handleSubmitHypothesis() {
    if (!hypothesisText.trim()) return
    setHypothesisSuccess(true)
    setTimeout(() => setHypothesisSuccess(false), 4000)
  }

  return (
    <div className="p-4 sm:p-5 flex flex-col gap-4">
      {/* Mission Header Card */}
      <div className="p-4 bg-white outline outline-1 outline-offset-[-1px] outline-zinc-400 rounded-sm flex flex-col gap-2.5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-amber-200 outline outline-1 outline-offset-[-1px] outline-amber-800 text-amber-950 text-[10px] font-bold font-mono">
              STATUS: AKTIF · MISI #01
            </span>
            <span className="px-2 py-0.5 bg-cyan-100 text-cyan-900 text-[10px] font-semibold font-mono">
              CASE-ID: #TC-SEC-01
            </span>
          </div>
          <div className="text-gray-500 text-[11px] font-mono">
            TENGGAT: 23:59 WIB · TINGKAT 1
          </div>
        </div>

        <h2 className="text-gray-900 text-lg sm:text-xl font-bold font-mono">
          Misteri Kebocoran Otorisasi: Ekskalasi Akses Siswa & Guru
        </h2>
        <p className="text-gray-600 text-xs font-mono leading-relaxed">
          Tim detektif siber menemukan inkonsistensi pada portal masuk sistem. Pengguna dapat melompati validasi role apabila parameter otorisasi tidak divalidasi ganda di sisi database server. Tugas tim Anda: telaah alur logika, kumpulkan bukti, dan rumuskan hipotesis perbaikan!
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-1 border-b border-stone-300 pb-1">
        <button
          type="button"
          onClick={() => setCaseTab('brief')}
          className={`px-3 py-1.5 text-xs font-mono font-bold cursor-pointer transition ${
            caseTab === 'brief'
              ? 'bg-blue-800 text-white shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)]'
              : 'bg-stone-200 text-gray-700 hover:bg-stone-300'
          }`}
        >
          1. DESKRIPSI MISI
        </button>
        <button
          type="button"
          onClick={() => setCaseTab('evidence')}
          className={`px-3 py-1.5 text-xs font-mono font-bold cursor-pointer transition ${
            caseTab === 'evidence'
              ? 'bg-blue-800 text-white shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)]'
              : 'bg-stone-200 text-gray-700 hover:bg-stone-300'
          }`}
        >
          2. BERKAS BUKTI (3)
        </button>
        <button
          type="button"
          onClick={() => setCaseTab('hypothesis')}
          className={`px-3 py-1.5 text-xs font-mono font-bold cursor-pointer transition ${
            caseTab === 'hypothesis'
              ? 'bg-blue-800 text-white shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)]'
              : 'bg-stone-200 text-gray-700 hover:bg-stone-300'
          }`}
        >
          3. RUMUSAN HIPOTESIS
        </button>
      </div>

      {/* Tab 1 Content: Briefing & Team */}
      {caseTab === 'brief' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-white outline outline-1 outline-offset-[-1px] outline-stone-300 flex flex-col gap-1.5 font-mono text-xs">
              <span className="font-bold text-blue-900">&gt; INFORMASI KELOMPOK KERJA</span>
              <div className="text-gray-800">Nama Tim: <span className="font-semibold">Tim Investigasi Alfa</span></div>
              <div className="text-gray-800">Kelas: <span className="font-semibold">{institution}</span></div>
              <div className="text-gray-800">Peran Anda: <span className="text-emerald-700 font-bold">Field Investigator (Lead Analyst)</span></div>
            </div>

            <div className="p-3 bg-white outline outline-1 outline-offset-[-1px] outline-stone-300 flex flex-col gap-1.5 font-mono text-xs">
              <span className="font-bold text-blue-900">&gt; ANGGOTA TIM AKTIF</span>
              <div className="flex items-center gap-1.5 text-gray-700">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span>{studentName} (Anda)</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-700">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span>Nadia Paramitha (Lead)</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-700">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span>Rian Ramadhan (Scout)</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-stone-200 outline outline-1 outline-offset-[-1px] outline-stone-400 font-mono text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="font-bold text-gray-900">LANGKAH INVESTIGASI BERIKUTNYA:</div>
              <div className="text-gray-600 text-[11px]">Buka berkas bukti, temukan baris kode yang cacat logika, dan diskusikan di forum tim.</div>
            </div>
            <button
              type="button"
              onClick={() => setCaseTab('evidence')}
              className="px-4 py-2 bg-cyan-300 hover:bg-cyan-200 outline outline-2 outline-offset-[-2px] outline-gray-900 shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] text-cyan-900 text-xs font-mono font-bold cursor-pointer"
            >
              PERIKSA BUKTI →
            </button>
          </div>
        </div>
      )}

      {/* Tab 2 Content: Evidence Files */}
      {caseTab === 'evidence' && (
        <div className="flex flex-col gap-3 font-mono text-xs">
          <div className="p-3 bg-white outline outline-1 outline-offset-[-1px] outline-stone-300 flex flex-col gap-2">
            <div className="flex justify-between items-center border-b pb-1">
              <span className="font-bold text-blue-900">BUKTI [01]: auth.ts (Potongan Kode Logika)</span>
              <span className="text-[10px] bg-red-100 text-red-800 px-1.5 py-0.5">CRITICAL VULNERABILITY</span>
            </div>
            <pre className="p-2.5 bg-stone-900 text-green-400 text-[11px] overflow-x-auto rounded-xs font-mono">
{`// Cuplikan kode bermasalah:
if (expectedRole) {
  // Hanya memvalidasi jika parameter dikirim dari antarmuka client!
  // Client yang memanipulasi request HTTP dapat memotong baris ini.
  if (userRole !== expectedRole) throw new Error("Akses Ditolak");
}`}
            </pre>
            <p className="text-gray-600 text-[11px]">
              Catatan Lab: Validasi hak akses seharusnya tidak bergantung pada input form client, melainkan langsung diverifikasi dari baris database `profiles.role`.
            </p>
          </div>

          <div className="p-3 bg-white outline outline-1 outline-offset-[-1px] outline-stone-300 flex flex-col gap-1.5">
            <span className="font-bold text-blue-900">BUKTI [02]: HTTP Request Payload Log</span>
            <div className="p-2 bg-stone-100 outline outline-1 outline-stone-300 text-[11px] text-gray-800">
              POST /auth/v1/token HTTP/1.1<br/>
              Payload: {`{ "email": "siswa@school.id", "role": "guru" }`}<br/>
              Status: 200 OK (Response: Authorization Granted)
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onOpenDiscussions}
              className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 outline outline-1 outline-gray-900 text-gray-900 text-xs font-bold cursor-pointer"
            >
              DISKUSIKAN DI FORUM
            </button>
            <button
              type="button"
              onClick={() => setCaseTab('hypothesis')}
              className="px-4 py-1.5 bg-cyan-300 hover:bg-cyan-200 outline outline-2 outline-offset-[-2px] outline-gray-900 shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] text-cyan-900 text-xs font-bold cursor-pointer"
            >
              BUAT HIPOTESIS →
            </button>
          </div>
        </div>
      )}

      {/* Tab 3 Content: Hypothesis */}
      {caseTab === 'hypothesis' && (
        <div className="flex flex-col gap-3 font-mono text-xs">
          <div className="p-3 bg-white outline outline-1 outline-offset-[-1px] outline-stone-300 flex flex-col gap-2">
            <span className="font-bold text-blue-900">&gt; FORMULASI HIPOTESIS INVESTIGASI</span>
            <p className="text-gray-600 text-[11px]">
              Jelaskan analisa Anda mengenai akar penyebab bug otorisasi ini dan bagaimana langkah perbaikannya agar siswa tidak dapat mengklaim hak akses guru:
            </p>
            <textarea
              rows={4}
              value={hypothesisText}
              onChange={(e) => setHypothesisText(e.target.value)}
              placeholder="Contoh: Bug terjadi karena pengecekan hak akses hanya memeriksa `expectedRole` dari request client. Solusinya adalah selalu mengambil role asli dari tabel profiles di database Supabase..."
              className="w-full p-2.5 bg-stone-50 outline outline-1 outline-stone-400 text-gray-900 text-xs focus:bg-white focus:outline-blue-800 transition"
            />
            {hypothesisSuccess && (
              <div className="p-2 bg-emerald-100 border border-emerald-700 text-emerald-900 text-[11px] font-bold">
                ✓ Hipotesis berhasil dikirim ke guru pembimbing untuk dinilai! (+50 XP)
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmitHypothesis}
                className="px-4 py-2 bg-cyan-300 hover:bg-cyan-200 outline outline-2 outline-offset-[-2px] outline-gray-900 shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] text-cyan-900 font-bold cursor-pointer"
              >
                KIRIM HIPOTESIS KE FASILITATOR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
