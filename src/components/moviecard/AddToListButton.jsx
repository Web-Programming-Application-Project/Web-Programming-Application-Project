import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { api } from '../../api.js'

const groupListsByGroup = (lists) => {
  const groups = new Map()

  for (const list of lists) {
    if (!list.groupId) continue

    const key = String(list.groupId)
    if (!groups.has(key)) {
      groups.set(key, {
        id: list.groupId,
        name: list.groupName || `Ryhmä ${list.groupId}`,
        lists: []
      })
    }
    groups.get(key).lists.push(list)
  }

  return [...groups.values()]
}

const useModalOpen = () => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return

    document.body.classList.add('modal-open')

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.classList.remove('modal-open')
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return {
    open,
    openModal: () => setOpen(true),
    closeModal: () => setOpen(false)
  }
}

const useListsData = (open) => {
  const [lists, setLists] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadLists = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await api('/lists')
      setLists(data.lists ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open && lists === null) loadLists()
  }, [open, lists, loadLists])

  return { lists, loading, error, loadLists }
}

const useAddToList = (movieId) => {
  const [statuses, setStatuses] = useState({})
  const [added, setAdded] = useState(false)
  const [actionError, setActionError] = useState('')

  const markAdded = (listId) => {
    setStatuses((current) => ({ ...current, [listId]: 'added' }))
    setAdded(true)
  }

  const addToList = async (listId) => {
    setActionError('')
    setStatuses((current) => ({ ...current, [listId]: 'adding' }))

    try {
      await api(`/lists/${listId}/items`, {
        method: 'POST',
        body: { tmdbId: movieId }
      })

      markAdded(listId)
    } catch (err) {
      if (err.status === 409) {
        markAdded(listId)
        return
      }

      setStatuses((current) => ({ ...current, [listId]: 'idle' }))
      setActionError(err.message)
    }
  }

  return {
    statuses,
    added,
    actionError,
    addToList,
    clearActionError: () => setActionError('')
  }
}

function ListOption({ list, status, onAdd }) {
  return (
    <button
      type="button"
      className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
      onClick={() => onAdd(list.id)}
      disabled={status === 'adding' || status === 'added'}
    >
      <span>{list.name}</span>

      {status === 'adding' ? (
        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
      ) : status === 'added' ? (
        <i className="bi bi-check-lg text-success" aria-hidden="true"></i>
      ) : (
        <i className="bi bi-plus-lg" aria-hidden="true"></i>
      )}
    </button>
  )
}

function ListGroup({ lists, statuses, onAdd }) {
  return (
    <div className="list-group list-group-flush">
      {lists.map((list) => (
        <ListOption
          key={list.id}
          list={list}
          status={statuses[list.id] ?? 'idle'}
          onAdd={onAdd}
        />
      ))}
    </div>
  )
}

function AccordionSection({ movieId, section, title, children }) {
  const bodyId = `${section}-${movieId}`

  return (
    <div className="accordion-item">
      <h3 className="accordion-header" id={`${section}-heading-${movieId}`}>
        <button
          type="button"
          className="accordion-button"
          data-bs-toggle="collapse"
          data-bs-target={`#${bodyId}`}
          aria-expanded="true"
          aria-controls={bodyId}
        >
          {title}
        </button>
      </h3>
      <div
        id={bodyId}
        className="accordion-collapse collapse show"
        aria-labelledby={`${section}-heading-${movieId}`}
      >
        <div className="accordion-body p-0">{children}</div>
      </div>
    </div>
  )
}

function OwnListsSection({ movieId, lists, statuses, onAdd }) {
  return (
    <AccordionSection movieId={movieId} section="own-lists" title="Omat listat">
      {lists.length === 0 ? (
        <p className="text-muted small px-3 py-2 mb-0">
          Sinulla ei ole omia listoja.
        </p>
      ) : (
        <ListGroup lists={lists} statuses={statuses} onAdd={onAdd} />
      )}
    </AccordionSection>
  )
}

function GroupBlock({ group, statuses, onAdd }) {
  return (
    <div className="border-top">
      <h4 className="h6 text-uppercase text-muted px-3 pt-3 mb-2">
        {group.name}
      </h4>
      <ListGroup lists={group.lists} statuses={statuses} onAdd={onAdd} />
    </div>
  )
}

