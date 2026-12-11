import fs from 'node:fs'
import path from 'node:path'
import { notFound } from 'next/navigation'
import { projects } from '@/data/projects'
import ProjectView from '@/components/ProjectView'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }) {
  const project = projects.find((p) => p.slug === params.slug)
  if (!project) return {}
  return {
    title: `${project.title} — Ferdyan Syahwal`,
    description: project.shortDesc,
  }
}

export default function ProjectPage({ params }) {
  const project = projects.find((p) => p.slug === params.slug)
  if (!project) notFound()

  const currentIndex = projects.indexOf(project)
  const nextProject = projects[(currentIndex + 1) % projects.length]

  // hanya tampilkan screenshot yang filenya ada
  const shots = (project.screenshots ?? [])
    .filter((src) => fs.existsSync(path.join(process.cwd(), 'public', src)))
    .map((src) => ({ src, name: path.parse(src).name }))

  return (
    <main>
      <Navbar />
      <ProjectView project={project} next={nextProject} shots={shots} />
      <Footer />
    </main>
  )
}
