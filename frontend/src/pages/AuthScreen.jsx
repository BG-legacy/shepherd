import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'

function navigateByRole(navigate, profile) {
  const role = profile?.role
  if (role === 'shepherd') {
    navigate('/shepherd/flock', { replace: true })
  } else if (role === 'lead_shepherd' || role === 'pastor') {
    navigate('/council', { replace: true })
  } else {
    navigate('/home', { replace: true })
  }
}

export default function AuthScreen() {
  const navigate = useNavigate()
  const signIn = useAuthStore(s => s.signIn)
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const isLoading = useAuthStore(s => s.isLoading)

  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (user && !isLoading) {
      navigateByRole(navigate, profile)
    }
  }, [user, profile, isLoading, navigate])

  const handleSendLink = async e => {
    e.preventDefault()
    setFormError('')
    const trimmed = email.trim().toLowerCase()
    if (!trimmed || !trimmed.includes('@')) {
      setFormError('Enter a valid email address.')
      return
    }
    try {
      await signIn(trimmed)
      setSent(true)
    } catch (err) {
      setFormError(err?.message || 'Could not send login link.')
    }
  }

  return (
    <div className="min-h-screen bg-cream-light">
      <div className="mobile-container max-w-[430px] px-4 pb-16 pt-16">
        <h1 className="font-display text-center text-3xl font-semibold text-brown-deep">
          Welcome back
        </h1>
        <p className="font-ui mx-auto mt-3 max-w-sm text-center text-sm text-brown-mid">
          Sign in with your email. We&apos;ll send you a magic link.
        </p>

        {!sent ? (
          <form className="mt-10 flex flex-col gap-4" onSubmit={handleSendLink}>
            <label className="font-ui text-sm font-medium text-brown-deep">
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-2xl border border-brown-deep/15 bg-cream-white px-4 py-3 text-base text-brown-deep placeholder:text-brown-pale focus:border-gold-warm focus:outline-none focus:ring-2 focus:ring-gold-warm/25"
              />
            </label>
            {formError ? (
              <p className="text-sm text-ember" role="alert">
                {formError}
              </p>
            ) : null}
            <Button type="submit" size="lg" className="w-full" loading={isLoading}>
              Send login link
            </Button>
          </form>
        ) : (
          <div className="mt-10 flex flex-col items-center gap-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-warm/15">
              <span className="text-3xl">✉️</span>
            </div>
            <div className="text-center">
              <p className="font-ui text-base font-medium text-brown-deep">
                Check your inbox
              </p>
              <p className="font-ui mt-2 text-sm text-brown-mid">
                We sent a login link to{' '}
                <span className="font-medium text-brown-deep">{email}</span>.
                <br />
                Click the link in the email to sign in.
              </p>
            </div>
            <button
              type="button"
              onClick={() => { setSent(false); setFormError('') }}
              className="font-ui text-sm text-brown-mid underline underline-offset-2 hover:text-brown-deep"
            >
              Use a different email
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
