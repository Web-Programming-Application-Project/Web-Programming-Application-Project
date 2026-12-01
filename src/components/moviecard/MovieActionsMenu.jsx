import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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

function RemoveMovieModal({ movie, listId, listName, onClose, onRemoved }) {
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.body.classList.add('modal-open')

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !removing) onClose()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.classList.remove('modal-open')
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [removing, onClose])

  async function removeFromList() {
    setError('')
    setRemoving(true)

    try {
      await api(`/lists/${listId}/items/${movie.id}`, { method: 'DELETE' })
      onRemoved?.(movie.id)
    } catch (err) {
      setError(err.message)
      setRemoving(false)
    }
  }

  return createPortal(
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`remove-from-list-title-${movie.id}`}
        onClick={(event) => {
          if (event.target === event.currentTarget && !removing) onClose()
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-6" id={`remove-from-list-title-${movie.id}`}>
                Poista listalta
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Sulje"
                onClick={onClose}
                disabled={removing}
                autoFocus
              ></button>
            </div>

            <div className="modal-body">
              <p className="small text-muted mb-0">
                Poistetaanko <strong>{movie.title}</strong> listalta: <strong>{listName}</strong>?
              </p>

              {error && (
                <p className="alert alert-danger small mt-3 mb-0" role="alert">{error}</p>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={onClose}
                disabled={removing}
              >
                Peruuta
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={removeFromList}
                disabled={removing}
              >
                {removing ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Poistetaan…
                  </>
                ) : (
                  'Poista'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show" onClick={() => !removing && onClose()}></div>
    </>,
    document.body
  )
}

const STARS = [1, 2, 3, 4, 5]

export default function MovieActionsMenu({
  movie,
  listId,
  listName,
  onRemoved,
  rating,
  onRate,
}) {
  const [open, setOpen] = useState(false)
  const [removeOpen, setRemoveOpen] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [shared, setShared] = useState(false)
  const [error, setError] = useState('')
  const menuRef = useRef(null)
  const resetTimer = useRef(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false)
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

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

  // tallennetaan arvosana 1-5
  async function rateMovie(value) {
    setError('')

    try {
      await onRate(movie.id, value)
    } catch (err) {
      setError(err.message)
    }
  }

  function openRemoveModal() {
    setOpen(false)
    setRemoveOpen(true)
  }

  return (
    <div className="movie-actions-menu" ref={menuRef}>
      <button
        type="button"
        className="btn movie-actions-button"
        aria-label={`Toiminnot: ${movie.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setError('')
          setOpen((current) => !current)
        }}
      >
        <i className="bi bi-three-dots-vertical" aria-hidden="true"></i>
      </button>

      {open && (
        <div className="movie-actions-dropdown" role="menu">
          <div
            className="movie-actions-rating"
            role="group"
            aria-label="Arvosana"
          >
            {STARS.map((star) => (
              <button
                key={star}
                type="button"
                className="movie-actions-star"
                aria-label={`${star} tähteä`}
                onClick={() => rateMovie(star)}
              >
                <i
                  className={`bi ${star <= (rating ?? 0) ? 'bi-star-fill text-warning' : 'bi-star'}`}
                ></i>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="movie-actions-item"
            role="menuitem"
            onClick={openRemoveModal}
          >
            <i className="bi bi-trash" aria-hidden="true"></i>
            Poista listalta
          </button>

          <button
            type="button"
            className="movie-actions-item"
            role="menuitem"
            onClick={shareList}
            disabled={sharing}
          >
            <i className={`bi ${shared ? 'bi-check-lg' : 'bi-link-45deg'}`} aria-hidden="true"></i>
            {shared ? 'Linkki kopioitu' : sharing ? 'Jaetaan…' : 'Jaa lista'}
          </button>

          {error && <p className="movie-actions-error" role="alert">{error}</p>}
        </div>
      )}

      {removeOpen && (
        <RemoveMovieModal
          movie={movie}
          listId={listId}
          listName={listName}
          onClose={() => setRemoveOpen(false)}
          onRemoved={onRemoved}
        />
      )}
    </div>
  )
}
