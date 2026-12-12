'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { siteConfig } from '@/data/projects'
import { formatWhatsApp } from '@/lib/utils'
import { useLanguage } from '@/context/LanguageContext'
import StarField from '@/components/StarField'
import ShootingStars from '@/components/ShootingStars'

// depth = seberapa jauh batu ikut gerak kursor
const ROCKS = [
  { src: 1, size: 'w-[clamp(70px,11vw,170px)]', pos: 'left-[3%] top-[18%]', depth: 34, dur: 9 },
  { src: 2, size: 'w-[clamp(48px,7vw,104px)]', pos: 'right-[8%] top-[15%]', depth: 20, dur: 7 },
  { src: 3, size: 'w-[clamp(90px,15vw,230px)]', pos: '-right-[3%] top-[54%]', depth: 52, dur: 11 },
  { src: 2, size: 'w-[clamp(34px,4vw,60px)]', pos: 'left-[15%] top-[60%]', depth: 14, dur: 6 },
  { src: 1, size: 'w-[34px]', pos: 'right-[24%] top-[46%] hidden md:block', depth: 8, dur: 8 },
]

// Angka naik dari 0; "2–3" dibiarkan apa adanya
function Count({ value }) {
  const m = value.match(/^(\d+)(\D*)$/)
  const target = m && !value.includes('–') ? Number(m[1]) : 0
  const [n, setN] = useState(target)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!target || reduced) return
    let id
    let start
    const tick = (now) => {
      start ??= now
      const p = Math.min((now - start) / 1400, 1)
      setN(Math.round(target * (1 - (1 - p) ** 3)))
      if (p < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [target, reduced])

  return target ? `${n}${m[2]}` : value
}

export default function Hero() {
  const { t } = useLanguage()
  const h = t.hero
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const planetY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 140])
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 90])

  const move = (e) => {
    if (reduced || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }

  return (
    <section
      ref={ref}
      onPointerMove={move}
      className="relative w-full overflow-hidden flex flex-col"
      style={{ minHeight: 'max(100svh, 700px)', background: 'linear-gradient(#07040F 0%, #12082B 55%, #1A0B3D 100%)' }}
    >
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <motion.div style={{ y: planetY }} className="absolute inset-0">
          <Image src="/space/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-bottom" />
        </motion.div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_38%,rgba(7,4,15,.55),transparent)]" />
        <StarField count={60} />
        <ShootingStars className="in-hero" />

        {ROCKS.map((r, i) => (
          <div
            key={i}
            className={`absolute ${r.pos} ${r.size}`}
            style={{ transform: `translate(calc(var(--mx, 0) * ${r.depth}px), calc(var(--my, 0) * ${r.depth}px))`, transition: 'transform .5s ease-out' }}
          >
            <img
              src={`/space/rock${r.src}.png`}
              alt=""
              width="420"
              height="420"
              className="rock w-full h-auto"
              style={{ animationDuration: `${r.dur}s`, animationDelay: `-${i * 1.7}s` }}
            />
          </div>
        ))}

        <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <motion.div style={{ y: titleY }} className="relative flex flex-col items-center text-center px-5 pt-[max(112px,16vh)]">
        <h1 className="rise mt-4 font-extrabold leading-none" style={{ animationDelay: '.1s' }}>
          <span className="hero-name block text-[clamp(2.9rem,12.5vw,11rem)] tracking-[0.18em] pl-[0.18em]">FERDYAN</span>
          <span className="sr-only"> Syahwal, web developer freelance</span>
        </h1>

        <p className="rise mt-5 max-w-xl text-base md:text-xl leading-relaxed text-[#D8CCF5]" style={{ animationDelay: '.2s' }}>
          {h.headlineLine1} {h.headlineAccent} {h.headlineLine2} {h.headlineLine3}
        </p>

        <div className="rise mt-7 flex justify-center gap-2.5 whitespace-nowrap md:gap-3" style={{ animationDelay: '.3s' }}>
          <a
            href={formatWhatsApp(siteConfig.whatsapp, siteConfig.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#7C3AED] px-4 py-3 text-sm md:px-7 md:text-base font-semibold shadow-[0_0_32px_rgba(124,58,237,.65)] transition hover:bg-[#8B5CF6] active:scale-[.97]"
          >
            {h.ctaPrimary}
          </a>
          <a
            href="#works"
            className="rounded-full border border-white/20 bg-white/5 backdrop-blur px-4 py-3 text-sm md:px-7 md:text-base font-semibold transition hover:border-[#A78BFA] hover:bg-white/10 active:scale-[.97]"
          >
            {h.ctaSecondary}
          </a>
        </div>
      </motion.div>

      <dl className="rise relative mx-auto mt-8 mb-10 grid w-[min(92vw,640px)] grid-cols-3 gap-2.5 md:gap-4" style={{ animationDelay: '.45s' }}>
        {h.stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse items-center justify-end rounded-2xl border border-[#C4B0FF]/30 bg-gradient-to-b from-[#7C3AED]/40 to-[#0D0620]/75 px-2 py-4 text-center shadow-[0_10px_40px_rgba(124,58,237,.4)] backdrop-blur-md">
            <dt className="mt-1 text-[11px] leading-tight text-[#E9D5FF] md:text-xs">{s.label}</dt>
            <dd className="grad font-mono text-3xl font-extrabold md:text-4xl">
              <Count value={s.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
