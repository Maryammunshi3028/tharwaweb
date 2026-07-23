import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ScrollToTop from './components/ScrollToTop'
import IntroSplash from './components/IntroSplash'
import Home from './pages/Home'
import HowItWorks from './pages/HowItWorks'
import About from './pages/About'
import Sharia from './pages/Sharia'
import Faq from './pages/Faq'
import News from './pages/News'

function App() {
  return (
    <>
      <IntroSplash />
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="about" element={<About />} />
          <Route path="sharia" element={<Sharia />} />
          <Route path="faq" element={<Faq />} />
          <Route path="news" element={<News />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
