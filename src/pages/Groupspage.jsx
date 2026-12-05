import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

const MAX_NAME_LENGTH = 100

const memberLabel = (count) => `${count} ${count === 1 ? 'jäsen' : 'jäsentä'}`

const formatDate = (value) => new Date(value).toLocaleDateString('fi-FI')

function GroupForm({ name, onNameChange, isPublic, onIsPublicChange, onSubmit, creating }) {
  return (
    <form className="card shadow-sm mb-4" onSubmit={onSubmit}>
      <div className="card-body">
        <h2 className="h5 mb-3">Luo uusi ryhmä</h2>

        <label className="form-label" htmlFor="group-name">Ryhmän nimi</label>
        <div className="input-group">
          <input
            id="group-name"
            className="form-control"
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Esim. Elokuvakerho"
            required
          />
          <button className="btn btn-primary" type="submit" disabled={creating}>
            {creating ? 'Luodaan…' : 'Luo ryhmä'}
          </button>
        </div>

        <div className="form-check mt-3">
          <input
            id="group-public"
            className="form-check-input"
            type="checkbox"
            checked={isPublic}
            onChange={(event) => onIsPublicChange(event.target.checked)}
          />
          <label className="form-check-label" htmlFor="group-public">Julkinen ryhmä</label>
          <div className="form-text">
            Julkinen ryhmä näkyy kaikille. Liittyminen vaatii silti ylläpitäjän hyväksynnän.
          </div>
        </div>
      </div>
    </form>
  )
}

function GroupCard({ group }) {
  return (
    <div className="col-12 col-md-6 col-lg-4">
      <Link
        to={`/groups/${group.id}`}
        className="card h-100 shadow-sm text-decoration-none text-reset"
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start gap-2">
            <h2 className="h5 card-title mb-1">{group.name}</h2>
            <i className="bi bi-chevron-right text-muted" aria-hidden="true"></i>
          </div>

          <div className="d-flex flex-wrap gap-1 my-2">
            <span className={`badge ${group.isPublic ? 'text-bg-success' : 'text-bg-secondary'}`}>
              {group.isPublic ? 'Julkinen' : 'Yksityinen'}
            </span>
            {group.isMember && <span className="badge text-bg-primary">Jäsen</span>}
          </div>

          <p className="card-text text-muted small mb-0">
            <i className="bi bi-people me-1" aria-hidden="true"></i>
            {memberLabel(group.memberCount)}
            <span className="mx-1">·</span>
            Luotu {formatDate(group.createdAt)}
          </p>
        </div>
      </Link>
    </div>
  )
}

function useGroups() {
  const [groups, setGroups] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    let cancelled = false

    api('/groups')
      .then((data) => {
        if (!cancelled) setGroups(data.groups ?? [])
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function createGroup(name, isPublic) {
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Anna ryhmälle nimi')
      return false
    }

    setError('')
    setCreating(true)
    try {
      const data = await api('/groups', {
        method: 'POST',
        body: JSON.stringify({ name: trimmed, isPublic })
      })
      setGroups((current) => [{ ...data.group, isMember: true }, ...current])
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setCreating(false)
    }
  }

  return { groups, error, loading, creating, createGroup }
}

export default function Groupspage() {
  const { groups, error, loading, creating, createGroup } = useGroups()
  const [name, setName] = useState('')
  const [isPublic, setIsPublic] = useState(true)

  async function submit(event) {
    event.preventDefault()
    if (await createGroup(name, isPublic)) {
      setName('')
      setIsPublic(true)
    }
  }

  return (
    <div className="container py-4">
      <h1 className="h3 mb-1">Ryhmät</h1>
      <p className="text-muted mb-4">
        Luo oma ryhmä tai pyydä liittymistä julkiseen ryhmään.
      </p>

      <GroupForm
        name={name}
        onNameChange={setName}
        isPublic={isPublic}
        onIsPublicChange={setIsPublic}
        onSubmit={submit}
        creating={creating}
      />

      {error && <p className="alert alert-danger" role="alert">{error}</p>}

      {loading ? (
        <p className="text-muted">Ladataan ryhmiä…</p>
      ) : groups.length === 0 ? (
        <p className="text-muted">Ei vielä ryhmiä. Luo ensimmäinen ryhmä yllä.</p>
      ) : (
        <div className="row g-3">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}
    </div>
  )
}
