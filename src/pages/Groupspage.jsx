import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import './Groupspage.css'

const MAX_NAME_LENGTH = 100

const memberLabel = (count) => `${count} ${count === 1 ? 'jäsen' : 'jäsentä'}`

const formatDate = (value) => new Date(value).toLocaleDateString('fi-FI')

function GroupForm({ name, onNameChange, isPublic, onIsPublicChange, onSubmit, creating }) {
  return (
    <form id="group-form" className="group-form-card" onSubmit={onSubmit}>
      <div className="group-form-body">
        <h2 className="group-form-title">Luo uusi ryhmä</h2>

        <label className="group-form-label" htmlFor="group-name">Ryhmän nimi</label>
        <div className="group-form-input-group">
          <input
            id="group-name"
            className="group-form-input"
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Esim. Elokuvakerho"
            required
          />
          <button className="group-form-submit" type="submit" disabled={creating}>
            {creating ? 'Luodaan…' : 'Luo ryhmä'}
          </button>
        </div>

        <div className="group-form-check">
          <input
            id="group-public"
            className="group-form-check-input"
            type="checkbox"
            checked={isPublic}
            onChange={(event) => onIsPublicChange(event.target.checked)}
          />
          <label className="group-form-check-label" htmlFor="group-public">Julkinen ryhmä</label>
          <div className="group-form-text">
            Julkinen ryhmä näkyy kaikille. Liittyminen vaatii silti ylläpitäjän hyväksynnän.
          </div>
        </div>
      </div>
    </form>
  )
}

function GroupCard({ group }) {
  return (
    <div className="group-card-col">
      <Link to={`/groups/${group.id}`} className="group-card">
        <div className="group-card-body">
          <div className="group-card-header">
            <h2 className="group-card-title">{group.name}</h2>
            <i className="bi bi-chevron-right group-card-chevron" aria-hidden="true"></i>
          </div>

          <div className="group-card-badges">
            <span className={`group-badge ${group.isPublic ? 'group-badge--public' : 'group-badge--private'}`}>
              {group.isPublic ? 'Julkinen' : 'Yksityinen'}
            </span>
            {group.isMember && <span className="group-badge group-badge--member">Jäsen</span>}
          </div>

          <p className="group-card-meta">
            <i className="bi bi-people group-card-meta-icon" aria-hidden="true"></i>
            {memberLabel(group.memberCount)}
            <span className="group-card-meta-sep">·</span>
            Luotu {formatDate(group.createdAt)}
          </p>
        </div>
      </Link>
    </div>
  )
}

function GroupsHeader({ showForm, onToggleForm }) {
  return (
    <div className="groups-header">
      <div>
        <h1 className="groups-title">Ryhmät</h1>
        <p className="groups-subtitle">
          Luo oma ryhmä tai pyydä liittymistä julkiseen ryhmään.
        </p>
      </div>
      <button
        type="button"
        className="groups-create-button"
        onClick={onToggleForm}
        aria-expanded={showForm}
        aria-controls="group-form"
      >
        <i className={`bi ${showForm ? 'bi-x-lg' : 'bi-plus-lg'}`} aria-hidden="true"></i>
        {showForm ? 'Sulje' : 'Luo ryhmä'}
      </button>
    </div>
  )
}

function GroupsSection({ id, title, description, groups, emptyMessage }) {
  return (
    <section className="groups-section" aria-labelledby={id}>
      <div className="groups-section-header">
        <h2 className="groups-section-title" id={id}>{title}</h2>
        <span className="groups-section-count">{groups.length}</span>
      </div>
      <p className="groups-section-description">{description}</p>

      {groups.length === 0 ? (
        <p className="groups-status">{emptyMessage}</p>
      ) : (
        <div className="groups-grid">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}
    </section>
  )
}

function GroupsList({ groups, loading }) {
  if (loading) {
    return <p className="groups-status">Ladataan ryhmiä…</p>
  }

  const joinedGroups = groups.filter((group) => group.isMember)
  const publicGroups = groups.filter((group) => !group.isMember)

  return (
    <div className="groups-sections">
      <GroupsSection
        id="joined-groups-title"
        title="Omat ryhmät"
        groups={joinedGroups}
        emptyMessage="Et ole vielä liittynyt yhtään ryhmään. Luo oma ryhmä tai pyydä liittymistä julkiseen ryhmään."
      />

      <GroupsSection
        id="public-groups-title"
        title="Julkiset ryhmät"
        groups={publicGroups}
        emptyMessage="Ei julkisia ryhmiä, joihin voisit liittyä juuri nyt."
      />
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
        body: { name: trimmed, isPublic }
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
  const [showForm, setShowForm] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (await createGroup(name, isPublic)) {
      setName('')
      setIsPublic(true)
      setShowForm(false)
    }
  }

  return (
    <div className="groups-page">
      <GroupsHeader
        showForm={showForm}
        onToggleForm={() => setShowForm((current) => !current)}
      />

      {showForm && (
        <GroupForm
          name={name}
          onNameChange={setName}
          isPublic={isPublic}
          onIsPublicChange={setIsPublic}
          onSubmit={submit}
          creating={creating}
        />
      )}

      {error && <p className="groups-error" role="alert">{error}</p>}

      <GroupsList groups={groups} loading={loading} />
    </div>
  )
}
