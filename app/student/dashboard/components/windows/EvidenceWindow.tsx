'use client'

export default function EvidenceWindow() {
  const files = [
    { name: 'auth-middleware.ts', type: 'Code Source', size: '2.4 KB', tag: 'Cacat Logika', icon: '📄' },
    { name: 'session-payload.json', type: 'Data Network', size: '1.1 KB', tag: 'Manipulasi Token', icon: '🌐' },
    { name: 'server-logs.txt', type: 'Log Server', size: '14.8 KB', tag: 'Anomali Status 200', icon: '📝' },
    { name: 'database-roles.sql', type: 'Schema DB', size: '3.2 KB', tag: 'Trigger Default Role', icon: '💾' },
  ]

  return (
    <div className="p-4 sm:p-5 flex flex-col gap-3 font-mono text-xs">
      <div className="flex justify-between items-center border-b pb-2">
        <span className="font-bold text-gray-900">&gt; BERKAS BUKTI DIGITAL TERKUMPUL</span>
        <span className="text-[10px] text-gray-500">{files.length} BERKAS TERVERIFIKASI</span>
      </div>

      <p className="text-gray-600 text-[11px] leading-relaxed">
        Seluruh artefak bukti digital dari kasus aktif disimpan secara terenkripsi di dalam Evidence Locker ini.
      </p>

      <div className="flex flex-col gap-2 mt-1">
        {files.map((file, i) => (
          <div
            key={i}
            className="p-3 bg-white outline outline-1 outline-stone-300 rounded-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 hover:bg-amber-50/20 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-amber-100 outline outline-1 outline-amber-800 flex items-center justify-center text-amber-900 text-sm font-bold shrink-0">
                {file.icon}
              </div>
              <div>
                <div className="font-bold text-gray-900">{file.name}</div>
                <div className="text-[10px] text-gray-500">
                  {file.type} · {file.size}
                </div>
              </div>
            </div>
            <span className="px-2 py-0.5 bg-red-100 outline outline-1 outline-red-700 text-red-800 text-[10px] font-bold shrink-0">
              {file.tag}
            </span>
          </div>
        ))}
      </div>

      <div className="p-3 bg-stone-200 outline outline-1 outline-stone-300 text-[11px] text-gray-700 mt-2">
        💡 <strong>Petunjuk Analisis:</strong> Buka berkas <code>auth-middleware.ts</code> di tab Berkas Bukti Jendela Kasus untuk melihat baris kode bermasalah.
      </div>
    </div>
  )
}
