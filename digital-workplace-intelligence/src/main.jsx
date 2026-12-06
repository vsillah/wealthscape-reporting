import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import DigitalWorkplacePrototype from './DigitalWorkplacePrototype'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DigitalWorkplacePrototype />
  </StrictMode>,
)
