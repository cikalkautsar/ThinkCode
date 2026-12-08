'use client'

import { useState } from 'react'

interface Message {
  sender: string
  time: string
  text: string
  isMe?: boolean
}

interface DiscussionWindowProps {
  studentName: string
}

export default function DiscussionWindow({ studentName }: DiscussionWindowProps) {
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'Nadia (Lead)', time: '09:40 UTC', text: 'Rekan detektif, coba periksa modul middleware di baris 42.' },
    { sender: 'Rian (Scout)', time: '09:44 UTC', text: 'Aku menemukan request status 200 aneh dari akun guest!' },
  ])
  const [input, setInput] = useState('')

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return

    const now = new Date()
    const utcHours = String(now.getUTCHours()).padStart(2, '0')
    const utcMinutes = String(now.getUTCMinutes()).padStart(2, '0')

    setMessages((prev) => [
      ...prev,
      {
        sender: studentName || 'Kamu (Analyst)',
        time: `${utcHours}:${utcMinutes} UTC`,
        text: input.trim(),
        isMe: true,
      },
    ])
    setInput('')
  }

  return (
    <div className="flex flex-col h-full font-mono text-xs">
      {/* Channel Header */}
      <div className="p-2.5 bg-stone-200 border-b border-stone-300 flex justify-between items-center text-[11px] text-gray-700">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="font-bold"># FORUM INVESTIGASI KELOMPOK ALFA</span>
        </div>
        <span className="text-[10px] text-gray-500">3 AGENT ONLINE</span>
      </div>

      {/* Messages Feed */}
      <div className="p-3 flex flex-col gap-2.5 flex-1 max-h-[320px] overflow-y-auto">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-2.5 rounded-xs outline outline-1 flex flex-col gap-1 ${
              msg.isMe
                ? 'bg-cyan-100 outline-cyan-800 ml-8'
                : 'bg-white outline-stone-300 mr-8'
            }`}
          >
            <div className="flex justify-between items-center text-[10px]">
              <span className="font-bold text-blue-900">{msg.sender}</span>
              <span className="text-gray-500">{msg.time}</span>
            </div>
            <div className="text-gray-900 text-xs leading-relaxed">{msg.text}</div>
          </div>
        ))}
      </div>

      {/* Chat Input Form */}
      <form onSubmit={handleSend} className="p-2.5 bg-stone-200 border-t border-stone-300 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ketik catatan investigasi untuk tim..."
          className="flex-1 px-3 py-2 bg-white outline outline-1 outline-gray-900 text-xs font-mono placeholder:text-gray-400 focus:outline-blue-800"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-cyan-300 hover:bg-cyan-200 outline outline-1 outline-gray-900 font-mono text-xs font-bold text-cyan-900 cursor-pointer shadow-[2px_2px_0px_0px_rgba(14,26,38,1.00)] active:translate-y-0.5"
        >
          KIRIM
        </button>
      </form>
    </div>
  )
}
