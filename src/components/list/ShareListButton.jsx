import { useEffect, useRef, useState } from 'react'
import { api } from '../../api.js'

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Clipboard API voi epäonnistua ilman käyttäjän lupaa; yritetään varamenetelmää.
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    textarea.remove()
    return copied
  } catch {
    return false
  }
}

export default function ShareListButton({ listId }) {
  const [sharing, setSharing] = useState(false)
  const [shared, setShared] = useState(false)
  const [error, setError] = useState('')
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  async function shareList() {
    setError('')
    setSharing(true)

    try {
      const data = await api(`/lists/${listId}/share`, { method: 'POST' })
      const url = `${window.location.origin}/shared/${data.shareToken}`
      const copied = await copyToClipboard(url)
      if (!copied) window.prompt('Kopioi jakolinkki:', url)

      setShared(true)
      clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setShared(false), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="text-end">
      <button
        type="button"
        className="btn btn-outline-primary"
        onClick={shareList}
        disabled={sharing}
      >
        <i className={`bi ${shared ? 'bi-check-lg' : 'bi-share'} me-1`} aria-hidden="true"></i>
        {shared ? 'Linkki kopioitu' : sharing ? 'Jaetaan…' : 'Jaa lista'}
      </button>

      {error && <p className="text-danger small mb-0 mt-1" role="alert">{error}</p>}
    </div>
  )
}
