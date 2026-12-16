'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useLanguage } from '@/context/LanguageContext'

const LINKS = [
  ['about', 'Tentang', 'About'],
  ['works', 'Karya', 'Works'],
  ['services', 'Layanan', 'Services'],
  ['journey', 'Perjalanan', 'Journey'],
  ['contact', 'Kontak', 'Contact'],
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { lang, toggleLang } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()

  function go(e, id) {
    e.preventDefault()
    setOpen(false)
    if (pathname === '/') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    else router.push('/?scrollTo=' + id)
  }

  const links = LINKS.map(([id, idLabel, enLabel]) => (
    <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} className="rounded-full px-4 py-2 text-sm text-[#D8CCF5] transition hover:bg-white/10 hover:text-white">
      {lang === 'en' ? enLabel : idLabel}
    </a>
  ))

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav className="mx-auto flex max-w-3xl items-center justify-between gap-2 rounded-full border border-white/10 bg-[#0D0620]/70 px-3 py-2 shadow-[0_8px_40px_rgba(124,58,237,.25)] backdrop-blur-xl">
        <button type="button" onClick={() => (pathname === '/' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : router.push('/'))} className="flex items-center gap-2 pl-2 font-extrabold tracking-widest">
          <img src="/space/logo.png" alt="" className="h-7 w-7" />
          FS
        </button>
        <div className="hidden md:flex">{links}</div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleLang} aria-label="Ganti bahasa / change language" className="glass rounded-full px-3 py-1.5 font-mono text-xs">
            {lang === 'id' ? 'ID' : 'EN'}
          </button>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="glass rounded-full px-3 py-1.5 text-sm md:hidden">
            {open ? '✕' : '☰'}
          </button>
        </div>
      </nav>
      {open && <div className="mx-auto mt-2 flex max-w-3xl flex-col rounded-3xl border border-white/10 bg-[#0D0620]/95 p-3 md:hidden">{links}</div>}
    </header>
  )
}
