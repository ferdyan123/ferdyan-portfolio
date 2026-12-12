'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import StarField from '@/components/StarField'

// Animasi yang mengikuti posisi scroll (bolak-balik)
export function ScrollFx({ children, x = 0, y = 90, rotate = 0, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'start 0.6'] })
  const tx = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : x, 0])
  const ty = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : y, 0])
  const r = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : rotate, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.7, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [reduced ? 1 : 0, 1])
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ x: tx, y: ty, rotate: r, scale, opacity }} className="h-full">
        {children}
      </motion.div>
    </div>
  )
}

export function Reveal({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default function Section({ id, eyebrow, title, accent, sub, glow = 'left', className = '', children }) {
  return (
    <section id={id} className={`relative overflow-hidden px-5 py-24 md:py-32 ${className}`}>
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className={`nebula ${glow === 'left' ? 'nebula-a' : 'nebula-b'} opacity-70`} />
        <StarField count={50} />
      </div>
      <div className="relative mx-auto max-w-6xl">
        {title && (
          <Reveal className="mx-auto mb-14 max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight md:text-5xl">
              {title} <span className="grad">{accent}</span>
            </h2>
            {sub && <p className="mt-4 text-muted">{sub}</p>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  )
}
