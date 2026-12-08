'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useTeacher, type TeacherProfile } from '../components/TeacherWorkspaceShell'

export default function TeacherProfilePage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const { profile, setProfile, initials } = useTeacher()

  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState<TeacherProfile>(profile)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  function handleStartEdit() {
    setDraft(profile)
    setErrorMsg('')
    setSuccessMsg('')
    setIsEditing(true)
  }

  async function handleSaveChanges() {
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const updated: TeacherProfile = {
        ...draft,
        full_name: draft.full_name.trim(),
        username: draft.username.trim(),
        institution: draft.institution.trim(),
        subject: draft.subject.trim(),
      }

      // 1. Simpan perubahan ke tabel profiles di Supabase
      const { error: dbError } = await supabase
        .from('profiles')
        .upsert(
          {
            id: updated.id,
            full_name: updated.full_name,
            username: updated.username,
            email: updated.email,
            institution: updated.institution,
            subject: updated.subject,
            role: 'guru',
            onboarding_completed: true,
          },
          { onConflict: 'id' }
        )

      if (dbError) throw dbError

      // 2. Simpan juga ke user_metadata Supabase Auth sebagai backup
      await supabase.auth.updateUser({
        data: {
          full_name: updated.full_name,
          username: updated.username,
          institution: updated.institution,
          subject: updated.subject,
          role: 'guru',
          onboarding_completed: true,
        },
      })

      setProfile(updated)
      setSuccessMsg('Profil berhasil disimpan!')
      setIsEditing(false)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Gagal menyimpan profil.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-gray-900 text-2xl sm:text-3xl font-semibold">
            Admin Profile
          </h1>
          <p className="text-gray-500 text-xs leading-5">
            Identitas pengajar dan pengaturan akun ThinkCode.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-10 px-4 bg-stone-200 hover:bg-stone-300 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-semibold cursor-pointer transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveChanges}
                className="h-10 px-4 bg-cyan-500 hover:bg-cyan-400 active:translate-x-0.5 active:translate-y-0.5 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-white text-sm font-semibold cursor-pointer transition disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              className="h-10 px-4 bg-cyan-500 hover:bg-cyan-400 active:translate-x-0.5 active:translate-y-0.5 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-white text-sm font-semibold cursor-pointer transition"
            >
              Edit Profil
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="p-2.5 bg-emerald-100 border-2 border-emerald-800 text-emerald-900 font-mono text-xs shadow-[2px_2px_0px_0px_rgba(6,95,70,1.00)]">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-2.5 bg-red-100 border-2 border-red-800 text-red-900 font-mono text-xs shadow-[2px_2px_0px_0px_rgba(153,27,27,1.00)]">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-col lg:flex-row items-start gap-5">
        <div className="w-full lg:w-80 shrink-0 p-5 bg-white rounded outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-900 text-base font-semibold">
              Profil guru
            </span>
            <span className="px-2 py-[3px] bg-stone-200 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 text-gray-500 text-[10px] font-semibold font-mono">
              TERVERIFIKASI
            </span>
          </div>
          <div className="w-20 h-20 bg-sky-100 outline outline-2 outline-offset-[-2px] outline-gray-900 flex justify-center items-center text-blue-800 text-3xl font-mono">
            {initials}
          </div>

          <div>
            <div className="text-gray-900 text-lg font-semibold leading-tight">
              {profile.full_name}
            </div>
            <div className="text-gray-500 text-xs font-mono mt-1 break-all">
              {profile.email}
            </div>
          </div>

          <div className="px-2 py-[3px] self-start bg-sky-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 text-gray-500 text-[10px] font-semibold font-mono">
            GURU / FASILITATOR
          </div>

          <div className="flex flex-col gap-1 text-xs">
            <div className="text-gray-900 font-medium">
              {profile.institution || <span className="text-gray-400 italic">Institusi belum diatur</span>}
            </div>
            <div className="text-gray-500">
              Mata pelajaran: {profile.subject || <span className="text-gray-400 italic">Belum diatur</span>}
            </div>
          </div>

          <div className="p-3 bg-stone-200 rounded-sm outline outline-1 outline-offset-[-1px] outline-zinc-400 text-gray-500 text-xs leading-relaxed">
            Akun pengelola pembelajaran. Ranking dan analitik hanya dapat dilihat guru/admin.
          </div>
        </div>

        <div className="flex-1 w-full flex flex-col gap-5">
          <div className="p-5 bg-white rounded outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-4">
            <h2 className="text-gray-900 text-base font-semibold">
              Informasi akun
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-900 text-xs font-semibold">
                  Nama lengkap
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.full_name}
                    onChange={(e) => setDraft({ ...draft, full_name: e.target.value })}
                    className="w-full h-10 px-3 bg-white rounded-sm outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm focus:outline-blue-800 transition"
                  />
                ) : (
                  <div className="min-h-10 px-3 py-2.5 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm">
                    {profile.full_name}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-gray-900 text-xs font-semibold">
                  Nama pengguna
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.username}
                    onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                    className="w-full h-10 px-3 bg-white rounded-sm outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-mono focus:outline-blue-800 transition"
                  />
                ) : (
                  <div className="min-h-10 px-3 py-2.5 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm font-mono">
                    {profile.username}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-gray-900 text-xs font-semibold">
                Email institusi
              </label>
              <div className="min-h-10 px-3 py-2.5 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-500 text-sm cursor-not-allowed select-none">
                {profile.email}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-900 text-xs font-semibold">
                  Institusi
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.institution}
                    placeholder="Masukkan nama institusi / sekolah..."
                    onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
                    className="w-full h-10 px-3 bg-white rounded-sm outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm focus:outline-blue-800 transition"
                  />
                ) : (
                  <div className="min-h-10 px-3 py-2.5 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm">
                    {profile.institution || (
                      <span className="text-gray-400 italic">Belum diatur (Klik Edit Profil)</span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-900 text-xs font-semibold">
                  Mata pelajaran
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.subject}
                    placeholder="Masukkan mata pelajaran..."
                    onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                    className="w-full h-10 px-3 bg-white rounded-sm outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm focus:outline-blue-800 transition"
                  />
                ) : (
                  <div className="min-h-10 px-3 py-2.5 bg-stone-100 rounded-sm outline outline-1 outline-offset-[-1px] outline-gray-900 text-gray-900 text-sm">
                    {profile.subject || (
                      <span className="text-gray-400 italic">Belum diatur (Klik Edit Profil)</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-5 bg-white rounded outline outline-1 outline-offset-[-1px] outline-zinc-400 flex flex-col gap-3">
            <h2 className="text-gray-900 text-base font-semibold">
              Keamanan akun
            </h2>
            <p className="text-gray-500 text-xs leading-5">
              Kata sandi tersimpan aman di Supabase Auth. Email pemulihan sudah terverifikasi.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => router.push('/update-password')}
                className="h-10 px-4 bg-stone-100 hover:bg-stone-200 active:translate-x-0.5 active:translate-y-0.5 rounded-sm shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] outline outline-2 outline-offset-[-2px] outline-gray-900 text-gray-900 text-sm font-semibold cursor-pointer transition"
              >
                Ubah Kata Sandi
              </button>
              <div className="px-2 py-[3px] bg-gray-200 rounded-sm outline outline-1 outline-offset-[-1px] outline-green-800 text-green-800 text-[10px] font-semibold font-mono">
                EMAIL TERVERIFIKASI
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
