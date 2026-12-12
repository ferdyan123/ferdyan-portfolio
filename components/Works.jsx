'use client'

import Link from 'next/link'
import { useLanguage } from '@/context/LanguageContext'
import { apps, webs, featured } from '@/data/works'
import Section, { Reveal, ScrollFx } from '@/components/Section'
import Planet from '@/components/Planet'

export default function Works() {
  const { t, lang } = useLanguage()
  const w = t.works
  return (
    <Section id="works" eyebrow={w.eyebrow} title={w.headline} accent={w.headlineAccent} sub={w.sub} glow="right" className="!pt-12 md:!pt-14">
      <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((item, i) => (
          <ScrollFx key={item.title} y={120 + i * 40} rotate={i % 2 ? 10 : -10} className={i % 2 ? 'lg:mt-10' : ''}>
            <Planet item={item} lang={lang} />
          </ScrollFx>
        ))}
      </div>
      <Reveal className="mt-16 text-center">
        <Link href="/projects" className="btn-primary inline-block">
          {lang === 'en' ? 'See all projects' : 'Lihat proyek lainnya'} ({apps.length + webs.length}) →
        </Link>
      </Reveal>
    </Section>
  )
}
