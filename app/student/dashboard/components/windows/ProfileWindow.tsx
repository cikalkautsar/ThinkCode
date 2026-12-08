'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export interface StudentProfile {
  id: string
  full_name: string
  username: string
  email: string
  role: string
  institution: string
  subject?: string
  nis?: string
  class_name?: string
  group_name?: string
  onboarding_completed: boolean
}

interface ProfileWindowProps {
  profile: StudentProfile
  onUpdateProfile: (updated: Partial<StudentProfile>) => void
  onClose?: () => void
  onLogout: () => void
}

export default function ProfileWindow({
  profile,
  onUpdateProfile,
  onClose,
  onLogout,
}: ProfileWindowProps) {
  const supabase = createClient()

  // Form State
  const [fullName, setFullName] = useState(profile.full_name || 'Mavin Agrapraja')
  const [username, setUsername] = useState(profile.username || 'Mavinmuffin')
  const [nis, setNis] = useState(profile.nis || '2306115')
  const [groupCode, setGroupCode] = useState(profile.group_name || '')

  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [groupJoinedMsg, setGroupJoinedMsg] = useState('')

  // 3-digit Agent ID display (e.g. "027")
  const agentIdShort = profile.id
    ? profile.id.replace(/\D/g, '').slice(-3).padStart(3, '0')
    : '027'

  async function handleSaveProfile() {
    setSaving(true)
    setSuccessMsg('')

    try {
      // 1. Simpan ke database profiles di Supabase
      try {
        await supabase
          .from('profiles')
          .update({
            full_name: fullName.trim(),
            username: username.trim(),
            nis: nis.trim(),
          })
          .eq('id', profile.id)
      } catch (err) {
        console.warn('Gagal update profiles table:', err)
      }

      // 2. Simpan juga ke user_metadata sebagai cadangan persisten
      await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
          username: username.trim(),
          nis: nis.trim(),
        },
      })

      onUpdateProfile({
        full_name: fullName.trim(),
        username: username.trim(),
        nis: nis.trim(),
      })

      setSuccessMsg('Profil agen berhasil disimpan!')
      setTimeout(() => setSuccessMsg(''), 4000)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  function handleJoinGroup() {
    if (!groupCode.trim()) return
    setGroupJoinedMsg(`✓ Berhasil bergabung ke Kelompok ${groupCode.toUpperCase()}!`)
    setTimeout(() => setGroupJoinedMsg(''), 5000)
  }

  return (
    <div className="w-full flex flex-col justify-start items-start bg-stone-100 select-none">
      
      {/* 1. Sub-bar Breadcrumb */}
      <div className="w-full h-8 px-6 bg-stone-200 border-b border-zinc-400 flex justify-between items-center overflow-hidden shrink-0">
        <div className="text-gray-500 text-[10px] font-normal font-mono">
          DESKTOP / AKUN / PROFIL AGEN
        </div>
        <div className="text-cyan-900 text-[10px] font-semibold font-mono">
          {groupCode ? `TERGABUNG DI KELOMPOK ${groupCode.toUpperCase()}` : '1 / SISWA · BELUM BERKELOMPOK'}
        </div>
      </div>

      {/* 2. Header / Salam Sambutan */}
      <div className="w-full h-20 px-6 flex justify-between items-center overflow-hidden border-b border-stone-200 shrink-0">
        <div className="flex-1 flex flex-col justify-start items-start gap-1 overflow-hidden">
          <div className="text-gray-900 text-2xl sm:text-3xl font-semibold font-sans">
            Profil Agen
          </div>
          <div className="text-gray-500 text-xs font-normal font-sans">
            Identitas siap. Bergabunglah dengan tim untuk memulai misi pertamamu.
          </div>
        </div>

        {/* Info ID Agen Singkat */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 bg-sky-100 outline outline-1 outline-blue-800 flex items-center justify-center font-mono text-blue-900 font-bold text-xs shadow-xs">
            {agentIdShort}
          </div>
          <div className="flex flex-col justify-start items-start gap-[1px] font-mono">
            <div className="text-gray-500 text-[10px] font-normal">
              ID AGEN / {agentIdShort}
            </div>
            <div className="text-gray-900 text-sm font-semibold font-sans">
              {username}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Alert Messages */}
      {successMsg && (
        <div className="w-full px-6 py-2 bg-emerald-100 border-b border-emerald-700 text-emerald-900 font-mono text-xs font-bold">
          ✓ {successMsg}
        </div>
      )}
      <div className="w-full p-4 sm:p-6 flex flex-col lg:flex-row justify-start items-start gap-6 overflow-y-auto">
      
        <div className="w-full lg:w-80 p-5 bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col justify-start items-start gap-4 shrink-0">
          
          {/* Header 01 Identitas */}
          <div className="w-full flex items-center gap-2.5">
            <div className="w-6 h-6 bg-gray-900 flex justify-center items-center shrink-0">
              <span className="text-white text-xs font-semibold font-mono">01</span>
            </div>
            <h3 className="flex-1 text-gray-900 text-lg font-semibold font-sans">
              Identitas
            </h3>
          </div>

          {/* Form: Nama Lengkap */}
          <div className="w-full flex flex-col gap-1.5">
            <label className="text-gray-900 text-xs font-semibold font-sans">
              Nama lengkap *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masukkan nama lengkap..."
              className="w-full h-10 px-3 bg-white rounded-sm shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-normal font-sans focus:outline-blue-800 transition"
            />
          </div>

          {/* Form: Nama Pengguna */}
          <div className="w-full flex flex-col gap-1.5">
            <label className="text-gray-900 text-xs font-semibold font-sans">
              Nama Pengguna *
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username..."
              className="w-full h-10 px-3 bg-white rounded-sm shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-normal font-sans focus:outline-blue-800 transition"
            />
          </div>

          {/* Form: NIS */}
          <div className="w-full flex flex-col gap-1.5">
            <label className="text-gray-900 text-xs font-semibold font-sans">
              NIS *
            </label>
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Nomor Induk Siswa..."
              className="w-full h-10 px-3 bg-white rounded-sm shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-normal font-mono focus:outline-blue-800 transition"
            />
            <span className="text-gray-500 text-xs font-normal font-sans leading-4">
              Wajib diisi · hanya angka 0–7
            </span>
          </div>

          {/* Form: Email (Readonly) */}
          <div className="w-full flex flex-col gap-1.5">
            <label className="text-gray-900 text-xs font-semibold font-sans">
              Email *
            </label>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full h-10 px-3 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-400 text-gray-600 text-sm font-normal font-sans cursor-not-allowed select-none"
            />
          </div>

          {/* Akses Akun Badge */}
          <div className="w-full flex justify-between items-center pt-1 border-t border-stone-200">
            <span className="text-gray-500 text-xs font-normal font-sans">
              Akses akun
            </span>
            <div className="px-2 py-[3px] bg-stone-200 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 flex items-center">
              <span className="text-gray-500 text-[10px] font-semibold font-mono">
                SISWA
              </span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* KOLOM KANAN: 02 KELAS & 03 KELOMPOK (flex-1)            */}
        {/* ======================================================== */}
        <div className="flex-1 w-full flex flex-col gap-4">
          
          {/* Card 02: Kelas */}
          <div className="w-full p-5 bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-3">
            <div className="w-full flex items-center gap-2.5">
              <div className="w-6 h-6 bg-gray-900 flex justify-center items-center shrink-0">
                <span className="text-white text-xs font-semibold font-mono">02</span>
              </div>
              <h3 className="flex-1 text-gray-900 text-lg font-semibold font-sans">
                Kelas
              </h3>
              <div className="px-2 py-[3px] bg-emerald-50 rounded-sm outline outline-1 outline-offset-[-1px] outline-emerald-700 flex items-center">
                <span className="text-emerald-800 text-[10px] font-semibold font-mono">
                  TERGABUNG
                </span>
              </div>
            </div>

            <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-1">
              <div className="flex-1 flex flex-col gap-1">
                <span className="text-gray-500 text-xs font-normal font-sans">Nama kelas</span>
                <span className="text-gray-900 text-base font-semibold font-sans">
                  {profile.class_name || 'XI-PPLG 1'}
                </span>
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <span className="text-gray-500 text-xs font-normal font-sans">Guru pengampu</span>
                <span className="text-gray-900 text-base font-medium font-sans">
                  Cikal Kautsar Qadri S.Pd
                </span>
              </div>
            </div>

            <div className="w-full pt-2.5 border-t border-zinc-300 flex justify-between items-center text-xs">
              <div className="flex items-center gap-2">
                <span className="text-gray-500 font-sans">Kode kelas</span>
                <span className="text-blue-800 font-semibold font-mono">X1P1A26</span>
              </div>
              <div className="text-emerald-700 font-sans font-medium">
                ✓ Terhubung ke kelas
              </div>
            </div>
          </div>

          {/* Card 03: Kelompok */}
          <div className="w-full p-5 bg-white rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-4">
            <div className="w-full flex items-center gap-2.5">
              <div className="w-6 h-6 bg-gray-900 flex justify-center items-center shrink-0">
                <span className="text-white text-xs font-semibold font-mono">03</span>
              </div>
              <h3 className="flex-1 text-gray-900 text-lg font-semibold font-sans">
                Kelompok
              </h3>
              <div className="px-2 py-[3px] bg-stone-200 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 flex items-center">
                <span className="text-gray-500 text-[10px] font-semibold font-mono">
                  {groupCode ? 'TERGABUNG' : 'BELUM TERGABUNG'}
                </span>
              </div>
            </div>

            {/* Banner Ajakan Bergabung */}
            <div className="w-full py-2 flex items-center gap-4">
              <div className="flex-1 flex flex-col gap-1">
                <h4 className="text-gray-900 text-lg sm:text-xl font-semibold font-sans leading-tight">
                  Misi lebih seru bersama tim.
                </h4>
                <p className="text-gray-500 text-xs font-normal font-sans leading-5">
                  Minta kode kelompok dari ketua di kelas {profile.class_name || 'XI-PPLG 1'}.
                </p>
              </div>
            </div>

            {/* Input Gabung Kelompok */}
            <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-gray-900 text-xs font-semibold font-sans">
                  Kode Kelompok
                </label>
                <input
                  type="text"
                  value={groupCode}
                  onChange={(e) => setGroupCode(e.target.value)}
                  placeholder="Masukkan kode kelompok"
                  className="w-full h-10 px-3 bg-white rounded-sm shadow-[inset_2px_2px_0px_0px_rgba(14,26,38,0.13)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-mono placeholder:text-gray-400 focus:outline-blue-800 transition"
                />
              </div>
              <button
                type="button"
                onClick={handleJoinGroup}
                className="h-10 px-5 bg-cyan-500 hover:bg-cyan-400 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-white text-sm font-semibold font-sans flex items-center justify-center gap-2 cursor-pointer active:translate-y-0.5 transition"
              >
                Gabung Kelompok
              </button>
            </div>

            {groupJoinedMsg && (
              <div className="p-2 bg-emerald-50 border border-emerald-600 text-emerald-800 text-xs font-bold font-mono">
                {groupJoinedMsg}
              </div>
            )}

            <div className="flex items-center gap-2 text-emerald-700 text-xs font-sans">
              <span>✓</span>
              <span>Kelas sudah terhubung. Kamu dapat bergabung ke kelompok.</span>
            </div>

            {/* Kotak Petunjuk Sebelum Bergabung */}
            <div className="w-full p-4 bg-stone-100 outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-1.5">
              <span className="text-gray-900 text-xs font-semibold font-mono">
                SEBELUM BERGABUNG
              </span>
              <p className="text-gray-500 text-xs font-normal font-sans leading-5">
                Satu agen hanya dapat bergabung ke satu kelompok per sesi. Maksimal 3 anggota, termasuk ketua. Pastikan kelompok masih terbuka.
              </p>
            </div>

            <div className="text-gray-500 text-xs font-normal font-sans">
              Hanya siswa yang ditunjuk guru sebagai KETUA dapat membuat kelompok.
            </div>
          </div>
        </div>
      </div>

      {/* 4. Action Bar Bawah Sesuai Figma */}
      <div className="w-full h-20 px-6 border-t border-zinc-400 bg-stone-100 flex justify-between items-center gap-4 shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="text-red-700 hover:text-red-900 text-xs font-mono font-bold cursor-pointer"
        >
          [ KELUAR DARI AKUN / LOGOUT ]
        </button>

        <div className="flex items-center gap-3">
          <span className="text-gray-500 text-xs font-normal font-sans hidden sm:inline">
            * Wajib diisi
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 bg-stone-100 hover:bg-stone-200 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-semibold font-sans cursor-pointer active:translate-y-0.5 transition"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveProfile}
            className="h-10 px-5 bg-cyan-500 hover:bg-cyan-400 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-white text-sm font-semibold font-sans cursor-pointer active:translate-y-0.5 transition disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </div>
    </div>
  )
}
