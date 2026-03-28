import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ChurchLayout from '@/components/church/ChurchLayout'
import { useChurchStore } from '@/stores/churchStore'
import api from '@/lib/api'

export default function ChurchDiscovery() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const organization = useChurchStore(s => s.organization)

  const [sanctuaryStats, setSanctuaryStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const org = await fetchOrganization(code)
      if (cancelled || !org) return

      if (!cancelled) {
        setSanctuaryStats({
          total: 0,
          matched: 0,
          recentWeek: 0,
          matchRate: 0,
        })
        setLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [code, fetchOrganization])

  return (
    <ChurchLayout>
      <div className="px-6 py-8 max-w-5xl mx-auto">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-semibold text-brown-deep">Discovery</h1>
          <p className="mt-1 font-ui text-sm text-brown-mid">
            Insights into how people are finding and connecting with your community.
          </p>
        </header>

        {loading ? (
          <div className="flex items-center gap-3 py-12">
            <div className="breathing w-2.5 h-2.5 rounded-full bg-gold-warm" />
            <p className="font-ui text-sm text-brown-mid">Loading discovery data...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-2xl border border-brown-deep/5 bg-cream-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-semibold text-brown-deep mb-5">Sanctuary Activity</h2>
              <p className="font-ui text-sm text-brown-mid mb-4">
                Anonymous listening sessions — the front door to your community.
              </p>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl bg-cream-mid p-4">
                  <p className="font-ui text-xs uppercase tracking-wider text-brown-light">Total Sessions</p>
                  <p className="mt-1 font-display text-2xl font-bold text-brown-deep">{sanctuaryStats?.total}</p>
                </div>
                <div className="rounded-xl bg-cream-mid p-4">
                  <p className="font-ui text-xs uppercase tracking-wider text-brown-light">This Week</p>
                  <p className="mt-1 font-display text-2xl font-bold text-brown-deep">{sanctuaryStats?.recentWeek}</p>
                </div>
                <div className="rounded-xl bg-cream-mid p-4">
                  <p className="font-ui text-xs uppercase tracking-wider text-brown-light">Matched</p>
                  <p className="mt-1 font-display text-2xl font-bold text-moss">{sanctuaryStats?.matched}</p>
                </div>
                <div className="rounded-xl bg-cream-mid p-4">
                  <p className="font-ui text-xs uppercase tracking-wider text-brown-light">Match Rate</p>
                  <p className="mt-1 font-display text-2xl font-bold text-gold-deep">{sanctuaryStats?.matchRate}%</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-brown-deep/5 bg-cream-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-semibold text-brown-deep mb-3">Entry Paths</h2>
              <p className="font-ui text-sm text-brown-mid mb-4">
                What brings people through the door.
              </p>
              <div className="space-y-3">
                {[
                  { label: 'Exploring', desc: 'Curious about faith or community', icon: '🌿' },
                  { label: 'Hurting', desc: 'Going through a difficult season', icon: '💧' },
                  { label: 'Questioning', desc: 'Seeking answers or understanding', icon: '✨' },
                ].map(path => (
                  <div key={path.label} className="flex items-center gap-4 rounded-xl bg-cream-mid p-4">
                    <span className="text-2xl">{path.icon}</span>
                    <div>
                      <p className="font-ui text-sm font-medium text-brown-deep">{path.label}</p>
                      <p className="font-ui text-xs text-brown-mid">{path.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ChurchLayout>
  )
}
