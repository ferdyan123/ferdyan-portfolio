'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { siteConfig } from '@/data/projects'
import { formatWhatsApp } from '@/lib/utils'
import Section, { Reveal } from '@/components/Section'
import StarField from '@/components/StarField'

export default function ProjectView({ project: p, next, shots }) {
  const { lang } = useLanguage()
  const en = lang === 'en'
  const pick = (key) => (en && p[`${key}_en`]) || p[key]
  const facts = [[en ? 'Role' : 'Peran', p.role], [en ? 'Duration' : 'Durasi', pick('duration')], [en ? 'Year' : 'Tahun', p.year]].filter(([, value]) => value)

  return (
    <>
      <header className="relative overflow-hidden px-5 pb-16 pt-32 text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image src="/space/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-top opacity-70" />
          <StarField count={60} />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-bg to-transparent" />
        </div>
        <div className="relative mx-auto max-w-4xl">
          <Link href="/projects" className="glass inline-block rounded-full px-4 py-2 text-sm">← {en ? 'All projects' : 'Semua proyek'}</Link>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.35em] text-accent">{p.category}</p>
          <h1 className="hero-name mt-3 text-4xl font-extrabold leading-tight md:text-7xl">{p.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-[#D8CCF5]">{pick('shortDesc')}</p>
          <dl className="glass mx-auto mt-8 grid max-w-2xl auto-cols-fr grid-flow-col divide-x divide-white/10 rounded-2xl">
            {facts.map(([label, value]) => (
              <div key={label} className="px-2 py-4">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-1 text-sm font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          {p.mockup && (
            <div className="relative mt-12 aspect-[16/10] overflow-hidden rounded-3xl border border-[#A78BFA]/30 shadow-[0_30px_100px_rgba(124,58,237,.5)]">
              <Image src={p.mockup} alt={p.title} fill sizes="(max-width: 900px) 92vw, 896px" className="object-cover" />
            </div>
          )}
        </div>
      </header>

      <Section eyebrow={en ? 'Story' : 'Cerita'} title={en ? 'About this' : 'Tentang'} accent={en ? 'project' : 'proyek ini'}>
        <Reveal className="mx-auto max-w-3xl space-y-5 leading-relaxed text-[#D8CCF5]">
          {pick('overview')?.split('\n\n').map((text) => <p key={text}>{text}</p>)}
        </Reveal>
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {pick('highlights')?.map((text, i) => (
            <li key={text}>
              <Reveal delay={(i % 2) * 0.1} className="h-full">
                <div className="card flex h-full items-start gap-4 !p-5">
                  <span aria-hidden="true" className="orb mt-0.5 h-6 w-6 shrink-0" />
                  <p className="text-sm leading-relaxed">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <ul className="mt-10 flex flex-wrap justify-center gap-3">
          {p.tech?.map((name) => (
            <li key={name} className="glass rounded-full px-5 py-2 font-mono text-sm">✦ {name}</li>
          ))}
        </ul>
      </Section>

      {shots.length > 0 && (
        <Section eyebrow={en ? 'Screens' : 'Tampilan'} title={en ? 'Inside the' : 'Isi di'} accent={en ? 'product' : 'dalamnya'} glow="right">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {shots.map((s) => (
              <Reveal key={s.src} className="h-full">
                <figure className="flex h-full items-center justify-center rounded-2xl border border-[#A78BFA]/25 bg-[#120829]/70 p-3">
                  <Image src={s.src} alt={`${p.title}: ${s.name}`} width={1200} height={800} sizes="(max-width: 768px) 92vw, 560px" className="h-auto w-full rounded-xl" />
                </figure>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      <Section>
        <Reveal className="text-center">
          <h2 className="text-3xl font-extrabold md:text-5xl">
            {en ? 'Want something' : 'Mau yang'} <span className="grad">{en ? 'like this?' : 'seperti ini?'}</span>
          </h2>
          <a href={formatWhatsApp(siteConfig.whatsapp, en ? siteConfig.whatsappMessage_en : siteConfig.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8 inline-block">
            {en ? 'Contact via WhatsApp' : 'Hubungi via WhatsApp'} →
          </a>
          <Link href={`/projects/${next.slug}`} className="card mx-auto mt-14 block max-w-md">
            <span className="block text-xs text-muted">{en ? 'Next project' : 'Proyek berikutnya'}</span>
            <span className="mt-1 block text-xl font-bold">{next.title} →</span>
          </Link>
        </Reveal>
      </Section>
    </>
  )
}
