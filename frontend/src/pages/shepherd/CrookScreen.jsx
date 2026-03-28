import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useFlockStore } from '@/stores/flockStore'
import api from '@/lib/api'

export default function CrookScreen({ alertId }) {
  const generateCrookDraft = useFlockStore(s => s.generateCrookDraft)
  const sendCrookMessage = useFlockStore(s => s.sendCrookMessage)

  const [alertRow, setAlertRow] = useState(null)
  const [memberName, setMemberName] = useState('')
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [regenerating, setRegenerating] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [loadError, setLoadError] = useState('')

  const loadDraft = useCallback(
    async (alert) => {
      if (!alert?.member_id) return
      setRegenerating(true)
      try {
        const text = await generateCrookDraft(alert.member_id, {
          alert,
          days_silent: alert.days_silent,
          trigger_reason: alert.trigger_reason,
        })
        setDraft(text)
      } finally {
        setRegenerating(false)
      }
    },
    [generateCrookDraft],
  )

  useEffect(() => {
    if (!alertId) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setLoadError('')
      try {
        const data = null
        const error = null

        if (cancelled) return
        if (error || !data) {
          setLoadError('Could not load this alert.')
          setLoading(false)
          return
        }

        setAlertRow(data)
        const prof = data.profiles
        const resolvedName = Array.isArray(prof)
          ? prof[0]?.display_name
          : prof?.display_name
        setMemberName(resolvedName || 'Member')
        await loadDraft(data)
      } catch {
        if (!cancelled) setLoadError('Could not load this alert.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [alertId, loadDraft])

  const handleRegenerate = () => {
    if (alertRow) void loadDraft(alertRow)
  }

  const handleSend = async () => {
    if (!alertId || !draft.trim()) return
    setSending(true)
    try {
      await sendCrookMessage(alertId, draft.trim())
      setSent(true)
    } finally {
      setSending(false)
    }
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-cream-light px-4 py-10">
        <p className="font-ui text-center text-sm text-ember">{loadError}</p>
      </div>
    )
  }

  if (loading || !alertRow) {
    return (
      <div className="min-h-screen bg-cream-light px-4 py-10">
        <p className="font-ui text-center text-sm text-brown-mid">Loading alert…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream-light">
      <div className="mobile-container max-w-[430px] px-4 pb-12 pt-8">
        <header className="mb-6">
          <h1 className="font-display text-2xl font-semibold text-brown-deep">
            Crook alert
          </h1>
          <p className="font-ui mt-1 text-sm text-brown-mid">
            A gentle reach-out for someone who may need you.
          </p>
        </header>

        {sent ? (
          <div className="rounded-2xl border border-state-thriving-border bg-state-thriving-bg px-5 py-6 text-center">
            <p className="font-display text-lg font-semibold text-state-thriving">
              Message sent
            </p>
            <p className="font-ui mt-2 text-sm text-brown-mid">
              {memberName} will see your note in messages.
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-brown-deep/10 bg-cream-white px-4 py-4 shadow-sm">
              <p className="font-ui text-sm text-brown-mid">Member</p>
              <p className="font-ui text-lg font-semibold text-brown-deep">{memberName}</p>
              <dl className="font-ui mt-4 grid gap-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-brown-mid">Days silent</dt>
                  <dd className="font-medium tabular-nums text-brown-deep">
                    {alertRow.days_silent ?? 0}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-brown-mid">Trigger</dt>
                  <dd className="text-right font-medium text-brown-deep">
                    {alertRow.trigger_reason || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <label className="font-ui mt-6 block text-sm font-medium text-brown-deep">
              Draft message
              <textarea
                role="textbox"
                value={draft}
                onChange={e => setDraft(e.target.value)}
                rows={8}
                className="font-ui mt-2 w-full resize-none rounded-2xl border border-brown-deep/15 bg-cream-white px-4 py-3 text-sm text-brown-deep focus:border-gold-warm focus:outline-none focus:ring-2 focus:ring-gold-warm/25"
              />
            </label>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                className="w-full sm:flex-1"
                loading={regenerating}
                disabled={regenerating || sending}
                onClick={handleRegenerate}
              >
                Regenerate
              </Button>
              <Button
                type="button"
                className="w-full sm:flex-1"
                loading={sending}
                disabled={!draft.trim() || sending || regenerating}
                onClick={() => void handleSend()}
              >
                Send
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
