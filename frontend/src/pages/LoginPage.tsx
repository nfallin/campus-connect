
import { useEffect, useState } from 'react'
import '../components/Form.css'

type LoginPageProps = {
  onLogin: (identifier: string, password: string) => Promise<void>
  onRegister: (username: string, email: string, password: string) => Promise<void>
}

function LoginPage({ onLogin, onRegister }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [invalidFields, setInvalidFields] = useState<Array<'identifier' | 'email' | 'password'>>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const firstInvalidField = invalidFields[0]
    if (!firstInvalidField) return

    const inputId = firstInvalidField === 'identifier' ? 'username' : firstInvalidField
    document.getElementById(inputId)?.focus()
  }, [invalidFields])

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()

    const missingIdentifier = !username.trim()
    const missingEmail = mode === 'register' && !email.trim()
    if (missingIdentifier || missingEmail) {
      setError(mode === 'login'
        ? 'Enter a username or email.'
        : 'Enter a username and email.')
      setInvalidFields([
        ...(missingIdentifier ? ['identifier' as const] : []),
        ...(missingEmail ? ['email' as const] : []),
      ])
      return
    }

    if (!password) {
      setError('Enter a password.')
      setInvalidFields(['password'])
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      setInvalidFields(['password'])
      return
    }

    setSubmitting(true)
    setError('')
    setInvalidFields([])

    try {
      if (mode === 'login') {
        await onLogin(username.trim(), password)
      } else {
        await onRegister(username.trim(), email.trim(), password)
      }
    } catch (err) {
      console.error('Authentication failed', err)
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.')
      setInvalidFields([])
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main id="main-content" className="card login-card" tabIndex={-1}
      style={{ minWidth: 'min(100%, 360px)', margin: '0 auto', padding: '2rem' }}>
      <form onSubmit={handleSubmit} noValidate aria-labelledby="login-title">
        <div className="login-intro">
          <h1 id="login-title" tabIndex={-1}>
            {mode === 'login' ? 'Log in' : 'Create an account'}
          </h1>
        </div>

        <div className="field">
          <label htmlFor="username">{mode === 'login' ? 'Username or email' : 'Username'}</label>
          <input
            id="username"
            type="text"
            placeholder={mode === 'login' ? 'Username or email' : 'Your username'}
            autoComplete="username"
            required
            aria-invalid={invalidFields.includes('identifier')}
            aria-describedby={invalidFields.includes('identifier') ? 'auth-error' : undefined}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              setError('')
              setInvalidFields([])
            }}
          />
        </div>

        {mode === 'register' && <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            aria-invalid={invalidFields.includes('email')}
            aria-describedby={invalidFields.includes('email') ? 'auth-error' : undefined}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
              setInvalidFields([])
            }}
          />
        </div>}

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            aria-invalid={invalidFields.includes('password')}
            aria-describedby={invalidFields.includes('password') ? 'auth-error' : undefined}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
              setInvalidFields([])
            }}
          />
        </div>

        <button
          type="submit"
          className="button button-primary create-btn"
          disabled={submitting}
        >
          {submitting ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Register'}
        </button>

        {error && (
          <div className="form-message" id="auth-error" role="alert">
            {error.includes('\n') ? (
              <ul>
                {error.split('\n').map((message) => <li key={message}>{message}</li>)}
              </ul>
            ) : <p>{error}</p>}
          </div>
        )}

        <button type="button" className="button button-secondary login-toggle" onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login')
          setError('')
          setInvalidFields([])
        }}>
          {mode === 'login' ? 'Create a new account' : 'I already have an account'}
        </button>
      </form>
    </main>
  )
}

export default LoginPage
