import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Layout } from '@/components/ui/Layout'
import { ScoreRing } from '@/components/ui/ScoreRing'
import { useAuthStore } from '@/stores/authStore'
import { useCouncilStore } from '@/stores/councilStore'
import api from '@/lib/api'

function countStates(members) {
  const counts = {
    thriving: 0,
    wandering: 0,
    lost: 0,
    new_lamb: 0,
  }
  for (const m of members) {
    const s = m?.profiles?.sheep_state
    if (s && Object.prototype.hasOwnProperty.call(counts, s)) {
      counts[s] += 1
    }
  }
  return counts
}

export default function CouncilDashboard() {
  const location = useLocation()
  const showTransfer = location.pathname.replace(/\/$/, '').endsWith('/transfer')

  const user = useAuthStore(s => s.user)
  const orgId = user?.orgId

  const churchPastureScore = useCouncilStore(s => s.churchPastureScore)
  const councilBrief = useCouncilStore(s => s.councilBrief)
  const neglectAlerts = useCouncilStore(s => s.neglectAlerts)
  const isLoading = useCouncilStore(s => s.isLoading)

  const fetchCouncil = useCouncilStore(s => s.fetchCouncil)
  const fetchNeglectAlerts = useCouncilStore(s => s.fetchNeglectAlerts)
  const generateCouncilBrief = useCouncilStore(s => s.generateCouncilBrief)
  const transferMember = useCouncilStore(s => s.transferMember)

  const [shepherdRows, setShepherdRows] = useState([])
  const [briefLoading, setBriefLoading] = useState(false)
  const [flocks, setFlocks] = useState([])
  const [members, setMembers] = useState([])
  const [fromFlockId, setFromFlockId] = useState('')
  const [toFlockId, setToFlockId] = useState('')
  const [memberId, setMemberId] = useState('')
  const [transferNote, setTransferNote] = useState('')
  const [transferDone, setTransferDone] = useState(false)
  const [transferError, setTransferError] = useState('')

  useEffect(() => {
    if (!orgId) return
    void fetchCouncil(orgId)
    void fetchNeglectAlerts(orgId)
  }, [orgId, fetchCouncil, fetchNeglectAlerts])

  useEffect(() => {
    if (!orgId) return

    let cancelled = false

    const loadShepherds = async () => {
      try {
        const org = await api.get('/api/church/organization')
        const shepherds = (org?.members || []).filter(m =>
          ['SHEPHERD', 'LEAD_SHEPHERD'].includes(m.role)
        )
        if (!cancelled) setShepherdRows(shepherds)
      } catch {
        if (!cancelled) setShepherdRows([])
      }
    }

    const loadFlocks = async () => {
      try {
        const data = await api.get('/api/flocks')
        if (!cancelled) setFlocks(data || [])
      } catch {
        if (!cancelled) setFlocks([])
      }
    }

    void loadShepherds()
    void loadFlocks()
    return () => {
      cancelled = true
    }
  }, [orgId])

  useEffect(() => {
    if (!fromFlockId) {
      setMembers([])
      setMemberId('')
      return
    }

    let cancelled = false

    const loadMembers = async () => {
      try {
        const allFlocks = await api.get('/api/flocks')
        const flock = (allFlocks || []).find(f => f.id === fromFlockId)
        const memberList = (flock?.members || []).map(fm => ({
          member_id: fm.member?.id || fm.memberId,
          profiles: { display_name: fm.member?.displayName || 'Member' },
        }))
        if (!cancelled) {
          setMembers(memberList)
          setMemberId('')
        }
      } catch {
        if (!cancelled) {
          setMembers([])
          setMemberId('')
        }
      }
    }

    void loadMembers()
    return () => {
      cancelled = true
    }
  }, [fromFlockId])

  const handleBrief = async () => {
    if (!orgId) return
    setBriefLoading(true)
    try {
      await generateCouncilBrief(orgId)
    } finally {
      setBriefLoading(false)
    }
  }

  const handleTransfer = async e => {
    e.preventDefault()
    setTransferError('')
    if (!memberId || !fromFlockId || !toFlockId || fromFlockId === toFlockId) {
      setTransferError('Choose a member, source flock, and a different destination flock.')
      return
    }
    try {
      await transferMember(memberId, fromFlockId, toFlockId, transferNote)
      setTransferDone(true)
      setTransferNote('')
      setMemberId('')
      if (orgId) void fetchCouncil(orgId)
    } catch {
      setTransferError('Transfer could not be completed.')
    }
  }

  return (
    <Layout>
      <div className="px-4 pb-12 pt-6">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-semibold text-brown-deep">
            Council overview
          </h1>
          <p className="font-ui mt-1 text-sm text-brown-mid">
            Whole-community health and shepherd load.
          </p>
        </header>

        {isLoading ? (
          <p className="font-ui mb-6 text-sm text-brown-mid">Loading council data…</p>
        ) : null}

        <section
          className="church-pasture-score mb-10 flex flex-col items-center"
          aria-label="Church pasture score"
        >
          <ScoreRing
            score={churchPastureScore}
            size="lg"
            label="Church pasture score"
          />
        </section>

        <section className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-brown-deep">
              Council brief
            </h2>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              loading={briefLoading}
              onClick={() => void handleBrief()}
            >
              Refresh brief
            </Button>
          </div>
          <div className="font-ui mt-3 rounded-2xl border border-brown-deep/10 bg-cream-white px-4 py-4 text-sm leading-relaxed text-brown-mid shadow-sm">
            {councilBrief ||
              'Generate a fresh brief to see themes, risks, and encouragements for this season.'}
          </div>
        </section>

        {showTransfer ? (
          <section className="mb-10 rounded-2xl border border-gold-warm/40 bg-gold-glow/50 px-4 py-5">
            <h2 className="font-display text-lg font-semibold text-brown-deep">
              Transfer a member
            </h2>
            <p className="font-ui mt-1 text-sm text-brown-mid">
              Move someone to another flock with a short handoff note.
            </p>
            <form className="mt-4 flex flex-col gap-3" onSubmit={handleTransfer}>
              <label className="text-sm font-medium text-brown-deep">
                From flock
                <select
                  value={fromFlockId}
                  onChange={e => setFromFlockId(e.target.value)}
                  className="font-ui mt-1 w-full rounded-xl border border-brown-deep/15 bg-cream-white px-3 py-2 text-sm"
                >
                  <option value="">Select flock</option>
                  {flocks.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-brown-deep">
                Member
                <select
                  value={memberId}
                  onChange={e => setMemberId(e.target.value)}
                  className="font-ui mt-1 w-full rounded-xl border border-brown-deep/15 bg-cream-white px-3 py-2 text-sm"
                  disabled={!fromFlockId}
                >
                  <option value="">Select member</option>
                  {members.map(m => (
                    <option key={m.member_id} value={m.member_id}>
                      {m.profiles?.display_name || 'Member'}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-brown-deep">
                To flock
                <select
                  value={toFlockId}
                  onChange={e => setToFlockId(e.target.value)}
                  className="font-ui mt-1 w-full rounded-xl border border-brown-deep/15 bg-cream-white px-3 py-2 text-sm"
                >
                  <option value="">Select flock</option>
                  {flocks.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-brown-deep">
                Handoff note
                <textarea
                  value={transferNote}
                  onChange={e => setTransferNote(e.target.value)}
                  rows={3}
                  className="font-ui mt-1 w-full resize-none rounded-xl border border-brown-deep/15 bg-cream-white px-3 py-2 text-sm"
                />
              </label>
              {transferError ? (
                <p className="text-sm text-ember" role="alert">
                  {transferError}
                </p>
              ) : null}
              {transferDone ? (
                <p className="text-sm font-medium text-state-thriving">Transfer recorded.</p>
              ) : null}
              <Button type="submit" variant="primary">
                Transfer member
              </Button>
            </form>
          </section>
        ) : null}

        <section className="mb-10">
          <h2 className="font-display text-lg font-semibold text-brown-deep">
            Shepherds
          </h2>
          <ul className="mt-4 flex flex-col gap-4">
            {shepherdRows.map(s => {
              const flock = s.flocks?.[0]
              const memberRows = flock?.flock_members || []
              const breakdown = countStates(memberRows)
              const flockSize = memberRows.length

              return (
                <li key={s.id}>
                  <article className="shepherd-card rounded-2xl border border-brown-deep/10 bg-cream-white px-4 py-4 shadow-sm">
                    <p className="font-ui text-lg font-semibold text-brown-deep">
                      {s.display_name}
                    </p>
                    <p className="font-ui mt-1 text-sm text-brown-mid">
                      Flock size:{' '}
                      <span className="font-medium text-brown-deep tabular-nums">{flockSize}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-6">
                      <ScoreRing
                        score={flock?.distribution_score ?? 0}
                        size="sm"
                        label="Distribution"
                      />
                      <div className="font-ui text-sm text-brown-mid">
                        <p className="font-medium text-brown-deep">State breakdown</p>
                        <p className="mt-1">
                          Thriving {breakdown.thriving} · Wandering {breakdown.wandering} · Lost{' '}
                          {breakdown.lost} · New {breakdown.new_lamb}
                        </p>
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-brown-deep">
            Organization neglect signals
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {neglectAlerts.length === 0 ? (
              <li className="font-ui text-sm text-brown-mid">No open org-level neglect alerts.</li>
            ) : (
              neglectAlerts.map(a => (
                <li
                  key={a.id}
                  className="rounded-xl border border-brown-deep/10 bg-cream-white px-3 py-2 text-sm text-brown-mid"
                >
                  <span className="font-medium text-brown-deep">{a.alert_type}</span>
                  {a.profiles?.display_name ? (
                    <span className="ml-2">Shepherd: {a.profiles.display_name}</span>
                  ) : null}
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </Layout>
  )
}
