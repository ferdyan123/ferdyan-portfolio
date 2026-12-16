'use client'

import Image from 'next/image'
import Link from 'next/link'

export default function Planet({ item, lang }) {
  const desc = item.slug ? (lang === 'en' ? item.shortDesc_en : item.shortDesc) : lang === 'en' ? item.en : item.id
  const body = (
    <>
      <div className="relative mx-auto aspect-square w-[min(68vw,230px)]">
        <span aria-hidden="true" className="orbit" />
        <div className="planet-face relative h-full w-full overflow-hidden rounded-full">
          {item.mockup ? (
            <Image src={item.planet ?? item.mockup} alt={item.title} fill sizes="230px" className="object-cover transition duration-700 group-hover:scale-110" />
          ) : (
            <span className="grid h-full place-items-center px-6 text-center font-mono text-xs text-[#E9D5FF]/70">
              {lang === 'en' ? 'photo coming soon' : 'foto menyusul'}
            </span>
          )}
        </div>
      </div>
      <h3 className="mt-7 text-lg font-bold">{item.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{desc}</p>
      {item.slug && <p className="mt-3 text-sm font-semibold text-accent">{lang === 'en' ? 'Explore' : 'Jelajahi'} →</p>}
    </>
  )
  return item.slug ? (
    <Link href={`/projects/${item.slug}`} className="group block text-center">
      {body}
    </Link>
  ) : (
    <div className="group text-center">{body}</div>
  )
}
