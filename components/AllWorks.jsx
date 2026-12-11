'use client'

import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { apps, webs } from '@/data/works'
import Section, { Reveal } from '@/components/Section'
import Planet from '@/components/Planet'

export default function AllWorks() {
  const { lang } = useLanguage()
  const en = lang === 'en'
  const [tab, setTab] = useState('all')
  const groups = { all: [...apps, ...webs], app: apps, web: webs }
  return (
    <div className="pt-10">
      <Section eyebrow="Portfolio" title={en ? 'All of My' : 'Semua'} accent={en ? 'Projects' : 'Proyek Saya'} sub={en ? 'Apps and websites I have built.' : 'Aplikasi dan website yang sudah saya bangun.'}>
        <div className="mb-14 flex justify-center">
          <div className="glass flex gap-1 rounded-full p-1">
            {[['all', en ? 'All' : 'Semua'], ['app', en ? 'Apps' : 'Aplikasi'], ['web', 'Website']].map(([key, label]) => (
              <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`rounded-full px-4 py-2 text-sm font-semibold transition md:px-6 ${tab === key ? 'bg-[#7C3AED] shadow-[0_0_24px_rgba(124,58,237,.7)]' : 'text-muted hover:text-white'}`}>
                {label} · {groups[key].length}
              </button>
            ))}
          </div>
        </div>
        <div key={tab} className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
          {groups[tab].map((item, i) => (
            <Reveal key={item.title} delay={(i % 4) * 0.08}>
              <Planet item={item} lang={lang} />
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  )
}
