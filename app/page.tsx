import Image from 'next/image'
import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-4 overflow-hidden bg-white">
      <div className="flex h-60 w-120 items-center justify-center">
        <Image
          src="/logo.png"
          alt="ThinkCode"
          width={480}
          height={240}
          priority
          className="h-full w-full object-cover"
        />
      </div>

      <Link
        href="/login"
        className="flex h-14 w-60 items-center justify-center rounded-xl bg-slate-900 py-1 text-3xl font-bold text-white outline outline-1 outline-offset-[-1px] outline-white transition hover:bg-slate-700"
      >
        LOGIN
      </Link>

      <Link
        href="/signup"
        className="flex h-14 w-60 items-center justify-center rounded-xl bg-zinc-300 py-1 text-3xl font-bold text-black outline outline-1 outline-offset-[-1px] outline-black transition hover:bg-zinc-400"
      >
        SIGN UP
      </Link>
    </main>  
  );
}
