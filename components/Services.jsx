'use client'

import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import Section from '@/components/Section'

function Card({ item, i }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.98', 'start 0.55'] })
  const from = reduced ? 0 : i % 2 ? 140 : -140
  const x = useTransform(scrollYProgress, [0, 1], [from, 0])
  const rotate = useTransform(scrollYProgress, [0, 1], [from / 20, 0])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [reduced ? 1 : 0, 1])
  return (
    <div ref={ref}>
      <motion.div style={{ x, rotate, opacity }} className="h-full">
        <article className="card h-full !p-8">
          <span aria-hidden="true" className="sat">
            <i />
          </span>
          <p className="mt-6 font-mono text-sm text-accent">0{i + 1}</p>
          <h3 className="mt-1 text-2xl font-bold">{item.title}</h3>
          <p className="mt-3 leading-relaxed text-[#C9BEE8]">{item.desc}</p>
        </article>
      </motion.div>
    </div>
  )
}

export default function Services() {
  const { t } = useLanguage()
  const s = t.services
  const { lang } = useLanguage()
  const [all, setAll] = useState(false)
  return (
    <Section id="services" eyebrow={s.eyebrow} title={s.headline} accent={s.headlineAccent} sub={s.sub}>
      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
        {s.list.slice(0, all ? s.list.length : 4).map((item, i) => (
          <Card key={item.title} item={item} i={i} />
        ))}
      </div>
      {s.list.length > 4 && (
        <div className="mt-12 text-center">
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="btn-primary">
            {all ? (lang === 'en' ? 'Show less ↑' : 'Tampilkan sedikit ↑') : `${lang === 'en' ? 'More services' : 'Lihat layanan lainnya'} (${s.list.length - 4}) ↓`}
          </button>
        </div>
      )}
    </Section>
  )
}
