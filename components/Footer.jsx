'use client'

import { useLanguage } from '@/context/LanguageContext'
import { socials } from '@/data/projects'

export default function Footer() {
  const { t } = useLanguage()
  const f = t.footer
  return (
    <footer className="relative border-t border-white/10 px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <p className="font-extrabold tracking-[0.35em]">FERDYAN</p>
          <p className="mt-1 text-sm text-muted">{f.tagline}</p>
        </div>
        <ul className="flex gap-3">
          {socials.map((s) => (
            <li key={s.platform}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="glass block rounded-full px-4 py-2 text-sm hover:text-accent">
                {s.platform}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-8 text-center text-xs text-muted">© {new Date().getFullYear()} {f.copyright}</p>
    </footer>
  )
}
