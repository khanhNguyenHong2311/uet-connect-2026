import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/fraunces'
import { App } from './App'
import './styles/base.css'

createRoot(document.getElementById('root')!).render(<App />)
