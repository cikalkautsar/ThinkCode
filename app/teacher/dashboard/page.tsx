'use client'

import Link from 'next/link'
import { useTeacher } from '../components/TeacherWorkspaceShell'

const stats = [
  { label: 'Total Siswa', value: '120', detail: '+8 siswa semester ini', icon: '👥', tone: 'bg-sky-100' },
  { label: 'Kelas Aktif', value: '4', detail: 'Seluruh kelas terdaftar', icon: '▤', tone: 'bg-cyan-100' },
  { label: 'Kasus Investigasi', value: '12', detail: '3 kasus sedang berjalan', icon: '⌕', tone: 'bg-amber-100' },
  { label: 'Rata-rata Progres', value: '78%', detail: '+6% dari periode lalu', icon: '↗', tone: 'bg-emerald-100' },
]

const activities = [
  { title: 'Investigasi: Database Perpustakaan', group: 'XI RPL 1 · Kelompok 2', action: 'Mengirim hasil investigasi', time: '10 menit lalu', status: 'Menunggu review', color: 'bg-amber-100 text-amber-800' },
  { title: 'Kasus: Sistem Inventaris', group: 'XI RPL 2 · Kelompok 1', action: 'Menyelesaikan tahap analisis', time: '35 menit lalu', status: 'Selesai', color: 'bg-emerald-100 text-emerald-800' },
  { title: 'Refleksi Pembelajaran', group: 'XI RPL 1 · 28 siswa', action: 'Mengumpulkan refleksi', time: '1 jam lalu', status: '12/28 terkumpul', color: 'bg-sky-100 text-blue-800' },
  { title: 'Pembagian Peran', group: 'XI RPL 3 · 6 kelompok', action: 'Memperbarui role assignment', time: 'Kemarin', status: 'Diperbarui', color: 'bg-stone-200 text-gray-700' },
]

const classes = [
  { name: 'XI RPL 1', students: 32, progress: 85, colour: 'bg-blue-800' },
  { name: 'XI RPL 2', students: 30, progress: 72, colour: 'bg-cyan-600' },
  { name: 'XI RPL 3', students: 28, progress: 64, colour: 'bg-amber-500' },
  { name: 'XI RPL 4', students: 30, progress: 91, colour: 'bg-emerald-600' },
]

const schedule = [
  { day: 'SEN', date: '09', time: '07.00–08.30', className: 'XI RPL 1', topic: 'Relasi dan Struktur Database' },
  { day: 'SEL', date: '10', time: '09.00–10.30', className: 'XI RPL 2', topic: 'Investigasi Kasus Database' },
  { day: 'RAB', date: '11', time: '10.00–11.30', className: 'XI RPL 3', topic: 'Evaluasi Hasil Investigasi' },
]

function SectionHeading({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string
  description?: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
        {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="text-xs font-semibold text-blue-800 hover:underline">
          {linkLabel ?? 'Lihat semua'} →
        </Link>
      )}
    </div>
  )
}

export default function TeacherDashboardPage() {
  const { profile } = useTeacher()

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6">
      {/* Salam & aksi cepat */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-gray-900 text-2xl sm:text-3xl font-semibold">
            Selamat datang, {profile.full_name.split(' ')[0] || 'Guru'}
          </h1>
          <p className="text-gray-500 text-xs leading-5 mt-1">
            Pantau aktivitas kelompok, progres kelas, dan agenda kasus investigasi dari satu ruang kendali.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/teacher/profile"
            className="h-9 px-3.5 bg-stone-200 hover:bg-stone-300 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-xs font-semibold inline-flex items-center transition"
          >
            Profil Guru
          </Link>
          <Link
            href="/teacher/case-management"
            className="h-9 px-3.5 bg-cyan-500 hover:bg-cyan-400 active:translate-x-0.5 active:translate-y-0.5 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-white text-xs font-semibold inline-flex items-center transition"
          >
            + Kelola Kasus
          </Link>
        </div>
      </div>

      {/* Statistik ringkas */}
      <section className="flex flex-col gap-3">
        <SectionHeading
          title="Ringkasan Workspace"
          description="Statistik cepat kelas, siswa, dan kasus investigasi."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="border border-zinc-400 bg-white p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`w-9 h-9 border border-gray-900 ${stat.tone} flex items-center justify-center text-sm`}>
                  {stat.icon}
                </div>
              </div>
              <p className="text-[11px] text-gray-500">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Activity and progress */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 border border-zinc-400 bg-white p-4 sm:p-5">
          <SectionHeading
            title="Aktivitas Terbaru"
            description="Perkembangan terbaru dari siswa dan kelompok."
            href="/teacher/analytics"
          />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left">
              <thead>
                <tr className="border-y border-zinc-300 bg-stone-100 font-mono text-[9px] uppercase tracking-wide text-gray-500">
                  <th className="px-3 py-2.5 font-semibold">Aktivitas</th>
                  <th className="px-3 py-2.5 font-semibold">Waktu</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr key={activity.title} className="border-b border-zinc-200 last:border-0">
                    <td className="px-3 py-3">
                      <p className="text-xs font-semibold text-gray-900">{activity.title}</p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        {activity.group} · {activity.action}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-gray-500">
                      {activity.time}
                    </td>
                    <td className="px-3 py-3">
                      <span className={`whitespace-nowrap px-2 py-1 text-[9px] font-semibold ${activity.color}`}>
                        {activity.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-zinc-400 bg-white p-4 sm:p-5">
          <SectionHeading
            title="Progres Kelas"
            description="Rata-rata penyelesaian aktivitas investigasi."
            href="/teacher/class-group"
          />
          <div className="mt-5 flex flex-col gap-5">
            {classes.map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-gray-900">{item.name}</p>
                    <p className="mt-0.5 text-[10px] text-gray-500">{item.students} siswa</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-gray-900">{item.progress}%</span>
                </div>
                <div className="h-2 w-full bg-stone-200">
                  <div className={`h-2 ${item.colour}`} style={{ width: `${item.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-zinc-200 pt-3 text-[10px] leading-4 text-gray-500">
            Data progres di atas masih berupa contoh tampilan dan belum terhubung ke tabel aktivitas siswa.
          </div>
        </div>
      </section>

      {/* Schedule */}
      <section className="border border-zinc-400 bg-white p-4 sm:p-5">
        <SectionHeading
          title="Jadwal Mendatang"
          description="Agenda pembelajaran yang perlu dipersiapkan."
          href="/teacher/class-group"
          linkLabel="Lihat jadwal"
        />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {schedule.map((item) => (
            <article key={`${item.day}-${item.className}`} className="flex gap-3 border border-zinc-300 bg-stone-50 p-3">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center border border-gray-900 bg-sky-100">
                <span className="font-mono text-[9px] font-bold text-blue-800">{item.day}</span>
                <span className="text-xl font-bold leading-6 text-gray-900">{item.date}</span>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[9px] font-semibold text-blue-800">{item.time}</p>
                <p className="mt-1 text-xs font-bold text-gray-900">{item.className}</p>
                <p className="mt-1 text-[10px] leading-4 text-gray-500">{item.topic}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-3 text-[10px] text-gray-400">
          Jadwal merupakan data contoh; sesuaikan dengan jadwal kelas yang sebenarnya.
        </p>
      </section>
    </div>
  )
}