function GroupListsSection({ movieId, sections, statuses, onAdd }) {
  return (
    <AccordionSection movieId={movieId} section="group-lists" title="Ryhmälistat">
      {sections.map((group) => (
        <GroupBlock key={group.id} group={group} statuses={statuses} onAdd={onAdd} />
      ))}
    </AccordionSection>
  )
}

function ListsAccordion({ movieId, lists, statuses, onAdd }) {
  const ownLists = lists.filter((list) => !list.groupId)
  const groupSections = groupListsByGroup(lists)

  return (
    <div className="accordion accordion-flush" id={`list-sections-${movieId}`}>
      <OwnListsSection movieId={movieId} lists={ownLists} statuses={statuses} onAdd={onAdd} />
      {groupSections.length > 0 && (
        <GroupListsSection
          movieId={movieId}
          sections={groupSections}
          statuses={statuses}
          onAdd={onAdd}
        />
      )}
    </div>
  )
}

function LoadingNotice() {
  return (
    <div className="text-center text-muted py-3">
      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
      Ladataan listoja…
    </div>
  )
}

function ErrorNotice({ error, onRetry }) {
  return (
    <div className="alert alert-danger mb-0" role="alert">
      {error}
      <button
        type="button"
        className="btn btn-link btn-sm p-0 ms-1 align-baseline"
        onClick={onRetry}
      >
        Yritä uudelleen
      </button>
    </div>
  )
}

function EmptyNotice({ onClose }) {
  return (
    <p className="text-muted small mb-0">
      Sinulla ei ole vielä listoja.{' '}
      <Link to="/lists" onClick={onClose}>Luo ensimmäinen lista</Link>.
    </p>
  )
}

function DialogContent({ movieId, lists, loading, error, statuses, onRetry, onAdd, onClose }) {
  if (loading) return <LoadingNotice />
  if (error) return <ErrorNotice error={error} onRetry={onRetry} />
  if (!lists) return null
  if (lists.length === 0) return <EmptyNotice onClose={onClose} />

  return (
    <ListsAccordion
      movieId={movieId}
      lists={lists}
      statuses={statuses}
      onAdd={onAdd}
    />
  )
}

function AddToListBody({
  movie,
  lists,
  loading,
  error,
  actionError,
  statuses,
  onRetry,
  onAdd,
  onClose
}) {
  return (
    <div className="modal-body">
      <p className="small text-muted">{movie.title}</p>

      <DialogContent
        movieId={movie.id}
        lists={lists}
        loading={loading}
        error={error}
        statuses={statuses}
        onRetry={onRetry}
        onAdd={onAdd}
        onClose={onClose}
      />

      {actionError && (
        <p className="alert alert-danger small mt-3 mb-0" role="alert">{actionError}</p>
      )}
    </div>
  )
}

function AddToListDialog(props) {
  const { movie, onClose } = props

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`add-to-list-title-${movie.id}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-sm">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-6" id={`add-to-list-title-${movie.id}`}>
                Lisää listalle
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Sulje"
                onClick={onClose}
                autoFocus
              ></button>
            </div>

            <AddToListBody {...props} />
          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>
  )
}

export default function AddToListButton({ movie }) {
  const { open, openModal, closeModal } = useModalOpen()
  const { lists, loading, error, loadLists } = useListsData(open)
  const { statuses, added, actionError, addToList, clearActionError } = useAddToList(movie.id)

  const handleOpen = () => {
    clearActionError()
    openModal()
  }

  return (
    <>
      <button
        type="button"
        className="btn add-to-list-button"
        onClick={handleOpen}
        aria-label={`Lisää ${movie.title} listalle`}
        title="Lisää listalle"
      >
        <i className={`bi ${added ? 'bi-check-lg' : 'bi-plus-lg'}`} aria-hidden="true"></i>
      </button>

      {open && createPortal(
        <AddToListDialog
          movie={movie}
          lists={lists}
          loading={loading}
          error={error}
          actionError={actionError}
          statuses={statuses}
          onRetry={loadLists}
          onAdd={addToList}
          onClose={closeModal}
        />,
        document.body
      )}
    </>
  )
}
