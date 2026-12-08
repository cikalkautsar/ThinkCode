'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from '@/app/services/auth'

export default function LoginForm() {
  const router = useRouter()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  // Pastikan form DOM selalu bersih saat halaman login dibuka (tidak menyimpan sisa autofill browser)
  useEffect(() => {
    if (formRef.current) {
      formRef.current.reset()
    }
  }, [])

  async function handleLogin(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!identifier.trim() || !password) {
      setErrorMsg('Harap isi email atau username dan kata sandi!')
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const { redirectTo } = await signIn(identifier.trim(), password)
      router.push(redirectTo)
      router.refresh()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMsg(err.message)
      } else {
        setErrorMsg('Gagal masuk ke akun. Silakan periksa kembali email/username dan kata sandi Anda.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-stone-100 flex flex-col items-center justify-center">
      <div className="flex flex-col items-center mb-6">
        <img
          className="w-56 sm:w-64 h-auto object-contain mb-3 drop-shadow-sm"
          src="/logo.png"
          alt="ThinkCode Logo"
        />
        <h1 className="text-stone-900 text-4xl sm:text-5xl font-bold font-mono tracking-widest">
          LOG IN
        </h1>
      </div>

      <div className="w-full max-w-[512px] bg-stone-50 shadow-[6px_6px_0px_0px_rgba(27,28,25,1.00)] outline outline-2 outline-offset-[-2px] outline-stone-900 flex flex-col">
        <div className="h-9 px-3 bg-blue-800 border-b-2 border-stone-900 flex justify-between items-center select-none">
          <div className="flex items-center gap-2">
            <div className="text-stone-50 text-xs font-bold font-mono uppercase tracking-wide">
              thinkcode
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-gray-200 outline outline-1 outline-offset-[-1px] outline-stone-900 flex justify-center items-center text-stone-900 text-xs font-mono leading-none select-none">
              _
            </div>
            <div className="w-5 h-5 bg-gray-200 outline outline-1 outline-offset-[-1px] outline-stone-900 flex justify-center items-center text-stone-900 text-xs leading-none select-none">
              □
            </div>
            <div className="w-5 h-5 bg-orange-700 outline outline-1 outline-offset-[-1px] outline-stone-900 flex justify-center items-center text-white text-xs leading-none select-none">
              ✕
            </div>
          </div>
        </div>

        <form
          ref={formRef}
          onSubmit={handleLogin}
          autoComplete="off"
          className="p-6 flex flex-col gap-5"
        >
          {/* Hidden inputs untuk menangkap browser autofill agar tidak menimpa input form */}
          <input
            type="text"
            name="prevent_autofill_user"
            tabIndex={-1}
            autoComplete="off"
            style={{ display: 'none' }}
            aria-hidden="true"
          />
          <input
            type="password"
            name="prevent_autofill_pwd"
            tabIndex={-1}
            autoComplete="new-password"
            style={{ display: 'none' }}
            aria-hidden="true"
          />

          <div className="flex flex-col gap-2.5">
            <div className="pb-2 border-b border-stone-200 flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-sky-800 rounded-full" />
                <div className="text-gray-700 text-xs font-bold font-mono tracking-wide">
                  PORTAL MASUK SISTEM
                </div>
              </div>
              <span className="text-stone-500 text-[10px] font-mono tracking-wide uppercase">
                GURU / SISWA
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="login-identifier"
                  className="flex items-center gap-1 text-stone-900 text-xs font-bold font-mono tracking-wide"
                >
                  <span className="text-blue-900">&gt;</span> EMAIL / USERNAME
                </label>
                <span className="text-gray-700 text-[10px] font-bold font-mono tracking-wide">
                  [WAJIB]
                </span>
              </div>
              <input
                id="login-identifier"
                name="login_user_identifier"
                type="text"
                required
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="masukkan email atau username..."
                className="w-full px-3 py-2.5 bg-white shadow-[2px_2px_0px_0px_rgba(27,28,25,1.00)] outline outline-2 outline-offset-[-2px] outline-stone-900 text-stone-900 placeholder:text-gray-500 font-mono text-sm focus:bg-amber-50/20 focus:outline-blue-800 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="login-password"
                  className="flex items-center gap-1 text-stone-900 text-xs font-bold font-mono tracking-wide"
                >
                  <span className="text-blue-900">&gt;</span> PASSWORD / KATA SANDI
                </label>
                <button
                  type="button"
                  onClick={() => router.push('/forgot-password')}
                  className="text-blue-900 text-[10px] font-mono hover:underline cursor-pointer"
                >
                  LUPA KATA SANDI?
                </button>
              </div>
              <div className="relative w-full">
                <input
                  id="login-password"
                  name="login_user_password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="masukkan kata sandi..."
                  className="w-full pl-3 pr-10 py-2.5 bg-white shadow-[2px_2px_0px_0px_rgba(27,28,25,1.00)] outline outline-2 outline-offset-[-2px] outline-stone-900 text-stone-900 placeholder:text-gray-500 font-mono text-sm focus:bg-amber-50/20 focus:outline-blue-800 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-600 hover:text-stone-900 p-1 cursor-pointer transition-colors focus:outline-none"
                  title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/>
                      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/>
                      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/>
                      <path d="m2 2 20 20"/>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="pt-1 flex justify-between items-center">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 bg-white rounded-sm border border-neutral-500 accent-blue-900 cursor-pointer"
                />
                <span className="text-stone-900 text-xs font-bold font-mono tracking-wide">
                  INGAT SESI INVESTIGASI INI
                </span>
              </label>
              <span className="text-gray-500 text-[10px] font-mono">[24 JAM]</span>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-red-100 border-2 border-red-800 text-red-900 font-mono text-xs shadow-[2px_2px_0px_0px_rgba(153,27,27,1.00)] flex items-start gap-2">
                <span className="font-bold">⚠️ ERROR:</span>
                <span className="flex-1 break-words">{errorMsg}</span>
              </div>
            )}

            <div className="pt-2 flex flex-col">
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 bg-cyan-300 hover:bg-cyan-200 active:translate-x-0.5 active:translate-y-0.5 shadow-[4px_4px_0px_0px_rgba(27,28,25,1.00)] outline outline-2 outline-offset-[-2px] outline-stone-900 flex justify-center items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <span className="text-center text-cyan-800 text-xs font-bold font-mono tracking-wide">
                  {loading ? 'MEMVERIFIKASI...' : 'MASUK KE SISTEM'}
                </span>
                <img
                  src="/icons/tandaPanah.svg"
                  alt="icon"
                  className="w-3.5 h-3 object-contain"
                />
              </button>
            </div>
          </div>

          <div className="p-3 bg-stone-100 border border-slate-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex flex-col">
              <div className="text-gray-700 text-[10px] font-mono uppercase leading-4">
                BELUM MEMILIKI KREDENSIAL?
              </div>
              <div className="text-stone-900 text-sm font-semibold">
                Daftarkan akun Anda
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push('/signup')}
              className="px-3 py-1.5 bg-stone-50 hover:bg-white shadow-[2px_2px_0px_0px_rgba(27,28,25,1.00)] outline outline-2 outline-offset-[-2px] outline-stone-900 text-stone-900 text-xs font-bold font-mono tracking-wide cursor-pointer active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              DAFTAR AKUN BARU →
            </button>
          </div>
        </form>

        <div className="px-3 py-1.5 bg-stone-200 border-t-2 border-stone-900 flex justify-between items-center select-none">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-blue-900 rounded-full" />
            <div className="text-stone-900 text-[10px] font-mono leading-4">
              BUILD: v1.1.1-ThinkCode
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sky-800 text-xs font-bold font-mono tracking-wide">
              READY
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
