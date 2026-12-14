import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import GroupChat from '../components/group/GroupChat.jsx'
import './GroupDetailpage.css'

const memberLabel = (count) => `${count} ${count === 1 ? 'jäsen' : 'jäsentä'}`

const formatDate = (value) => new Date(value).toLocaleDateString('fi-FI')

const MAX_NAME_LENGTH = 100

const emptyResult = {
  group: null,
  membership: null,
  members: [],
  joinRequests: [],
  joinRequest: null,
  lists: [],
  loading: true,
  error: ''
}

const resetResult = (current, id) => (
  current.group && String(current.group.id) === String(id)
    ? { ...current, error: '' }
    : { ...emptyResult }
)

const withDefault = (value, fallback) => (value === undefined ? fallback : value)

const toResult = (data) => ({
  group: data.group,
  membership: withDefault(data.membership, null),
  members: withDefault(data.members, []),
  joinRequests: withDefault(data.joinRequests, []),
  joinRequest: withDefault(data.joinRequest, null),
  lists: withDefault(data.lists, []),
  loading: false,
  error: ''
})

const isGroupAdmin = (membership) => membership?.role === 'admin'

const countAdmins = (members) => members.filter((member) => member.role === 'admin').length

const cannotLeaveGroup = (isAdmin, members) => Boolean(isAdmin && countAdmins(members) <= 1)


