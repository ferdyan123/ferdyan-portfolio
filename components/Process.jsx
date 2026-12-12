'use client'

import { useRef, useState } from 'react'
import { useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import Section, { ScrollFx } from '@/components/Section'
import StarField from '@/components/StarField'

const COPY = {
  id: {
    eyebrow: 'Cara Kerja', title: 'Lima Tahap', accent: 'Menuju Rilis',
    steps: [
      ['Konsultasi', 'Ngobrolin kebutuhan, tujuan, dan batasan usaha Anda.'],
      ['Desain', 'Tampilan disepakati dulu sebelum ada kode.'],
      ['Bangun', 'Dikerjakan bertahap, Anda bisa pantau hasilnya.'],
      ['Uji', 'Dicek di HP dan laptop sampai jalan semua.'],
      ['Rilis', 'Online, serah terima, lalu didampingi.'],
    ],
    bonusEyebrow: 'Serah Terima', bonusTitle: 'Yang Anda dapat', bonusAccent: 'saat serah terima',
    bonus: [
      ['Revisi 14 hari', 'Penyesuaian kecil setelah serah terima.'],
      ['Bebas error 4 bulan', 'Error sistem diperbaiki tanpa biaya.'],
      ['Tutorial di dalam web', 'Panduan cara pakai langsung di website Anda.'],
      ['Video animasi tutorial', 'Cara pakai dijelaskan lewat video.'],
      ['Buku panduan', 'Langkah-langkah tertulis untuk Anda dan tim.'],
      ['Website sudah diuji', 'Dicek di HP dan laptop sebelum diserahkan.'],
      ['Kode proyek di GitHub', 'Link repositori berisi kode lengkap proyek Anda.'],
    ],
  },
  en: {
    eyebrow: 'Process', title: 'Five Stages', accent: 'to Launch',
    steps: [
      ['Consult', 'We talk through your needs, goals and limits.'],
      ['Design', 'The look is agreed before any code.'],
      ['Build', 'Built in stages you can follow.'],
      ['Test', 'Checked on phones and laptops.'],
      ['Launch', 'Live, handed over, then supported.'],
    ],
    bonusEyebrow: 'Handover', bonusTitle: 'What you get', bonusAccent: 'at handover',
    bonus: [
      ['14 days of revisions', 'Small adjustments after handover.'],
      ['4 months error warranty', 'System errors fixed at no cost.'],
      ['In-site tutorial', 'A usage guide built into your website.'],
      ['Animated tutorial video', 'How to use it, on video.'],
      ['User guide', 'Written steps for you and your team.'],
      ['Fully tested', 'Checked on phone and laptop before handover.'],
      ['Source code on GitHub', 'A repository link with your full project code.'],
    ],
  },
}

export default function Process() {
  const { lang } = useLanguage()
  const c = COPY[lang] ?? COPY.id
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const [count, setCount] = useState(1)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (p) => setCount(Math.min(5, Math.floor(p * 5.6) + 1)))
  const shown = reduced ? 5 : count

  return (
    <>
      <section ref={ref} id="process" className="relative h-[380vh]">
        <div className="sticky top-0 flex h-[100svh] min-h-[640px] flex-col justify-center overflow-hidden px-5 pt-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <StarField count={50} />
          </div>
          <div className="relative mx-auto w-full max-w-6xl">
            <div className="text-center">
              <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent">{c.eyebrow}</p>
              <h2 className="mt-2 text-2xl font-extrabold md:text-5xl">
                {c.title} <span className="grad">{c.accent}</span>
              </h2>
              <div className="mx-auto mt-3 h-1 w-48 lg:mt-5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#A78BFA] transition-all duration-500" style={{ width: `${shown * 20}%` }} />
              </div>
            </div>
            <ol className="mt-4 grid gap-2 lg:mt-12 lg:grid-cols-5 lg:gap-4 lg:pb-40">
              {c.steps.map(([title, desc], i) => (
                <li key={title} className="step">
                  <div className={`h-full transition duration-700 ease-out ${i < shown ? 'opacity-100' : 'translate-y-10 scale-95 opacity-0'}`} style={{ '--i': i }}>
                    <div className="card flex h-full items-start gap-3 !rounded-2xl !p-3 lg:block lg:!rounded-3xl lg:!p-6" style={i === shown - 1 ? { borderColor: '#C4B0FF', boxShadow: '0 0 50px rgba(124,58,237,.55)' } : undefined}>
                      <span className="grid h-9 w-9 shrink-0 place-items-center lg:h-11 lg:w-11 rounded-full bg-[#7C3AED] font-mono font-bold shadow-[0_0_28px_rgba(124,58,237,.8)]">{i + 1}</span>
                      <div>
                        <h3 className="font-bold lg:mt-5 lg:text-xl">{title}</h3>
                        <p className="text-[13px] leading-snug text-[#C9BEE8] lg:mt-2 lg:text-sm lg:leading-relaxed">{desc}</p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Section id="handover" eyebrow={c.bonusEyebrow} title={c.bonusTitle} accent={c.bonusAccent} glow="right">
        <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-3">
          {c.bonus.map(([title, desc], i) => (
            <li key={title} className="w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]">
              <ScrollFx x={[-90, 0, 90][i % 3]} y={80} className="h-full">
                <div className="card h-full !rounded-2xl !p-4 text-center md:!p-5">
                  <span aria-hidden="true" className={`world world-${i + 1}`} />
                  <h3 className="mt-3 text-sm font-bold md:text-base">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#C9BEE8]">{desc}</p>
                </div>
              </ScrollFx>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
