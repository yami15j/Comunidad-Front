import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { legalDocuments } from './data/legalDocuments'
import { LegalDocumentView } from './views/LegalDocumentView'
import './styles/corporate-theme.css'

const pathname = window.location.pathname.replace(/\/$/, '')
const legalDocument = legalDocuments.find(({ path }) => path === pathname)

if (legalDocument) document.title = `${legalDocument.title} | Comunidad del Intercambio`

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {legalDocument ? <LegalDocumentView legalDocument={legalDocument} /> : <App />}
  </StrictMode>,
)
