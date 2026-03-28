import { useEffect, useMemo, useState } from 'react'
import { Layout } from '@/components/ui/Layout'
import { ScoreRing } from '@/components/ui/ScoreRing'
import { SheepStateIndicator } from '@/components/ui/SheepStateIndicator'
import { useFlockStore } from '@/stores/flockStore'
import api from '@/lib/api'

function neglectMessage(alert, nameLookup) {
  const name = nameLookup[alert.member_id] || 'This member'
  switch (alert.alert_type) {
    case 'favorite':
      return {
        title: 'Distribution alert',
        body: 'Care may be uneven across your flock. Consider balancing attention this week.',
      }
    case 'ghost':
      return {
        title: 'Shepherd inactive',
        body: 'There has been a stretch without recorded care activity.',
      }
    case 'neglected':
      return {
        title: 'Member needs follow-up',
        body: `${name} may need a gentle check-in.`,
      }
    case 'cluster':
      return {
        title: 'Cluster warning',
        body: 'Several members in this flock may be drifting together without enough contact.',
      }
    default:
      return {
        title: 'Care signal',
        body: 'Review this alert in your tools when you can.',
      }
  }
}

export default function FlockDashboard({ flockId }) {
  const flock = useFlockStore(s => s.flock)
  const flockStats = useFlockStore(s => s.flockStats)
  const crookAlerts = useFlockStore(s => s.crookAlerts)
  const neglectAlerts = useFlockStore(s => s.neglectAlerts)
  const woolReport = useFlockStore(s => s.woolReport)
  const isLoading = useFlockStore(s => s.isLoading)

  const fetchFlock = useFlockStore(s => s.fetchFlock)
  const fetchCrookAlerts = useFlockStore(s => s.fetchCrookAlerts)
  const fetchNeglectAlerts = useFlockStore(s => s.fetchNeglectAlerts)
  const fetchWoolReport = useFlockStore(s => s.fetchWoolReport)

  const [memberNames, setMemberNames] = useState({})

  useEffect(() => {
    if (!flockId) return

    let cancelled = false

    const load = async () => {
      if (cancelled) return
      await fetchFlock()
      await fetchCrookAlerts()
      await fetchNeglectAlerts()
      await fetchWoolReport()
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [
    flockId,
    fetchFlock,
    fetchCrookAlerts,
    fetchNeglectAlerts,
    fetchWoolReport,
  ])

  useEffect(() => {
    let cancelled = false

    const loadNames = async () => {
      const ids = neglectAlerts.map(a => a.member_id).filter(Boolean)
      if (ids.length === 0) {
        if (!cancelled) setMemberNames({})
        return
      }

      const map = {}
      for (const id of ids) {
        map[id] = 'Member'
      }
      if (!cancelled) setMemberNames(map)
    }

    void loadNames()
    return () => {
      cancelled = true
    }
  }, [neglectAlerts])

  const sortedMembers = useMemo(
    () => [...flock].sort((a, b) => (b.neglect_score || 0) - (a.neglect_score || 0)),
    [flock],
  )

  return (
    <Layout>
      <div className="px-4 pb-10 pt-6">
        <header className="mb-6">
          <h1 className="font-display text-2xl font-semibold text-brown-deep">
            Flock overview
          </h1>
          <p className="font-ui mt-1 text-sm text-brown-mid">
            Pasture health, care signals, and your people.
          </p>
        </header>

        {isLoading ? (
          <p className="font-ui text-sm text-brown-mid">Loading flock…</p>
        ) : null}

        <section className="mb-8 flex flex-wrap justify-center gap-8">
          <ScoreRing
            score={flockStats?.pastureScore ?? 0}
            size="lg"
            label="Pasture score"
          />
          <ScoreRing
            score={flockStats?.distributionScore ?? 0}
            size="lg"
            label="Distribution score"
          />
        </section>

        <section className="mb-8">
          <h2 className="font-display text-lg font-semibold text-brown-deep">
            Wool report
          </h2>
          <div className="font-ui mt-2 rounded-2xl border border-brown-deep/10 bg-cream-white px-4 py-4 text-sm leading-relaxed text-brown-mid shadow-sm">
            {woolReport || 'No wool report yet. Check back after the next run.'}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-lg font-semibold text-brown-deep">
            Crook alerts
          </h2>
          <p className="font-ui mt-1 text-sm text-brown-mid">
            Open signals:{' '}
            <span className="font-semibold text-brown-deep">{crookAlerts.length}</span>
          </p>
        </section>

        <section className="mb-8">
          <h2 className="font-display text-lg font-semibold text-brown-deep">
            Neglect signals
          </h2>
          <div className="mt-3 flex flex-col gap-3">
            {neglectAlerts.length === 0 ? (
              <p className="font-ui text-sm text-brown-mid">No open neglect alerts.</p>
            ) : (
              neglectAlerts.map(a => {
                const msg = neglectMessage(a, memberNames)
                return (
                  <div
                    key={a.id}
                    className="rounded-2xl border border-brown-deep/10 bg-gold-glow/60 px-4 py-3"
                  >
                    <p className="font-ui text-sm font-semibold text-brown-deep">
                      {msg.title}
                    </p>
                    <p className="font-ui mt-1 text-sm text-brown-mid">{msg.body}</p>
                  </div>
                )
              })
            )}
          </div>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-brown-deep">
            Members
          </h2>
          <p className="font-ui mt-1 text-xs text-brown-mid">
            Sorted by neglect score (highest first)
          </p>
          <ul className="mt-4 flex flex-col gap-3">
            {sortedMembers.map(m => (
              <li key={m.id}>
                <div
                  data-testid="member-card"
                  className="flex flex-col gap-2 rounded-2xl border border-brown-deep/10 bg-cream-white px-4 py-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-ui font-semibold text-brown-deep">
                      {m.display_name}
                    </p>
                    <SheepStateIndicator state={m.sheep_state} size="sm" />
                  </div>
                  <p className="font-ui text-xs text-brown-mid">
                    Neglect score:{' '}
                    <span className="font-medium text-brown-deep tabular-nums">
                      {m.neglect_score ?? 0}
                    </span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

      </div>
    </Layout>
  )
}
