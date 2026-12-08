'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import LoadingScreen from '@/components/LoadingScreen'

export default function TeacherOnboardingPage() {
  const router = useRouter()
  const supabase = createClient()

  const [userId, setUserId] = useState<string | null>(null)
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [className, setClassName] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    router.replace('/teacher/dashboard')
  }, [router])

  async function handleSaveProfile(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!fullName || !username) {
      setErrorMsg('Nama dan Nama Pengguna wajib diisi!')
      return
    }

    if (!userId) return

    setLoading(true)
    setErrorMsg('')

    try {
      // 1. Update data profil guru di profiles (upsert agar aman jika baris belum ada)
      try {
        await supabase
          .from('profiles')
          .upsert({
            id: userId,
            full_name: fullName,
            username: username,
            role: 'guru',
            email: email,
            onboarding_completed: true,
          }, { onConflict: 'id' })
      } catch (err) {
        console.warn('Gagal upsert profiles:', err)
      }

      // 2. Simpan ke user_metadata sebagai backup yang selalu berhasil
      await supabase.auth.updateUser({
        data: {
          full_name: fullName,
          username: username,
          role: 'guru',
          onboarding_completed: true,
        }
      })

      // 2. Jika nama kelas diisi dan tabel classes tersedia, buat kelas pertama (opsional)
      if (className.trim()) {
        try {
          await supabase.from('classes').insert({
            teacher_id: userId,
            name: className.trim(),
          })
        } catch {
          // Abaikan jika tabel classes belum disiapkan di Supabase
        }
      }

      // 3. Masuk ke Dashboard Guru
      router.push('/teacher/dashboard')
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Gagal menyimpan profil. Silakan coba lagi.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <LoadingScreen
        message="MEMUAT ONBOARDING GURU..."
        subtext="Mempersiapkan profil fasilitator kelas..."
      />
    )
  }

  return (
    <div className="w-full min-h-screen relative bg-stone-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-10 overflow-x-hidden">
      {/* ThinkCode Logo */}
      <div className="w-full max-w-[1136px] flex justify-start mb-4">
        <img
          className="w-44 sm:w-48 h-auto object-contain drop-shadow-sm cursor-pointer"
          src="/logo.png"
          alt="ThinkCode Logo"
          onClick={() => router.push('/')}
        />
      </div>

      {/* Main Window Box */}
      <div className="w-full max-w-[1136px] bg-stone-100 rounded shadow-[4px_4px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 flex flex-col overflow-hidden">
        {/* Title Bar */}
        <div className="w-full h-8 px-3 bg-blue-800 border-b-2 border-gray-900 flex justify-between items-center gap-3 select-none">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 opacity-75 bg-white rounded-full" />
            <div className="w-2 h-2 opacity-75 bg-white rounded-full" />
            <div className="w-2 h-2 opacity-75 bg-white rounded-full" />
          </div>
          <div className="flex-1 text-white text-xs font-semibold font-mono tracking-wide">
            PROFIL GURU — Fasilitator Onboarding
          </div>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="w-4 h-4 bg-orange-700 outline outline-[1.5px] outline-offset-[-1.5px] outline-gray-900 flex justify-center items-center text-white text-xs leading-none cursor-pointer hover:bg-orange-600 transition"
          >
            ×
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSaveProfile} className="p-4 sm:p-6 flex flex-col gap-5">
          {/* Welcome Card */}
          <div className="w-full p-4 sm:p-5 bg-white rounded outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col justify-start gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-gray-900 text-2xl sm:text-3xl font-semibold">
                Selamat datang
              </h1>
            </div>
            <p className="text-gray-500 text-sm font-normal leading-relaxed">
              Profil Guru siap digunakan. Lengkapi profil dasar, lalu buat kelas pertama untuk memulai pembelajaran.
            </p>
          </div>

          {/* Form Fields Card */}
          <div className="w-full p-4 sm:p-5 bg-white rounded outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-gray-900 text-lg font-semibold">Profil dasar</h2>
              <div className="px-2 py-1 bg-stone-200 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 flex items-center">
                <span className="text-gray-500 text-[10px] font-semibold font-mono tracking-wide">
                  2 FIELD WAJIB
                </span>
              </div>
            </div>

            {/* Nama Lengkap */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="teacher-fullname" className="text-gray-900 text-xs font-semibold">
                Nama *
              </label>
              <input
                id="teacher-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="w-full h-10 px-3 bg-white rounded-sm shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm placeholder:text-gray-400 focus:outline-blue-800 transition"
              />
            </div>

            {/* Nama Pengguna */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="teacher-username" className="text-gray-900 text-xs font-semibold">
                Nama Pengguna *
              </label>
              <input
                id="teacher-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="w-full h-10 px-3 bg-white rounded-sm shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-mono placeholder:text-gray-400 focus:outline-blue-800 transition"
              />
            </div>

            {/* Email (Readonly) */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="teacher-email" className="text-gray-900 text-xs font-semibold">
                Email *
              </label>
              <input
                id="teacher-email"
                type="email"
                disabled
                value={email}
                className="w-full h-10 px-3 bg-stone-100 rounded-sm outline outline-2 outline-offset-[-2px] outline-gray-400 text-gray-500 text-sm cursor-not-allowed select-none"
              />
            </div>

            {/* Nama Kelas */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="teacher-class" className="text-gray-900 text-xs font-semibold">
                Nama Kelas
              </label>
              <input
                id="teacher-class"
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="misal: PPLG A1"
                className="w-full h-10 px-3 bg-white rounded-sm outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm placeholder:text-gray-400 focus:outline-blue-800 transition"
              />
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-2.5 bg-red-100 border-2 border-red-800 text-red-900 font-mono text-xs shadow-[2px_2px_0px_0px_rgba(153,27,27,1.00)] flex items-start gap-2">
                <span className="font-bold">ERROR:</span>
                <span className="flex-1 break-words">{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2 flex justify-start">
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-5 bg-cyan-500 hover:bg-cyan-400 active:translate-x-0.5 active:translate-y-0.5 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 flex justify-center items-center gap-2 cursor-pointer transition disabled:opacity-50"
              >
                <span className="text-white text-sm font-semibold">
                  {loading ? 'Menyimpan...' : 'Simpan Profil'}
                </span>
              </button>
            </div>
          </div>
        </form>

        {/* Window Footer */}
        <div className="w-full h-7 px-3 bg-stone-200 border-t border-zinc-400 flex justify-between items-center select-none">
          <div className="text-gray-500 text-[9px] font-normal font-mono">
            THINKCODE / PROFIL AGEN
          </div>
          <div className="text-gray-500 text-[9px] font-normal font-mono">
            ONBOARDING TEACHER · FIRST LOGIN
          </div>
        </div>
      </div>
    </div>
  )
}
