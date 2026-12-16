import { projects } from '@/data/projects'

const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]))

export const apps = [
  bySlug['journalyze-app'],
  bySlug.swimtrack,
  bySlug.kelolakelas,
  bySlug.fintrack,
]

export const webs = [
  ...['journalyze-web', 'lulusai', 'tradevision', 'berkah-qurban', 'archinova', 'savoria', 'kelolakelas-web', 'toko-ular'].map((s) => bySlug[s]),
]

export const featured = ['journalyze-app', 'swimtrack', 'archinova', 'savoria'].map((s) => bySlug[s])
