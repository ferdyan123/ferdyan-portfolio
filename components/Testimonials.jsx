'use client'

import { useLanguage } from '@/context/LanguageContext'
import Section, { Reveal } from '@/components/Section'

export default function Testimonials() {
  const { t } = useLanguage()
  const tm = t.testimonials
  return (
    <Section id="testimonials" eyebrow={tm.eyebrow} title={tm.headline} accent={tm.headlineAccent} sub={tm.sub}>
      <div className="grid gap-5 md:grid-cols-3">
        {tm.items.map((item, i) => (
          <Reveal key={item.name} delay={i * 0.1} className="h-full">
            <figure className="card flex h-full flex-col">
              <p aria-label={`${item.rating}/5`} className="tracking-[0.3em] text-[#E9D5FF]">{'★'.repeat(item.rating)}</p>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-[#D8CCF5]">“{item.text}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span aria-hidden="true" className="orb h-11 w-11 shrink-0" />
                <span>
                  <span className="block font-bold">{item.name}</span>
                  <span className="block text-xs text-muted">{item.role}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
