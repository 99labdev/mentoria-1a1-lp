import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/landing.css'
import Landing from './landing/Landing'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Landing />
  </StrictMode>
)