function JoinRequestsCard({ requests, busy, onUpdate }) {
  return (
    <div className="group-panel">
      <div className="group-panel__body">
        <h2 className="group-panel__title">Liittymispyynnöt</h2>

        {requests.length === 0 ? (
          <p className="group-panel__empty">Ei uusia liittymispyyntöjä.</p>
        ) : (
          <ul className="group-list">
            {requests.map((request) => {
              const isBusy = busy === `request-${request.userId}`

              return (
                <li key={request.userId} className="group-list__item">
                  <div className="group-list__main">
                    <span className="group-list__name">{request.username}</span>
                    <div className="group-list__meta">
                      Pyydetty {formatDate(request.createdAt)}
                    </div>
                  </div>

                  <div className="group-list__actions">
                    <button
                      type="button"
                      className="group-button group-button--small group-button--success"
                      onClick={() => onUpdate(request.userId, 'approved')}
                      disabled={isBusy}
                    >
                      {isBusy ? 'Käsitellään…' : 'Hyväksy'}
                    </button>
                    <button
                      type="button"
                      className="group-button group-button--small group-button--outline-danger"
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

function GroupListForm({ listName, busy, onListNameChange, onCreateList }) {
  const creating = busy === 'create-list'

  return (
    <form className="group-admin-form group-lists__form" onSubmit={onCreateList}>
      <label className="visually-hidden" htmlFor="group-list-name">Listan nimi</label>
      <input
        id="group-list-name"
        className="group-admin-form__input"
        type="text"
        value={listName}
        onChange={(event) => onListNameChange(event.target.value)}
        maxLength={MAX_NAME_LENGTH}
        placeholder="Esim. Katsottavat"
        required
      />
      <button type="submit" className="group-button group-button--primary" disabled={creating}>
        {creating ? 'Luodaan…' : 'Luo lista'}
      </button>
    </form>
  )
}

function GroupListRow({ list }) {
  return (
    <li className="group-list__item">
      <div className="group-list__main">
        <i className="bi bi-list-ul group-list__icon" aria-hidden="true"></i>
        <Link to={`/lists/${list.id}`} className="group-list__link">{list.name}</Link>
        <div className="group-list__meta">
          Luotu {formatDate(list.createdAt)}
        </div>
      </div>

      <Link
        to={`/lists/${list.id}`}
        className="group-button group-button--small group-button--outline-primary"
      >
        Avaa
      </Link>
    </li>
  )
}

function GroupListsCard({ lists, listName, busy, onListNameChange, onCreateList, onClose }) {
  return (
    <div className="group-panel" id="group-lists-panel">
      <div className="group-panel__body">
        <div className="group-panel__header">
          <h2 className="group-panel__title">Ryhmän listat</h2>
          <button
            type="button"
            className="group-button group-button--small group-button--outline-secondary"
            onClick={onClose}
          >
            Sulje
          </button>
        </div>

        <GroupListForm
          listName={listName}
          busy={busy}
          onListNameChange={onListNameChange}
          onCreateList={onCreateList}
        />

        {lists.length === 0 ? (
          <p className="group-panel__empty">
            Ryhmällä ei ole vielä listoja. Luo ensimmäinen lista yllä.
          </p>
        ) : (
          <ul className="group-list">
            {lists.map((list) => (
              <GroupListRow key={list.id} list={list} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function RoleBadge({ role }) {
  const isAdmin = role === 'admin'

  return (
    <span className={`group-tag group-tag--${isAdmin ? 'admin' : 'member'}`}>
      {isAdmin ? 'Ylläpitäjä' : 'Jäsen'}
    </span>
  )
}

function MemberActions({ member, busy, onRemove, onPromote }) {
  const promoting = busy === `promote-${member.id}`
  const removing = busy === `remove-${member.id}`

  return (
    <div className="group-member-actions">
      <button
        type="button"
        className="group-button group-button--small group-button--outline-primary"
        onClick={() => onPromote(member)}
        disabled={promoting}
      >
        {promoting ? 'Ylennetään…' : 'Ylennä ylläpitäjäksi'}
      </button>
      <button
        type="button"
        className="group-button group-button--small group-button--outline-danger"
        onClick={() => onRemove(member)}
        disabled={removing}
      >
        {removing ? 'Poistetaan…' : 'Poista'}
      </button>
    </div>
  )
}

function MemberRow({ member, currentUserId, isAdmin, busy, onRemove, onPromote }) {
  const isSelf = String(member.id) === String(currentUserId)

  return (
    <li className="group-list__item">
      <div className="group-list__main">
        <i className="bi bi-person-circle group-list__icon" aria-hidden="true"></i>
        <span className="group-list__name">{member.username}</span>
        {isSelf && <span className="group-tag group-tag--self">Sinä</span>}
        <RoleBadge role={member.role} />
        <div className="group-list__meta">
          Liittynyt {formatDate(member.joinedAt)}
        </div>
      </div>

      {isAdmin && member.role !== 'admin' && (
        <MemberActions
          member={member}
          busy={busy}
          onRemove={onRemove}
          onPromote={onPromote}
        />
      )}
    </li>
  )
}

function MembersCard({ members, currentUserId, isAdmin, busy, onRemove, onPromote }) {
  return (
    <div className="group-panel">
      <div className="group-panel__body">
        <h2 className="group-panel__title">Jäsenet</h2>

        <ul className="group-list">
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              currentUserId={currentUserId}
              isAdmin={isAdmin}
              busy={busy}
              onRemove={onRemove}
              onPromote={onPromote}
            />
          ))}
        </ul>
      </div>
    </div>
  )
}

function PendingJoinNotice() {
  return (
    <p className="group-alert group-alert--info" role="status">
      <span className="group-spinner" role="status" aria-hidden="true"></span>
      Liittymispyyntösi on käsittelyssä. Ryhmän ylläpitäjä hyväksyy sen pian.
    </p>
  )
}

function JoinForm({ group, joinRequest, busy, onJoin }) {
  const joining = busy === 'join'

  return (
    <>
      <p className="group-panel__text">
        {group.isPublic ? 'Tämä on julkinen ryhmä.' : 'Tämä on yksityinen ryhmä.'}{' '}
        Lähetä liittymispyyntö, niin ryhmän ylläpitäjä voi hyväksyä sen.
      </p>

      {joinRequest?.status === 'rejected' && (
        <p className="group-alert group-alert--warning" role="alert">
          Liittymispyyntösi hylättiin. Voit lähettää uuden pyynnön.
        </p>
      )}

      <button
        type="button"
        className="group-button group-button--primary"
        onClick={onJoin}
        disabled={joining}
      >
        {joining ? 'Lähetetään…' : 'Pyydä liittymistä'}
      </button>
    </>
  )
}

function JoinSection({ group, joinRequest, busy, onJoin }) {
  return (
    <div className="group-panel">
      <div className="group-panel__body">
        <h2 className="group-panel__title">Liity ryhmään</h2>

        {joinRequest?.status === 'pending' ? (
          <PendingJoinNotice />
        ) : (
          <JoinForm
            group={group}
            joinRequest={joinRequest}
            busy={busy}
            onJoin={onJoin}
          />
        )}
      </div>
    </div>
  )
}

function RenameGroupForm({ busy, renameName, onRenameNameChange, onCancelRename, onRename }) {
  const saving = busy === 'rename'

  return (
    <form className="group-admin-form" onSubmit={onRename}>
      <input
        className="group-admin-form__input"
        type="text"
        value={renameName}
        onChange={(event) => onRenameNameChange(event.target.value)}
        maxLength={MAX_NAME_LENGTH}
        aria-label="Ryhmän uusi nimi"
        required
      />
      <button type="submit" className="group-button group-button--primary" disabled={saving}>
        {saving ? 'Tallennetaan…' : 'Tallenna'}
      </button>
      <button
        type="button"
        className="group-button group-button--outline-secondary"
        onClick={onCancelRename}
      >
        Peruuta
      </button>
    </form>
  )
}

function AdminActions({ busy, onStartRename, onDelete }) {
  const deleting = busy === 'delete'

  return (
    <div className="group-admin-actions">
      <button
        type="button"
        className="group-button group-button--outline-primary"
        onClick={onStartRename}
      >
        Nimeä uudelleen
      </button>
      <button
        type="button"
        className="group-button group-button--outline-danger"
        onClick={onDelete}
        disabled={deleting}
      >
        {deleting ? 'Poistetaan…' : 'Poista ryhmä'}
      </button>
    </div>
  )
}

function AdminPanel({
  busy,
  renaming,
  renameName,
  onRenameNameChange,
  onStartRename,
  onCancelRename,
  onRename,
  onDelete,
  onClose
}) {
  return (
    <div className="group-panel" id="group-admin-panel">
      <div className="group-panel__body">
        <div className="group-panel__header">
          <h2 className="group-panel__title">Ryhmän hallinta</h2>
          <button
            type="button"
            className="group-button group-button--small group-button--outline-secondary"
            onClick={onClose}
          >
            Sulje
          </button>
        </div>

        {renaming ? (
          <RenameGroupForm
            busy={busy}
            renameName={renameName}
            onRenameNameChange={onRenameNameChange}
            onCancelRename={onCancelRename}
            onRename={onRename}
          />
        ) : (
          <AdminActions
            busy={busy}
            onStartRename={onStartRename}
            onDelete={onDelete}
          />
        )}
      </div>
    </div>
  )
}


function GroupVisibilityBadge({ isPublic }) {
  return (
    <span className={`group-tag group-tag--${isPublic ? 'public' : 'private'}`}>
      {isPublic ? 'Julkinen' : 'Yksityinen'}
    </span>
  )
}

function MembershipBadge({ isAdmin }) {
  return (
    <span className={`group-tag group-tag--${isAdmin ? 'admin' : 'member'}`}>
      {isAdmin ? 'Ylläpitäjä' : 'Jäsen'}
    </span>
  )
}

function LeaveGroupButton({ busy, cannotLeave, onLeave }) {
  const leaving = busy === 'leave'

  return (
    <button
      type="button"
      className="group-button group-button--outline-danger"
      onClick={onLeave}
      disabled={leaving || cannotLeave}
    >
      {leaving ? 'Poistutaan…' : 'Poistu ryhmästä'}
    </button>
  )
}


function GroupHeaderActions({
  isAdmin,
  cannotLeave,
  busy,
  onLeave,
  adminPanelOpen,
  onToggleAdmin,
  listsPanelOpen,
  onToggleLists
}) {
  return (
    <div className="group-header__actions">
      <div className="group-header__buttons">
        <button
          type="button"
          className="group-button group-button--outline-primary"
          onClick={onToggleLists}
          aria-expanded={listsPanelOpen}
          aria-controls="group-lists-panel"
        >
          Ryhmän listat
        </button>

        {isAdmin && (
          <button
            type="button"
            className="group-button group-button--outline-primary"
            onClick={onToggleAdmin}
            aria-expanded={adminPanelOpen}
            aria-controls="group-admin-panel"
          >
            Ryhmän hallinta
          </button>
        )}

        <LeaveGroupButton
          busy={busy}
          cannotLeave={cannotLeave}
          onLeave={onLeave}
        />
      </div>

      {cannotLeave && (
        <div className="group-header__leave-hint">
          Ainoana ylläpitäjänä et voi poistua ryhmästä.
        </div>
      )}
    </div>
  )
}

function GroupHeader({
  group,
  membership,
  isAdmin,
  cannotLeave,
  busy,
  onLeave,
  adminPanelOpen,
  onToggleAdmin,
  listsPanelOpen,
  onToggleLists
}) {
  return (
    <div className="group-header">
      <div className="group-header__main">
        <h1 className="group-header__title">{group.name}</h1>
        <div className="group-header__meta">
          <span>{memberLabel(group.memberCount)}</span>
          <GroupVisibilityBadge isPublic={group.isPublic} />
          {membership && <MembershipBadge isAdmin={isAdmin} />}
        </div>
      </div>

      {membership && (
        <GroupHeaderActions
          isAdmin={isAdmin}
          cannotLeave={cannotLeave}
          busy={busy}
          onLeave={onLeave}
          adminPanelOpen={adminPanelOpen}
          onToggleAdmin={onToggleAdmin}
          listsPanelOpen={listsPanelOpen}
          onToggleLists={onToggleLists}
        />
      )}
    </div>
  )
}


function MemberView({ membership, members, joinRequests, lists, isAdmin, actions }) {
  return (
    <>
      {isAdmin && actions.adminPanelOpen && (
        <AdminPanel
          busy={actions.busy}
          renaming={actions.renaming}
          renameName={actions.renameName}
          onRenameNameChange={actions.setRenameName}
          onStartRename={actions.startRename}
          onCancelRename={actions.cancelRename}
          onRename={actions.renameGroup}
          onDelete={actions.deleteGroup}
          onClose={actions.closeAdminPanel}
        />
      )}

      {isAdmin && (
        <JoinRequestsCard
          requests={joinRequests}
          busy={actions.busy}
          onUpdate={actions.updateJoinRequest}
        />
      )}

      {actions.listsPanelOpen && (
        <GroupListsCard
          lists={lists}
          listName={actions.listName}
          busy={actions.busy}
          onListNameChange={actions.setListName}
          onCreateList={actions.createGroupList}
          onClose={actions.closeListsPanel}
        />
      )}

      <GroupChat groupId={membership.groupId} currentUserId={membership.userId} />

      <MembersCard
        members={members}
        currentUserId={membership.userId}
        isAdmin={isAdmin}
        busy={actions.busy}
        onRemove={actions.removeMember}
        onPromote={actions.promoteMember}
      />
    </>
  )
}

function GroupErrors({ error, actionError }) {
  return (
    <>
      {error && <p className="group-alert group-alert--danger" role="alert">{error}</p>}
      {actionError && (
        <p className="group-alert group-alert--danger" role="alert">{actionError}</p>
      )}
    </>
  )
}

function GroupContent({ group, membership, members, joinRequests, joinRequest, lists, error, actions }) {
  const isAdmin = isGroupAdmin(membership)
  const cannotLeave = cannotLeaveGroup(isAdmin, members)

  return (
    <>
      <GroupHeader
        group={group}
        membership={membership}
        isAdmin={isAdmin}
        cannotLeave={cannotLeave}
        busy={actions.busy}
        onLeave={actions.leaveGroup}
        adminPanelOpen={actions.adminPanelOpen}
        onToggleAdmin={actions.toggleAdminPanel}
        listsPanelOpen={actions.listsPanelOpen}
        onToggleLists={actions.toggleListsPanel}
      />

      <GroupErrors error={error} actionError={actions.actionError} />

      {membership ? (
        <MemberView
          membership={membership}
          members={members}
          joinRequests={joinRequests}
          lists={lists}
          isAdmin={isAdmin}
          actions={actions}
        />
      ) : (
        <JoinSection
          group={group}
          joinRequest={joinRequest}
          busy={actions.busy}
          onJoin={actions.joinGroup}
        />
      )}
    </>
  )
}


function GroupPage({ group, membership, members, joinRequests, joinRequest, lists, loading, error, actions }) {
  if (loading) {
    return (
      <div className="group-detail__loading">
        <span className="group-spinner" role="status" aria-hidden="true"></span>
        Ladataan ryhmää…
      </div>
    )
  }

  if (!group) {
    return (
      <p className="group-alert group-alert--danger group-detail__error" role="alert">
        {error}
      </p>
    )
  }

  return (
    <GroupContent
      group={group}
      membership={membership}
      members={members}
      joinRequests={joinRequests}
      joinRequest={joinRequest}
      lists={lists}
      error={error}
      actions={actions}
    />
  )
}

function useGroupData(id) {
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState(emptyResult)

  useEffect(() => {
    let cancelled = false

    setResult((current) => resetResult(current, id))

    api(`/groups/${id}`)
      .then((data) => {
        if (!cancelled) setResult(toResult(data))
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

  const refresh = () => setReloadKey((key) => key + 1)

  return { ...result, refresh }
}

function useGroupActionState(refresh) {
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState('')

  async function runAction(action, request) {
    setActionError('')
    setBusy(action)

    try {
      await request()
      refresh()
      return true
    } catch (err) {
      setActionError(err.message)
      return false
    } finally {
      setBusy('')
    }
  }

  return { actionError, busy, setActionError, setBusy, runAction }
}

function useGroupListActions({ id, runAction, setActionError }) {
  const [listName, setListName] = useState('')

  async function createGroupList(event) {
    event.preventDefault()
    const name = listName.trim()
    if (!name) {
      setActionError('Anna listalle nimi')
      return
    }

    const succeeded = await runAction('create-list', () => (
      api('/lists', {
        method: 'POST',
        body: { name, groupId: id }
      })
    ))

    if (succeeded) setListName('')
  }

  return { listName, setListName, createGroupList }
}

function useMemberActions({ id, group, navigate, runAction, setActionError, setBusy }) {
  const joinGroup = () => runAction('join', () => (
    api(`/groups/${id}/join-requests`, { method: 'POST' })
  ))

  const updateJoinRequest = (userId, status) => runAction(`request-${userId}`, () => (
    api(`/groups/${id}/join-requests/${userId}`, {
      method: 'PATCH',
      body: { status }
    })
  ))

  function removeMember(member) {
    if (!window.confirm(`Poistetaanko ${member.username} ryhmästä?`)) return

    runAction(`remove-${member.id}`, () => (
      api(`/groups/${id}/members/${member.id}`, { method: 'DELETE' })
    ))
  }

  function promoteMember(member) {
    if (!window.confirm(`Ylennetäänkö ${member.username} ylläpitäjäksi?`)) return

    runAction(`promote-${member.id}`, () => (
      api(`/groups/${id}/members/${member.id}`, { method: 'PATCH' })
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

  return {
    joinGroup,
    updateJoinRequest,
    removeMember,
    promoteMember,
    leaveGroup
  }
}

function useAdminActions({ id, group, navigate, runAction, setActionError, setBusy }) {
  const [renaming, setRenaming] = useState(false)
  const [renameName, setRenameName] = useState('')

  function startRename() {
    setRenameName(group.name)
    setRenaming(true)
  }

  function cancelRename() {
    setRenaming(false)
  }

  async function renameGroup(event) {
    event.preventDefault()
    const name = renameName.trim()
    if (!name) {
      setActionError('Anna ryhmälle nimi')
      return
    }

    const succeeded = await runAction('rename', () => (
      api(`/groups/${id}`, {
        method: 'PATCH',
        body: { name }
      })
    ))

    if (succeeded) setRenaming(false)
  }

  async function deleteGroup() {
    if (!window.confirm(`Poistetaanko ryhmä ${group.name}? Tämä poistaa myös kaikki jäsenyydet.`)) return

    setActionError('')
    setBusy('delete')

    try {
      await api(`/groups/${id}`, { method: 'DELETE' })
      navigate('/groups', { replace: true })
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusy('')
    }
  }

  return {
    renaming,
    renameName,
    setRenameName,
    startRename,
    cancelRename,
    renameGroup,
    deleteGroup
  }
}

function useAdminPanel() {
  const [adminPanelOpen, setAdminPanelOpen] = useState(false)

  const toggleAdminPanel = () => setAdminPanelOpen((open) => !open)
  const closeAdminPanel = () => setAdminPanelOpen(false)

  return { adminPanelOpen, toggleAdminPanel, closeAdminPanel }
}

function useListsPanel() {
  const [listsPanelOpen, setListsPanelOpen] = useState(false)

  const toggleListsPanel = () => setListsPanelOpen((open) => !open)
  const closeListsPanel = () => setListsPanelOpen(false)

  return { listsPanelOpen, toggleListsPanel, closeListsPanel }
}

function useGroupActions({ id, group, navigate, refresh }) {
  const { actionError, busy, setActionError, setBusy, runAction } = useGroupActionState(refresh)
  const memberActions = useMemberActions({
    id,
    group,
    navigate,
    runAction,
    setActionError,
    setBusy
  })
  const adminActions = useAdminActions({
    id,
    group,
    navigate,
    runAction,
    setActionError,
    setBusy
  })
  const adminPanel = useAdminPanel()
  const listsPanel = useListsPanel()
  const listActions = useGroupListActions({ id, runAction, setActionError })

  return {
    actionError,
    busy,
    ...memberActions,
    ...listActions,
    ...adminActions,
    ...adminPanel,
    ...listsPanel
  }
}

export default function GroupDetailpage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    group,
    membership,
    members,
    joinRequests,
    joinRequest,
    lists,
    loading,
    error,
    refresh
  } = useGroupData(id)
  const actions = useGroupActions({ id, group, navigate, refresh })

  return (
    <div className="group-detail">
      <Link to="/groups" className="group-detail__back">
        <i className="bi bi-arrow-left group-detail__back-icon" aria-hidden="true"></i>
        Ryhmät
      </Link>

      <GroupPage
        group={group}
        membership={membership}
        members={members}
        joinRequests={joinRequests}
        joinRequest={joinRequest}
        lists={lists}
        loading={loading}
        error={error}
        actions={actions}
      />
    </div>
  )
}
