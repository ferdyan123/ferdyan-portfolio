'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, useMotionValue, useTransform, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import { skillsData } from '@/components/Skills'
import Section, { Reveal, ScrollFx } from '@/components/Section'

const STRAP = 96

function IdCard() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-160, 160], [14, -14])
  const length = useTransform([x, y], ([dx, dy]) => Math.hypot(dx, STRAP + dy) + 4)
  const angle = useTransform([x, y], ([dx, dy]) => (Math.atan2(-dx, STRAP + dy) * 180) / Math.PI)
  const reduced = useReducedMotion()
  return (
    <div className="relative mx-auto w-[260px]">
      <div className={reduced ? 'relative' : 'swing relative'} style={{ paddingTop: STRAP }}>
        <motion.div aria-hidden="true" style={{ height: length, rotate: angle, originX: 0.5, originY: 0 }} className="absolute left-[calc(50%-14px)] top-0 w-7 bg-[repeating-linear-gradient(180deg,#7C3AED_0_14px,#5B21B6_14px_28px)] shadow-[0_0_20px_rgba(124,58,237,.6)]" />
        <motion.div
          drag
          dragSnapToOrigin
          dragElastic={0.6}
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          style={{ x, y, rotate, originX: 0.5, originY: 0, touchAction: 'pan-y' }}
          className="relative flex w-[260px] cursor-grab flex-col items-center active:cursor-grabbing"
        >
          <div aria-hidden="true" className="h-5 w-10 rounded-md bg-gradient-to-b from-zinc-200 to-zinc-500" />
          <div className="-mt-1 w-full rounded-3xl bg-gradient-to-br from-[#C4B0FF] via-[#7C3AED]/60 to-transparent p-px shadow-[0_30px_80px_rgba(124,58,237,.45)]">
          <div className="rounded-3xl bg-[#100724] p-3">
            <div className="relative h-72 overflow-hidden rounded-2xl bg-[#1A0B3D]">
              <Image src="/profile.png" alt="Ferdyan Syahwal" fill sizes="260px" className="pointer-events-none object-cover object-top" />
            </div>
            <div className="flex items-center justify-between px-1 pt-3 pb-1">
              <div>
                <p className="font-bold">Ferdyan Syahwal</p>
                <p className="font-mono text-[11px] text-accent">WEB DEVELOPER</p>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-[#4ADE80] shadow-[0_0_10px_#4ADE80]" />
            </div>
          </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function About() {
  const { t, lang } = useLanguage()
  const a = t.about
  const [filter, setFilter] = useState(0)
  const keys = ['All', 'Frontend', 'Backend', 'Tools']
  const tools = filter ? skillsData.filter((s) => s.category === keys[filter]) : skillsData
  return (
    <Section id="about" className="!pb-8 md:!pb-10">
      <div className="grid items-center gap-14 md:grid-cols-[300px_1fr]">
        <ScrollFx x={-180} y={40} rotate={-8}>
          <IdCard />
        </ScrollFx>
        <ScrollFx x={180} y={40}>
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent">{a.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight md:text-5xl">
            {a.headlineLine1} <span className="grad">{a.headlineAccent}</span>
          </h2>
          <p className="mt-6 leading-relaxed text-[#D8CCF5]">
            {a.paragraph1Pre}
            <strong>{a.paragraph1Name}</strong>
            {a.paragraph1Mid}
            <strong>{a.paragraph1Bold}</strong>
            {a.paragraph1End}
          </p>
          <p className="mt-4 leading-relaxed text-muted">{a.paragraph2}</p>
          <a href="#journey" className="btn-primary mt-8 inline-block">
            {lang === 'en' ? 'See my journey' : 'Lihat perjalanan saya'} →
          </a>
        </ScrollFx>
      </div>
      <Reveal className="mt-24 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent">{t.skills.eyebrow}</p>
        <h3 className="mt-3 text-2xl font-extrabold md:text-4xl">{t.skills.headline}</h3>
        <p className="mt-2 text-muted">{t.skills.sub}</p>
      </Reveal>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {t.skills.categories.map((label, i) => (
          <button key={label} type="button" aria-pressed={filter === i} onClick={() => setFilter(i)} className={`rounded-full px-5 py-2 text-sm font-semibold transition ${filter === i ? 'bg-[#7C3AED] shadow-[0_0_24px_rgba(124,58,237,.7)]' : 'glass text-muted hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>
      <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-2.5 md:max-w-4xl md:gap-4">
        {tools.map((s, i) => (
          <li key={s.name}>
            <ScrollFx y={60} rotate={i % 2 ? 8 : -8}>
              <div className="card flex w-[76px] flex-col items-center !rounded-xl !p-2.5 md:w-[128px] md:!rounded-2xl md:!p-4">
                <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg [&_svg]:h-5 [&_svg]:w-5 md:h-14 md:w-14 md:rounded-xl md:[&_svg]:h-8 md:[&_svg]:w-8" style={{ background: s.bg }} dangerouslySetInnerHTML={{ __html: s.svg }} />
                <span className="mt-2 font-mono text-[10px] md:mt-3 md:text-xs">{s.name}</span>
              </div>
            </ScrollFx>
          </li>
        ))}
      </ul>
    </Section>
  )
}
