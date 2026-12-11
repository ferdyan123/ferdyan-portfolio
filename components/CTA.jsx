'use client'

import { useLanguage } from '@/context/LanguageContext'
import { siteConfig } from '@/data/projects'
import { formatWhatsApp } from '@/lib/utils'
import Section, { Reveal } from '@/components/Section'

export default function CTA() {
  const { t, lang } = useLanguage()
  const c = t.cta
  const message = lang === 'en' ? siteConfig.whatsappMessage_en : siteConfig.whatsappMessage
  return (
    <Section id="contact">
      <Reveal className="relative mx-auto max-w-3xl text-center">
        <div aria-hidden="true" className="radar">
          <i />
          <i />
          <i />
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent">{lang === 'en' ? 'Send a signal' : 'Kirim Sinyal'}</p>
        <h2 className="mt-4 text-4xl font-extrabold leading-tight md:text-6xl">
          {c.headlineLine1} <span className="grad">{c.headlineAccent}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-[#D8CCF5]">{c.sub}</p>
        <a href={formatWhatsApp(siteConfig.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-9 inline-block text-lg">
          {t.hero.ctaPrimary} →
        </a>
        <p className="mt-6 text-sm text-muted">{c.guaranteeBadge}</p>
      </Reveal>
    </Section>
  )
}
