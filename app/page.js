'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Intro from '@/components/Intro'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Works from '@/components/Works'
import About from '@/components/About'
import Journey from '@/components/Journey'
import Services from '@/components/Services'
import Process from '@/components/Process'
import Testimonials from '@/components/Testimonials'
import CTA from '@/components/CTA'
import Footer from '@/components/Footer'

function ScrollHandler() {
  const searchParams = useSearchParams()

  useEffect(() => {
    const scrollTo = searchParams.get('scrollTo')
    if (!scrollTo) return
    const timer = setTimeout(() => {
      const el = document.getElementById(scrollTo)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }, 100)
    return () => clearTimeout(timer)
  }, [searchParams])

  return null
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={null}>
        <ScrollHandler />
      </Suspense>
      <Intro />
      <Navbar />
      <Hero />
      <About />
      <Works />
      <Services />
      <Process />
      <Journey />
      <Testimonials />
      <CTA />
      <Footer />
    </main>
  )
}