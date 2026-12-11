import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import AllWorks from '@/components/AllWorks'

export const metadata = {
  title: 'Semua Proyek — Ferdyan Syahwal',
  description: 'Daftar aplikasi dan website yang dibangun Ferdyan Syahwal.',
}

export default function ProjectsPage() {
  return (
    <main>
      <Navbar />
      <AllWorks />
      <Footer />
    </main>
  )
}
