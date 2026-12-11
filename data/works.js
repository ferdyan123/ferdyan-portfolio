import { projects } from '@/data/projects'

const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]))
const soon = (title, id, en) => ({ title, id, en })

export const apps = [
  bySlug['journalyze-app'],
  bySlug.swimtrack,
  soon('KelolaKelas', 'Aplikasi kelola kelas: owner, admin, pelatih, murid.', 'Class management: owner, admin, coach, student.'),
  soon('FinTrack', 'Sistem kasir dan admin untuk usaha pecel lele.', 'Point of sale and admin for an eatery.'),
]

export const webs = [
  ...['journalyze-web', 'lulusai', 'tradevision', 'berkah-qurban', 'archinova', 'savoria'].map((s) => bySlug[s]),
  soon('KelolaKelas Landing Page', 'Halaman penjualan KelolaKelas.', 'The KelolaKelas sales page.'),
  soon('Toko Ular Online', 'Toko ball python dengan halaman admin.', 'Ball python shop with an admin page.'),
]

export const featured = ['journalyze-app', 'swimtrack', 'archinova', 'savoria'].map((s) => bySlug[s])
