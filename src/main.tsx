import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import SmoothScroll from './components/SmoothScroll.tsx'
import { WaitlistProvider } from './context/WaitlistContext.tsx'
import { AuthProvider } from './context/AuthContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SmoothScroll>
        <AuthProvider>
          <WaitlistProvider>
            <App />
          </WaitlistProvider>
        </AuthProvider>
      </SmoothScroll>
    </BrowserRouter>
  </StrictMode>,
)
