import { createClient } from '@/utils/supabase/client'

export interface SignInResult {
  redirectTo: string
  role: string
  onboardingCompleted: boolean
}

async function resolveEmailFromIdentifier(
  supabase: ReturnType<typeof createClient>,
  identifier: string
): Promise<string> {
  const cleanIdentifier = identifier.trim()

  if (!cleanIdentifier) {
    throw new Error('Harap isi email atau username!')
  }

  // Jika input mengandung '@', perlakukan sebagai email langsung
  if (cleanIdentifier.includes('@')) {
    return cleanIdentifier
  }

  // Escape karakter wildcard SQL LIKE ('%', '_', '\')
  const escapedUsername = cleanIdentifier.replace(/[\\%_]/g, (char) => `\\${char}`)

  // 1. Cari email berdasarkan username di tabel profiles (case-insensitive)
  const { data: matchedProfiles, error: profileLookupError } = await supabase
    .from('profiles')
    .select('email, username')
    .ilike('username', escapedUsername)
    .limit(5)

  const exactMatch = matchedProfiles?.find(
    (item) =>
      typeof item.username === 'string' &&
      item.username.toLowerCase() === cleanIdentifier.toLowerCase() &&
      typeof item.email === 'string' &&
      item.email.includes('@')
  )

  if (exactMatch?.email) {
    return exactMatch.email
  }

  // 2. Fallback melalui RPC SECURITY DEFINER jika RLS membatasi SELECT anon pada profiles
  const { data: rpcEmail, error: rpcError } = await supabase.rpc('get_email_by_username', {
    p_username: cleanIdentifier,
  })

  if (!rpcError && typeof rpcEmail === 'string' && rpcEmail.includes('@')) {
    return rpcEmail
  }

  if (profileLookupError) {
    console.warn('Lookup username pada profiles gagal:', profileLookupError.message)
  }

  throw new Error(
    'Username tidak ditemukan. Pastikan username benar atau coba masuk menggunakan email.'
  )
}

export async function signIn(
  identifier: string,
  password: string
): Promise<SignInResult> {
  const supabase = createClient()
  const loginEmail = await resolveEmailFromIdentifier(supabase, identifier)

  // 1. Login user melalui Supabase Auth menggunakan email hasil resolusi
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password,
  })

  if (authError) {
    if (authError.message === 'Invalid login credentials') {
      throw new Error('Email/username atau kata sandi salah.')
    }
    throw authError
  }
  if (!authData.user) throw new Error('Pengguna tidak ditemukan.')

  // 2. Ambil profil pengguna dari database menggunakan select('*') dan maybeSingle()
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authData.user.id)
    .maybeSingle()

  if (profileError) {
    console.error('Error saat mengambil profil:', profileError.message || profileError)
  }

  // 3. Deteksi role otomatis: ambil dari database profiles, fallback ke user_metadata
  const userMetadata = authData.user.user_metadata || {}
  const rawRole = (profile?.role || userMetadata.role || 'siswa').toString().toLowerCase()
  const role = (rawRole === 'guru' || rawRole === 'facilitator' || rawRole === 'teacher')
    ? 'guru'
    : 'siswa'

  // 4. Cek status onboarding dari database atau user_metadata (jika salah satu true, berarti sudah onboarding)
  const onboardingCompleted = Boolean(
    profile?.onboarding_completed || userMetadata.onboarding_completed
  )

  // Pastikan email dan username tersinkron di tabel profiles untuk login username berikutnya
  try {
    if (!profile && authData.user.email) {
      await supabase.from('profiles').upsert(
        {
          id: authData.user.id,
          email: authData.user.email,
          username: userMetadata.username || authData.user.email.split('@')[0],
          full_name: userMetadata.full_name || userMetadata.name || '',
          role,
          onboarding_completed: role === 'guru' ? true : onboardingCompleted,
        },
        { onConflict: 'id' }
      )
    } else if (profile && (!profile.email || (!profile.username && userMetadata.username))) {
      const updates: Record<string, string> = {}
      if (!profile.email && authData.user.email) updates.email = authData.user.email
      if (!profile.username && userMetadata.username) updates.username = userMetadata.username
      if (Object.keys(updates).length > 0) {
        await supabase.from('profiles').update(updates).eq('id', authData.user.id)
      }
    }
  } catch {
    // Abaikan error sinkronisasi agar proses login tetap berjalan
  }

  // 5. Tentukan halaman tujuan secara otomatis (Smart Routing):
  // - Guru -> langsung ke Dashboard Guru (/teacher/dashboard) tanpa onboarding
  // - Siswa -> jika belum onboarding ke /onboarding/student, jika sudah ke /student/dashboard
  let redirectTo = ''
  if (role === 'guru') {
    redirectTo = '/teacher/dashboard'
  } else if (!onboardingCompleted) {
    redirectTo = '/onboarding/student'
  } else {
    redirectTo = '/student/dashboard'
  }

  return { redirectTo, role, onboardingCompleted }
}

export async function completeOnboarding(): Promise<string> {
  const supabase = createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) throw new Error('Sesi pengguna tidak valid.')

  const userMetadata = user.user_metadata || {}
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  const rawRole = profile?.role || userMetadata.role || 'siswa'
  const role = (rawRole === 'guru' || rawRole === 'facilitator' || rawRole === 'teacher')
    ? 'guru'
    : 'siswa'

  // Update status onboarding di tabel profiles
  try {
    await supabase
      .from('profiles')
      .update({ onboarding_completed: true })
      .eq('id', user.id)
  } catch (err) {
    console.warn('Gagal update profiles.onboarding_completed:', err)
  }

  // Simpan juga ke auth metadata sebagai backup
  try {
    await supabase.auth.updateUser({
      data: { onboarding_completed: true },
    })
  } catch (err) {
    console.warn('Gagal update auth.metadata:', err)
  }

  return role === 'guru' ? '/teacher/dashboard' : '/student/dashboard'
}

export async function signOutUser(): Promise<void> {
  const supabase = createClient()
  await supabase.auth.signOut()
  if (typeof window !== 'undefined') {
    window.sessionStorage.clear()
    window.location.href = '/login'
  }
}

