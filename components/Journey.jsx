'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useScroll, useSpring, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import { journey } from '@/data/journey'
import { projects } from '@/data/projects'
import StarField from '@/components/StarField'

const INTRO = 0.6 // porsi scroll untuk melihat lingkaran utuh dulu
const STEP_VH = 55 // jarak scroll per bintang
const ZOOM = 3.2
const HUES = [0, 28, -34, 14, -18]

const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b)
const lerp = (a, b, t) => a + (b - a) * t
// Judul di Perjalanan yang beda dari judul proyeknya
const ALIAS = { 'KelolaKelas Go Public': 'KelolaKelas Landing Page', 'KelolaKelas Goes Public': 'KelolaKelas Landing Page', 'Online Snake Shop': 'Toko Ular Online' }
const shot = (title) => projects.find((p) => p.title === (ALIAS[title] ?? title))?.mockup

function Story({ item, chapter }) {
  const img = shot(item.title)
  return (
    <article className={`grid gap-4 md:gap-6 rounded-3xl border border-[#A78BFA]/25 bg-[#120829]/90 p-5 md:p-7 shadow-[0_0_60px_rgba(124,58,237,.35)] ${img ? 'md:grid-cols-[1.1fr_1fr] md:items-center' : ''}`}>
      {img && (
        <div className="relative h-[18svh] md:h-[34svh] md:order-2 overflow-hidden rounded-2xl bg-[#1A0B3D]">
          <Image src={img} alt={item.title} fill sizes="(max-width: 768px) 90vw, 420px" className="object-contain" />
        </div>
      )}
      <div>
        <p className="font-mono text-[11px] tracking-widest uppercase text-[#E9D5FF]/60">✦ {chapter}</p>
        <p className="mt-2 font-mono text-sm text-accent">{item.date}</p>
        <h3 className="mt-1 text-2xl md:text-3xl font-bold">{item.title}</h3>
        <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-[#D8CCF5]">{item.story}</p>
      </div>
    </article>
  )
}

export default function Journey() {
  const { lang } = useLanguage()
  const j = journey[lang] ?? journey.id
  const items = j.items
  const n = items.length
  const chapters = items.reduce((all, x) => [...all, x.chapter ?? all[all.length - 1]], [])
  const reduced = useReducedMotion()

  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const pathRef = useRef(null)
  const galaxyRef = useRef(null)
  const starRefs = useRef([])
  const cardRef = useRef(null)
  const titleRef = useRef(null)
  const [active, setActive] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [up, setUp] = useState(false) // arah scroll terakhir
  const lastP = useRef(0)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  // Scroll hanya memilih tujuan; geraknya dianimasikan pegas supaya selalu mulus
  const posTarget = useMotionValue(0)
  const zoomTarget = useMotionValue(0)
  const pos = useSpring(posTarget, { stiffness: 60, damping: 18, restDelta: 0.001 })
  const zoom = useSpring(zoomTarget, { stiffness: 60, damping: 18, restDelta: 0.001 })

  // Posisi dihitung per frame langsung ke DOM, tanpa render ulang React
  const draw = useCallback(() => {
      const stage = stageRef.current
      if (!stage) return
      const w = stage.clientWidth
      const h = stage.clientHeight
      const rot = clamp(pos.get(), 0, n - 1)
      const zRaw = clamp(zoom.get())
      // sedikit mundur saat pindah planet
      const z = zRaw * (1 - 0.25 * Math.abs(Math.sin(Math.PI * rot)))
      const cx = w / 2
      const cy = h * 0.57
      const Rx = Math.min(w * 0.42, 540)
      const Ry = Math.min(h * 0.29, Rx * 0.9)
      // titik ke-k pada lengan spiral (k boleh pecahan)
      const at = (k) => {
        const u = k / (n - 1)
        const a = u * Math.PI * 3.2 + Math.PI * 0.9
        const rad = 0.28 + 0.72 * u
        return [cx + Math.cos(a) * rad * Rx, cy + Math.sin(a) * rad * Ry]
      }
      // kamera: dari tampak utuh, terbang ke planet yang aktif
      const [tx, ty] = at(rot)
      const lookX = lerp(cx, tx, z)
      const lookY = lerp(cy, ty, z)
      const screenY = lerp(cy, Math.max(h * 0.18, 128), z)
      const to = (x, y, k) => [cx + (x - lookX) * k, screenY + (y - lookY) * k]
      const scale = lerp(1, ZOOM, z)

      let d = ''
      for (let t = 0; t <= 150; t++) {
        const [x, y] = to(...at((t / 150) * (n - 1)), scale)
        d += `${t ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
      }
      pathRef.current.setAttribute('d', d)

      const [gx, gy] = to(cx, cy, lerp(1, 2.1, z))
      const galaxy = galaxyRef.current
      galaxy.style.width = `${Rx * 2.7}px`
      galaxy.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%) scale(${lerp(1, 2.1, z)}) scaleY(${(Ry / Rx) * 1.1}) rotate(${rot * 14}deg)`

      const current = Math.round(rot)
      starRefs.current.forEach((el, k) => {
        if (!el) return
        const [x, y] = to(...at(k), scale)
        const on = k === current
        el.style.transform = `translate(${x}px, ${y}px) scale(${on ? 1 + z * 3 : 1 + z * 0.7})`
        el.style.opacity = on ? 1 : lerp(1, 0.45, z)
        el.style.zIndex = on ? 2 : 1
        el.toggleAttribute('data-on', on)
      })

      const show = clamp((zRaw - 0.6) / 0.35) * clamp(1 - Math.abs(rot - posTarget.get()) * 2.2)
      const card = cardRef.current
      card.style.opacity = show
      card.style.transform = `translateY(${(1 - show) * 40}px) scale(${0.94 + show * 0.06})`
      card.style.visibility = show ? 'visible' : 'hidden'
      titleRef.current.style.opacity = 1 - clamp(z * 2.5)
    }, [n, pos, zoom, posTarget])

  const aim = useCallback(
    (p) => {
      if (p !== lastP.current) setUp(p < lastP.current)
      lastP.current = p
      const s = p * (n + INTRO) - INTRO
      const idx = clamp(Math.floor(s), 0, n - 1)
      posTarget.set(idx)
      zoomTarget.set(s < -0.15 ? 0 : 1)
      setActive(idx)
    },
    [n, posTarget, zoomTarget]
  )

  useMotionValueEvent(scrollYProgress, 'change', aim)
  useMotionValueEvent(pos, 'change', draw)
  useMotionValueEvent(zoom, 'change', draw)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    aim(scrollYProgress.get())
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    return () => ro.disconnect()
  }, [draw, aim, scrollYProgress, reduced, mounted])

  const goTo = (k) => {
    const el = sectionRef.current
    const start = el.getBoundingClientRect().top + window.scrollY
    const range = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: start + ((k + 0.5 + INTRO) / (n + INTRO)) * range, behavior: 'smooth' })
  }

  const heading = (
    <>
      <p className="font-mono text-xs tracking-widest uppercase text-accent">{j.eyebrow}</p>
      <h2 className="mt-2 text-3xl md:text-5xl font-bold leading-tight">
        {j.headline} <span className="text-accent">{j.headlineAccent}</span>
      </h2>
    </>
  )

  // Pengurangan gerak: daftar biasa
  if (mounted && reduced) {
    return (
      <section id="journey" className="relative px-6 py-24">
        <div className="max-w-3xl mx-auto">
          {heading}
          <ol className="mt-10 space-y-6">
            {items.map((item, i) => (
              <li key={item.title}>
                <Story item={item} chapter={chapters[i]} />
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section ref={sectionRef} id="journey" className="relative" style={{ height: `${(n + INTRO) * STEP_VH + 100}vh` }}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <img ref={galaxyRef} src="/space/galaxy.jpg" alt="" className="absolute left-0 top-0 max-w-none will-change-transform" />
          <StarField count={110} />
        </div>

        <svg aria-hidden="true" className="absolute inset-0 w-full h-full">
          <path ref={pathRef} fill="none" stroke="#E9D5FF" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="1 8" strokeLinecap="round" />
        </svg>

        <div ref={titleRef} className="absolute inset-x-0 top-24 px-5 text-center pointer-events-none">
          {heading}
          <p className="mt-2 text-xs md:text-sm text-[#D8CCF5]">{j.sub}</p>
        </div>

        {items.map((item, k) => (
          <button
            key={item.title}
            ref={(el) => {
              starRefs.current[k] = el
            }}
            type="button"
            onClick={() => goTo(k)}
            aria-label={`${item.date}: ${item.title}`}
            className="absolute left-0 top-0 -ml-5 -mt-5 w-10 h-10 grid place-items-center rounded-full opacity-0"
          >
            <span className="relative grid place-items-center" style={{ filter: `hue-rotate(${HUES[k % HUES.length]}deg)` }}>
              <span className={`orb ${item.chapter ? 'w-6 h-6' : 'w-4 h-4'}`} />
              {item.chapter && <span className="absolute w-10 h-3 rounded-[50%] border border-[#E9D5FF]/80 border-t-transparent -rotate-[18deg]" />}
            </span>
          </button>
        ))}

        <div className="absolute inset-x-0 top-[max(28%,172px)] bottom-20 flex justify-center items-start px-4 pointer-events-none">
          <div ref={cardRef} className={`pointer-events-auto max-h-full overflow-y-auto w-full invisible ${shot(items[active].title) ? 'max-w-4xl' : 'max-w-xl'}`}>
            <Story key={active} item={items[active]} chapter={chapters[active]} />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-4">
          <p aria-live="polite" className="rounded-full border border-white/10 bg-[#0D0620]/70 px-4 py-2 font-mono text-sm tabular-nums">
            {active + 1}<span className="text-muted">/{n}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              const el = sectionRef.current
              if (up) el.previousElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'end' })
              else el.nextElementSibling?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="rounded-full border border-white/20 bg-white/5 px-5 py-2 text-sm font-semibold hover:border-accent active:scale-[.97]"
          >
            {lang === 'en' ? 'Skip' : 'Lewati'} {up ? '↑' : '↓'}
          </button>
        </div>
      </div>
    </section>
  )
}
