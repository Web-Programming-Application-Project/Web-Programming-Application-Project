import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'

const memberLabel = (count) => `${count} ${count === 1 ? 'jäsen' : 'jäsentä'}`

const formatDate = (value) => new Date(value).toLocaleDateString('fi-FI')

function JoinRequestsCard({ requests, busy, onUpdate }) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h2 className="h5 mb-3">Liittymispyynnöt</h2>

        {requests.length === 0 ? (
          <p className="text-muted mb-0">Ei uusia liittymispyyntöjä.</p>
        ) : (
          <ul className="list-group list-group-flush">
            {requests.map((request) => {
              const isBusy = busy === `request-${request.userId}`

              return (
                <li
                  key={request.userId}
                  className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-0"
                >
                  <div>
                    <span className="fw-semibold">{request.username}</span>
                    <div className="small text-muted">
                      Pyydetty {formatDate(request.createdAt)}
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => onUpdate(request.userId, 'approved')}
                      disabled={isBusy}
                    >
                      {isBusy ? 'Käsitellään…' : 'Hyväksy'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => onUpdate(request.userId, 'rejected')}
                      disabled={isBusy}
                    >
                      Hylkää
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function MembersCard({ members, currentUserId, isAdmin, busy, onRemove }) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h2 className="h5 mb-3">Jäsenet</h2>

        <ul className="list-group list-group-flush">
          {members.map((member) => {
            const isSelf = String(member.id) === String(currentUserId)

            return (
              <li
                key={member.id}
                className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-0"
              >
                <div>
                  <i className="bi bi-person-circle me-2" aria-hidden="true"></i>
                  <span className="fw-semibold">{member.username}</span>
                  {isSelf && <span className="badge text-bg-light ms-2">Sinä</span>}
                  <span className={`badge ms-2 ${member.role === 'admin' ? 'text-bg-primary' : 'text-bg-secondary'}`}>
                    {member.role === 'admin' ? 'Ylläpitäjä' : 'Jäsen'}
                  </span>
                  <div className="small text-muted mt-1">
                    Liittynyt {formatDate(member.joinedAt)}
                  </div>
                </div>

                {isAdmin && member.role !== 'admin' && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => onRemove(member)}
                    disabled={busy === `remove-${member.id}`}
                  >
                    {busy === `remove-${member.id}` ? 'Poistetaan…' : 'Poista'}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

function JoinSection({ group, joinRequest, busy, onJoin }) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h2 className="h5 mb-2">Liity ryhmään</h2>

        {joinRequest?.status === 'pending' ? (
          <p className="alert alert-info mb-0" role="status">
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Liittymispyyntösi on käsittelyssä. Ryhmän ylläpitäjä hyväksyy sen pian.
          </p>
        ) : (
          <>
            <p className="text-muted mb-3">
              {group.isPublic ? 'Tämä on julkinen ryhmä.' : 'Tämä on yksityinen ryhmä.'}{' '}
              Lähetä liittymispyyntö, niin ryhmän ylläpitäjä voi hyväksyä sen.
            </p>

            {joinRequest?.status === 'rejected' && (
              <p className="alert alert-warning" role="alert">
                Liittymispyyntösi hylättiin. Voit lähettää uuden pyynnön.
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary"
              onClick={onJoin}
              disabled={busy === 'join'}
            >
              {busy === 'join' ? 'Lähetetään…' : 'Pyydä liittymistä'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

const emptyResult = {
  group: null,
  membership: null,
  members: [],
  joinRequests: [],
  joinRequest: null,
  loading: true,
  error: ''
}

export default function GroupDetailpage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState(emptyResult)
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    let cancelled = false

    setResult((current) => (
      current.group && String(current.group.id) === String(id)
        ? { ...current, error: '' }
        : { ...emptyResult }
    ))

    api(`/groups/${id}`)
      .then((data) => {
        if (cancelled) return

        setResult({
          group: data.group,
          membership: data.membership ?? null,
          members: data.members ?? [],
          joinRequests: data.joinRequests ?? [],
          joinRequest: data.joinRequest ?? null,
          loading: false,
          error: ''
        })
      })
      .catch((err) => {
        if (!cancelled) {
          setResult((current) => ({ ...current, loading: false, error: err.message }))
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const { group, membership, members, joinRequests, joinRequest, loading, error } = result
  const isAdmin = membership?.role === 'admin'
  const adminCount = members.filter((member) => member.role === 'admin').length
  const cannotLeave = Boolean(isAdmin && adminCount <= 1)

  const refresh = () => setReloadKey((key) => key + 1)

  async function runAction(action, request) {
    setActionError('')
    setBusy(action)

    try {
      await request()
      refresh()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusy('')
    }
  }

  const joinGroup = () => runAction('join', () => (
    api(`/groups/${id}/join-requests`, { method: 'POST' })
  ))

  const updateJoinRequest = (userId, status) => runAction(`request-${userId}`, () => (
    api(`/groups/${id}/join-requests/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
  ))

  function removeMember(member) {
    if (!window.confirm(`Poistetaanko ${member.username} ryhmästä?`)) return

    runAction(`remove-${member.id}`, () => (
      api(`/groups/${id}/members/${member.id}`, { method: 'DELETE' })
    ))
  }

  async function leaveGroup() {
    if (!window.confirm(`Poistutaanko ryhmästä ${group.name}?`)) return

    setActionError('')
    setBusy('leave')

    try {
      await api(`/groups/${id}/members/me`, { method: 'DELETE' })
      navigate('/groups', { replace: true })
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="container py-4">
      <Link to="/groups" className="small text-decoration-none">
        <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>
        Ryhmät
      </Link>

      {loading ? (
        <div className="text-center text-muted py-5">
          <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
          Ladataan ryhmää…
        </div>
      ) : !group ? (
        <p className="alert alert-danger mt-4" role="alert">{error}</p>
      ) : (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mt-3 mb-4">
            <div>
              <h1 className="h3 mb-1">{group.name}</h1>
              <div className="d-flex flex-wrap align-items-center gap-2 text-muted">
                <span>{memberLabel(group.memberCount)}</span>
                <span className={`badge ${group.isPublic ? 'text-bg-success' : 'text-bg-secondary'}`}>
                  {group.isPublic ? 'Julkinen' : 'Yksityinen'}
                </span>
                {membership && (
                  <span className="badge text-bg-primary">
                    {isAdmin ? 'Ylläpitäjä' : 'Jäsen'}
                  </span>
                )}
              </div>
            </div>

            {membership && (
              <div className="text-end">
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={leaveGroup}
                  disabled={busy === 'leave' || cannotLeave}
                >
                  {busy === 'leave' ? 'Poistutaan…' : 'Poistu ryhmästä'}
                </button>
                {cannotLeave && (
                  <div className="small text-muted mt-1">
                    Ylläpitäjänä et voi poistua ryhmästä.
                  </div>
                )}
              </div>
            )}
          </div>

          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          {actionError && <p className="alert alert-danger" role="alert">{actionError}</p>}

          {membership ? (
            <>
              {isAdmin && (
                <JoinRequestsCard
                  requests={joinRequests}
                  busy={busy}
                  onUpdate={updateJoinRequest}
                />
              )}

              <MembersCard
                members={members}
                currentUserId={membership.userId}
                isAdmin={isAdmin}
                busy={busy}
                onRemove={removeMember}
              />
            </>
          ) : (
            <JoinSection
              group={group}
              joinRequest={joinRequest}
              busy={busy}
              onJoin={joinGroup}
            />
          )}
        </>
      )}
    </div>
  )
}
