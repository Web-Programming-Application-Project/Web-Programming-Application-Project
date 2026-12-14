import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../components/authContext'
import { api } from '../api.js'
import FormField from '../components/FormField'
import './Accountpage.css'

function usePasswordChange() {
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function changePassword(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    const form = event.currentTarget
    const currentPassword = form.currentPassword.value
    const newPassword = form.newPassword.value
    const confirmPassword = form.confirmPassword.value

    if (newPassword !== confirmPassword) {
      setError('Uudet salasanat eivät täsmää')
      return
    }

    setLoading(true)
    try {
      await api('/auth/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword }
      })
      form.reset()
      setMessage('Salasana vaihdettu')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { error, message, loading, changePassword }
}

function PasswordForm() {
  const { error, message, loading, changePassword } = usePasswordChange()
  const [showForm, setShowForm] = useState(false)

  return (
    <>
      {!showForm && (
        <button
          type="button"
          className="btn btn-primary w-100"
          aria-expanded="false"
          onClick={() => setShowForm(true)}
        >
          Vaihda salasana
        </button>
      )}

      {showForm && (
        <form onSubmit={changePassword}>
          <FormField
            label="Nykyinen salasana"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
          />
          <FormField
            label="Uusi salasana"
            name="newPassword"
            type="password"
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
          />
          <FormField
            label="Vahvista uusi salasana"
            name="confirmPassword"
            type="password"
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
          />

          <div className="d-flex gap-2">
            <button className="btn btn-primary flex-grow-1" disabled={loading}>
              {loading ? 'Vaihdetaan…' : 'Vaihda salasana'}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={loading}
              onClick={() => setShowForm(false)}
            >
              Peruuta
            </button>
          </div>
        </form>
      )}

      {message && <p className="alert alert-success mt-3 mb-0" role="status">{message}</p>}
      {error && <p className="alert alert-danger mt-3 mb-0" role="alert">{error}</p>}
    </>
  )
}

function useAccountDeletion() {
  const { deleteAccount } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function removeAccount(event) {
    event.preventDefault()
    setError('')

    const password = event.currentTarget.password.value
    if (!window.confirm('Poistetaanko tili? Myös arvostelusi ja listasi poistetaan.')) return

    setLoading(true)
    try {
      await deleteAccount(password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { error, loading, removeAccount }
}

function DeleteAccountForm() {
  const { error, loading, removeAccount } = useAccountDeletion()
  const [showForm, setShowForm] = useState(false)

  return (
    <section className="account-section">
      <h2 className="account-section-title">Poista tili</h2>
      <p className="account-hint">
        Tilin poistaminen poistaa pysyvästi käyttäjän, arvostelut, listat ja ryhmäjäsenyydet.
      </p>

      {!showForm && (
        <button
          type="button"
          className="account-danger-button"
          aria-expanded="false"
          onClick={() => setShowForm(true)}
        >
          Poista tili
        </button>
      )}

      {showForm && (
        <form onSubmit={removeAccount}>
          <FormField
            label="Vahvista salasana"
            name="password"
            type="password"
            autoComplete="current-password"
          />

          <div className="d-flex gap-2">
            <button className="btn btn-danger flex-grow-1" disabled={loading}>
              {loading ? 'Poistetaan…' : 'Poista tili'}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={loading}
              onClick={() => setShowForm(false)}
            >
              Peruuta
            </button>
          </div>
        </form>
      )}

      {error && <p className="account-error" role="alert">{error}</p>}
    </section>
  )
}


export default function Accountpage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="account-wrapper">
      <div className="card shadow account-card">
        <div className="card-body p-4">
          <h1 className="h3 text-center mb-4">Oma tili</h1>

          <dl className="row mb-0">
            <dt className="col-4">Käyttäjänimi</dt>
            <dd className="col-8">{user.username}</dd>

            <dt className="col-4">Sähköposti</dt>
            <dd className="col-8 mb-0">{user.email}</dd>
          </dl>

          <hr className="my-4" />

          <PasswordForm />
          <DeleteAccountForm />
        </div>
      </div>
    </div>
  )
}
