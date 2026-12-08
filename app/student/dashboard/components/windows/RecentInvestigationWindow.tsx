'use client'

export default function RecentInvestigationWindow() {
  return (
    <div className="p-4 sm:p-5 flex flex-col gap-3 font-mono text-xs">
      <div className="flex justify-between items-center border-b pb-2">
        <span className="font-bold text-gray-900">&gt; RIWAYAT KASUS INVESTIGASI</span>
        <span className="text-[10px] text-gray-500">ARSIP REKAM JEJAK</span>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="p-3 bg-white outline outline-1 outline-stone-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <div className="font-bold text-gray-900 text-sm">
              Kasus [01]: Otorisasi & Logika Autentikasi
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              Dimulai: Hari ini · Tim Investigasi Alfa · Kasus Tingkat 1
            </div>
          </div>
          <span className="px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-800 text-[10px] font-bold shrink-0">
            SEDANG BERJALAN
          </span>
        </div>

        <div className="p-4 bg-stone-50 border border-dashed border-stone-400 text-center text-gray-500 text-[11px] flex flex-col items-center gap-1">
          <span>📁 Belum ada arsip kasus lampau lainnya yang diselesaikan.</span>
          <span className="text-[10px] text-gray-400">Kasus yang tuntas dievaluasi oleh fasilitator akan otomatis diarsipkan di sini.</span>
        </div>
      </div>
    </div>
  )
}
