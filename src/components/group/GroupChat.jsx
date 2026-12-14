import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../api.js'
import './GroupChat.css'

const POLL_INTERVAL = 5000
const MAX_MESSAGE_LENGTH = 2000

const formatTime = (value) => new Date(value).toLocaleString('fi-FI', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
})

const mergeMessages = (current, incoming) => {
  const byId = new Map(current.map((message) => [String(message.id), message]))

  for (const message of incoming) byId.set(String(message.id), message)

  return [...byId.values()].sort((a, b) => Number(a.id) - Number(b.id))
}

const useGroupMessages = (groupId) => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)

  const merge = useCallback((incoming) => {
    setMessages((current) => mergeMessages(current, incoming))
  }, [])

  const fetchLatest = useCallback(async () => {
    try {
      const data = await api(`/groups/${groupId}/messages`)
      merge(data.messages)
      setHasMore(data.hasMore)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [groupId, merge])

  useEffect(() => {
    setMessages([])
    setHasMore(false)
    setLoading(true)
    fetchLatest()
  }, [fetchLatest])

  useEffect(() => {
    const timer = setInterval(fetchLatest, POLL_INTERVAL)
    return () => clearInterval(timer)
  }, [fetchLatest])

  const loadOlder = async () => {
    const oldest = messages[0]?.id
    if (!oldest) return

    try {
      const data = await api(`/groups/${groupId}/messages?before=${oldest}`)
      setMessages((current) => mergeMessages(data.messages, current))
      setHasMore(data.hasMore)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return { messages, loading, error, hasMore, fetchLatest, loadOlder, addMessage: (message) => merge([message]) }
}

const useComposer = (groupId, addMessage, inputRef) => {
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  const send = async (event) => {
    event.preventDefault()
    const content = draft.trim()
    if (!content) return

    setSending(true)
    setSendError('')

    try {
      const data = await api(`/groups/${groupId}/messages`, {
        method: 'POST',
        body: { content }
      })
      addMessage(data.message)
      setDraft((current) => (current === draft ? '' : current))
    } catch (err) {
      setSendError(err.message)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  return { draft, setDraft, sending, sendError, send }
}

function MessageItem({ message, isOwn }) {
  return (
    <li className={`group-chat__message${isOwn ? ' group-chat__message--own' : ''}`}>
      <div className="group-chat__meta">
        <span className="group-chat__author">{isOwn ? 'Sinä' : message.username}</span>
        <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
      </div>
      <p className="group-chat__text">{message.content}</p>
    </li>
  )
}

function MessageList({ messages, currentUserId, listRef, loading, error, onRetry }) {
  if (loading) {
    return (
      <p className="group-chat__status">
        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
        Ladataan viestejä…
      </p>
    )
  }

  if (error && messages.length === 0) {
    return (
      <div className="group-chat__status" role="alert">
        {error}
        <button
          type="button"
          className="group-button group-button--small group-button--outline-primary ms-2"
          onClick={onRetry}
        >
          Yritä uudelleen
        </button>
      </div>
    )
  }

  if (messages.length === 0) {
    return <p className="group-chat__status">Ei vielä viestejä. Aloita keskustelu.</p>
  }

  return (
    <ul className="group-chat__messages" ref={listRef} role="log" aria-label="Ryhmäkeskustelun viestit">
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isOwn={String(message.userId) === String(currentUserId)}
        />
      ))}
    </ul>
  )
}

function MessageComposer({ draft, sending, error, inputRef, onChange, onSubmit }) {
  return (
    <form className="group-chat__composer" onSubmit={onSubmit}>
      <label className="visually-hidden" htmlFor="group-chat-message">Viesti</label>
      <input
        id="group-chat-message"
        className="group-chat__input"
        type="text"
        value={draft}
        onChange={(event) => onChange(event.target.value)}
        maxLength={MAX_MESSAGE_LENGTH}
        placeholder="Kirjoita viesti…"
        autoComplete="off"
        ref={inputRef}
      />
      <button
        type="submit"
        className="group-button group-button--primary"
        disabled={sending || draft.trim() === ''}
      >
        {sending ? 'Lähetetään…' : 'Lähetä'}
      </button>

      {error && <p className="group-chat__error" role="alert">{error}</p>}
    </form>
  )
}

export default function GroupChat({ groupId, currentUserId }) {
  const { messages, loading, error, hasMore, fetchLatest, loadOlder, addMessage } = useGroupMessages(groupId)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const { draft, setDraft, sending, sendError, send } = useComposer(groupId, addMessage, inputRef)
  const latestId = messages[messages.length - 1]?.id

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [latestId])

  return (
    <section className="group-panel" aria-labelledby="group-chat-title">
      <div className="group-panel__body">
        <div className="group-panel__header">
          <h2 className="group-panel__title" id="group-chat-title">Ryhmäkeskustelu</h2>
          <span className="group-chat__hint">Päivittyy automaattisesti</span>
        </div>

        {hasMore && (
          <button
            type="button"
            className="group-button group-button--small group-button--outline-secondary group-chat__older"
            onClick={loadOlder}
          >
            Lataa aiemmat viestit
          </button>
        )}

        <MessageList
          messages={messages}
          currentUserId={currentUserId}
          listRef={listRef}
          loading={loading}
          error={error}
          onRetry={fetchLatest}
        />

        {error && messages.length > 0 && (
          <p className="group-chat__error" role="alert">{error}</p>
        )}

        <MessageComposer
          draft={draft}
          sending={sending}
          error={sendError}
          inputRef={inputRef}
          onChange={setDraft}
          onSubmit={send}
        />
      </div>
    </section>
  )
}
