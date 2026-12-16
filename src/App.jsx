import { useEffect, useState } from 'react'
import Organizer from './pages/Organizer.jsx'
import Reveal from './pages/Reveal.jsx'

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  const match = hash.match(/^#\/r\/(.+)$/)
  return match ? <Reveal token={match[1]} /> : <Organizer />
}
