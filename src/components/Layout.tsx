import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Nav from './Nav'
import Footer from './Footer'
import PageTransitionOverlay from './PageTransitionOverlay'
import WaitlistModal from './WaitlistModal'

export default function Layout() {
  const location = useLocation()
  const firstPath = useRef(location.pathname)
  const [transitionKey, setTransitionKey] = useState(0)

  useEffect(() => {
    if (location.pathname === firstPath.current) return
    firstPath.current = location.pathname
    setTransitionKey((k) => k + 1)
  }, [location.pathname])

  return (
    <div className="flex min-h-screen flex-col bg-navy-950">
      {transitionKey > 0 && <PageTransitionOverlay pathKey={String(transitionKey)} />}
      <Nav />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <WaitlistModal />
    </div>
  )
}
