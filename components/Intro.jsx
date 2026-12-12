'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'

const DURATION = 4200 // lama animasi pembuka (ms)
const KEY = 'fs-intro-seen'

export default function Intro() {
  const { lang } = useLanguage()
  const [phase, setPhase] = useState('play') // play -> leave -> done
  const canvasRef = useRef(null)

  // Sekali per kunjungan; dilewati juga untuk pengurangan gerak dan tautan ke bagian tertentu
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(KEY) === '1'
    } catch (_) {}
    const direct = window.location.search.includes('scrollTo') || window.location.hash
    if (seen || direct || window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPhase('done')
  }, [])

  useEffect(() => {
    if (phase === 'done') return
    if (phase === 'leave') {
      try {
        sessionStorage.setItem(KEY, '1')
      } catch (_) {}
      const id = setTimeout(() => setPhase('done'), 800)
      return () => clearTimeout(id)
    }
    const id = setTimeout(() => setPhase('leave'), DURATION)
    return () => clearTimeout(id)
  }, [phase])

  const running = phase !== 'done'

  useEffect(() => {
    if (!running) return
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [running])

  // Terbang menembus bintang: makin lama makin cepat
  useEffect(() => {
    if (!running) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const COLORS = ['#ffffff', '#e9d5ff', '#a78bfa', '#c026d3']
    let w = 0
    let h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const make = (z) => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z, c: COLORS[(Math.random() * COLORS.length) | 0] })
    const stars = Array.from({ length: window.innerWidth < 700 ? 260 : 520 }, () => make(Math.random()))
    let id
    let start
    let last
    const frame = (now) => {
      start ??= now
      const dt = Math.min((now - (last ?? now)) / 1000, 0.05)
      last = now
      const p = Math.min((now - start) / DURATION, 1)
      const speed = 0.08 + p * p * p * 1.6
      ctx.clearRect(0, 0, w, h)
      const size = Math.max(w, h) * 0.5
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        const tail = s.z + speed * 0.09
        s.z -= speed * dt
        if (s.z <= 0.03) {
          stars[i] = make(1)
          continue
        }
        const x = w / 2 + (s.x / s.z) * size * 0.35
        const y = h / 2 + (s.y / s.z) * size * 0.35
        const tx = w / 2 + (s.x / tail) * size * 0.35
        const ty = h / 2 + (s.y / tail) * size * 0.35
        ctx.strokeStyle = s.c
        ctx.globalAlpha = Math.min(1, (1 - s.z) * 1.4)
        ctx.lineWidth = Math.max(0.6, (1 - s.z) * 2.6)
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', resize)
    }
  }, [running])

  if (!running) return null

  return (
    <div className={`intro fixed inset-0 z-[100] overflow-hidden bg-[#05020C] transition duration-700 ${phase === 'leave' ? 'pointer-events-none scale-125 opacity-0' : ''}`}>
      <noscript>
        <style>{'.intro{display:none}'}</style>
      </noscript>
      <img src="/space/galaxy.jpg" alt="" className="intro-galaxy" />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="rise font-mono text-[11px] md:text-sm font-bold uppercase tracking-[0.45em] text-white [text-shadow:0_0_8px_#05020C,0_0_20px_#05020C]" style={{ animationDelay: '.4s' }}>
          {lang === 'en' ? 'Welcome to my portfolio' : 'Selamat datang di portofolio'}
        </p>
        <div className="intro-name mt-4">
          <p className="hero-name pl-[0.18em] text-[clamp(2.6rem,11vw,8rem)] font-extrabold leading-none tracking-[0.18em]">FERDYAN</p>
        </div>
      </div>
      <button type="button" onClick={() => setPhase('leave')} className="glass absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full px-6 py-2 text-sm font-semibold">
        {lang === 'en' ? 'Skip' : 'Lewati'}
      </button>
    </div>
  )
}
