import { useEffect, useState } from 'react'
import { api } from '../../api.js'

const VISIBILITIES = [
  { value: 'private', label: 'Yksityinen' },
  { value: 'group', label: 'Ryhmille' },
  { value: 'public', label: 'Julkinen' }
]

const DEFAULT_MAX_REVIEW_WORDS = 500
const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length

function useMyGroups() {
  const [groups, setGroups] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api('/groups')
      .then((data) => setGroups(data.groups.filter((group) => group.isMember)))
      .catch((err) => setError(err.message))
  }, [])

  return { groups, error }
}

function VisibilityButtons({ visibility, onChange }) {
  return (
    <div className="btn-group w-100 mb-3" role="group" aria-label="Näkyvyys">
      {VISIBILITIES.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`btn btn-sm ${visibility === option.value ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function GroupPicker({ groups, groupIds, onToggle }) {
  if (groups.length === 0) {
    return <p className="text-muted small">Et kuulu vielä yhteenkään ryhmään.</p>
  }

  return groups.map((group) => (
    <div key={group.id} className="form-check">
      <input
        id={`rating-group-${group.id}`}
        type="checkbox"
        className="form-check-input"
        checked={groupIds.includes(group.id)}
        onChange={() => onToggle(group.id)}
      />
      <label className="form-check-label" htmlFor={`rating-group-${group.id}`}>
        {group.name}
      </label>
    </div>
  ))
}

export default function RatingDialog({
  movie,
  rating,
  initialReview = '',
  maxWords = DEFAULT_MAX_REVIEW_WORDS,
  onSave,
  onClose,
}) {
  const [visibility, setVisibility] = useState('private')
  const [groupIds, setGroupIds] = useState([])
  const [review, setReview] = useState(initialReview)
  const [saveError, setSaveError] = useState('')
  const { groups, error } = useMyGroups()

  const wordCount = countWords(review)
  const reviewError = wordCount > maxWords
    ? `Arvostelu saa olla enintään ${maxWords} sanaa`
    : ''

  function toggleGroup(id) {
    setGroupIds((current) => (
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    ))
  }

  async function handleSave() {
    if (!canSave) return

    try {
      await onSave(
        visibility,
        visibility === 'group' ? groupIds : [],
        review.trim(),
      )
      onClose()
    } catch (err) {
      setSaveError(err.message)
    }
  }

  const canSave =
    (visibility !== 'group' || groupIds.length > 0) && !reviewError
  const message = saveError || error

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-6">
                {movie.title} <i className="bi bi-star-fill text-warning"></i> {rating}/5
              </h2>
              <button type="button" className="btn-close" aria-label="Sulje" onClick={onClose}></button>
            </div>

            <div className="modal-body">
              <VisibilityButtons visibility={visibility} onChange={setVisibility} />
              {visibility === 'group' && (
                <GroupPicker groups={groups} groupIds={groupIds} onToggle={toggleGroup} />
              )}

              <label className="form-label mt-3" htmlFor="rating-review">
                Kirjoitettu arvostelu <span className="text-muted">(valinnainen)</span>
              </label>
              <textarea
                id="rating-review"
                className={`form-control${reviewError ? ' is-invalid' : ''}`}
                rows="4"
                value={review}
                onChange={(event) => {
                  setReview(event.target.value)
                  setSaveError('')
                }}
                placeholder="Kerro lyhyesti, mitä ajattelit elokuvasta…"
                aria-invalid={Boolean(reviewError)}
                aria-describedby="rating-review-help"
              ></textarea>
              <div
                id="rating-review-help"
                className={`small mt-1 ${reviewError ? 'text-danger' : 'text-muted'}`}
              >
                {reviewError || `${wordCount}/${maxWords} sanaa`}
              </div>

              {message && <p className="alert alert-danger small mt-3 mb-0" role="alert">{message}</p>}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-primary btn-sm" disabled={!canSave} onClick={handleSave}>
                Tallenna
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>
  )
}
