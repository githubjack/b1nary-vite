import { Navigate, Route, Routes } from 'react-router-dom'
import Cursor from './components/shared/Cursor/Cursor'
import Footer from './components/shared/Footer/Footer'
import Nav from './components/shared/Nav/Nav'
import { usePage } from './assets/ts/usePage'
import { useScrollToHash } from './assets/ts/useScrollToHash'
import About from './pages/About'
import Contact from './pages/Contact'
import Index from './pages/Index'
import Services from './pages/Services'
import Work from './pages/Work'

export default function App() {
  const page = usePage()
  useScrollToHash()

  return (
    <>
      <a className="u-skip-link" href="#main">Skip to content</a>
      <Nav page={page} />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<About />} />
        <Route path="/work" element={<Work />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer page={page} />
      <Cursor />
    </>
  )
}
