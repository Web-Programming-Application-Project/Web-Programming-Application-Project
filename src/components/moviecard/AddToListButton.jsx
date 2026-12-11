import { useEffect, useState } from 'react'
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

export default function AddToListButton({ movie }) {
  const [open, setOpen] = useState(false)
  const [lists, setLists] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [statuses, setStatuses] = useState({})
  const [added, setAdded] = useState(false)

  const ownLists = lists?.filter((list) => !list.groupId) ?? []
  const groupSections = groupListsByGroup(lists ?? [])
  const hasLists = ownLists.length > 0 || groupSections.length > 0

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

  async function loadLists() {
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
  }

  function openModal() {
    setOpen(true)
    setActionError('')
    if (!lists) loadLists()
  }

  async function addToList(listId) {
    setActionError('')
    setStatuses((current) => ({ ...current, [listId]: 'adding' }))

    try {
      await api(`/lists/${listId}/items`, {
        method: 'POST',
        body: { tmdbId: movie.id }
      })

      setStatuses((current) => ({ ...current, [listId]: 'added' }))
      setAdded(true)
    } catch (err) {
      if (err.status === 409) {
        setStatuses((current) => ({ ...current, [listId]: 'added' }))
        setAdded(true)
        return
      }

      setStatuses((current) => ({ ...current, [listId]: 'idle' }))
      setActionError(err.message)
    }
  }

  return (
    <>
      <button
        type="button"
        className="btn add-to-list-button"
        onClick={openModal}
        aria-label={`Lisää ${movie.title} listalle`}
        title="Lisää listalle"
      >
        <i className={`bi ${added ? 'bi-check-lg' : 'bi-plus-lg'}`} aria-hidden="true"></i>
      </button>

      {open && createPortal(
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`add-to-list-title-${movie.id}`}
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false)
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
                    onClick={() => setOpen(false)}
                    autoFocus
                  ></button>
                </div>

                <div className="modal-body">
                  <p className="small text-muted">{movie.title}</p>

                  {loading && (
                    <div className="text-center text-muted py-3">
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Ladataan listoja…
                    </div>
                  )}

                  {!loading && error && (
                    <div className="alert alert-danger mb-0" role="alert">
                      {error}
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 ms-1 align-baseline"
                        onClick={loadLists}
                      >
                        Yritä uudelleen
                      </button>
                    </div>
                  )}

                  {!loading && !error && lists && !hasLists && (
                    <p className="text-muted small mb-0">
                      Sinulla ei ole vielä listoja.{' '}
                      <Link to="/lists" onClick={() => setOpen(false)}>Luo ensimmäinen lista</Link>.
                    </p>
                  )}

                  {!loading && !error && hasLists && (
                    <div className="accordion accordion-flush" id={`list-sections-${movie.id}`}>
                      <div className="accordion-item">
                        <h3 className="accordion-header" id={`own-lists-heading-${movie.id}`}>
                          <button
                            type="button"
                            className="accordion-button"
                            data-bs-toggle="collapse"
                            data-bs-target={`#own-lists-${movie.id}`}
                            aria-expanded="true"
                            aria-controls={`own-lists-${movie.id}`}
                          >
                            Omat listat
                          </button>
                        </h3>
                        <div
                          id={`own-lists-${movie.id}`}
                          className="accordion-collapse collapse show"
                          aria-labelledby={`own-lists-heading-${movie.id}`}
                        >
                          <div className="accordion-body p-0">
                            {ownLists.length === 0 ? (
                              <p className="text-muted small px-3 py-2 mb-0">
                                Sinulla ei ole omia listoja.
                              </p>
                            ) : (
                              <div className="list-group list-group-flush">
                                {ownLists.map((list) => (
                                  <ListOption
                                    key={list.id}
                                    list={list}
                                    status={statuses[list.id] ?? 'idle'}
                                    onAdd={addToList}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {groupSections.length > 0 && (
                        <div className="accordion-item">
                          <h3 className="accordion-header" id={`group-lists-heading-${movie.id}`}>
                            <button
                              type="button"
                              className="accordion-button"
                              data-bs-toggle="collapse"
                              data-bs-target={`#group-lists-${movie.id}`}
                              aria-expanded="true"
                              aria-controls={`group-lists-${movie.id}`}
                            >
                              Ryhmälistat
                            </button>
                          </h3>
                          <div
                            id={`group-lists-${movie.id}`}
                            className="accordion-collapse collapse show"
                            aria-labelledby={`group-lists-heading-${movie.id}`}
                          >
                            <div className="accordion-body p-0">
                              {groupSections.map((group) => (
                                <div key={group.id} className="border-top">
                                  <h4 className="h6 text-uppercase text-muted px-3 pt-3 mb-2">
                                    {group.name}
                                  </h4>
                                  <div className="list-group list-group-flush">
                                    {group.lists.map((list) => (
                                      <ListOption
                                        key={list.id}
                                        list={list}
                                        status={statuses[list.id] ?? 'idle'}
                                        onAdd={addToList}
                                      />
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {actionError && (
                    <p className="alert alert-danger small mt-3 mb-0" role="alert">{actionError}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show" onClick={() => setOpen(false)}></div>
        </>,
        document.body
      )}
    </>
  )
}
