import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'
import { ShepherdButton } from '@/components/ui/Button'
import { ShepherdStatusPill } from '@/components/ui/ShepherdBadge'
import { useChurchStore } from '@/stores/churchStore'

function scoreColor(score) {
  if (score >= 90) return 'text-shepherd-moss'
  if (score >= 75) return 'text-shepherd-gold-d'
  return 'text-shepherd-ember'
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.25 },
  }),
}

export default function ChurchShepherds() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const fetchShepherds = useChurchStore(s => s.fetchShepherds)
  const fetchInvitations = useChurchStore(s => s.fetchInvitations)
  const shepherds = useChurchStore(s => s.shepherds)
  const invitations = useChurchStore(s => s.invitations)

  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const org = await fetchOrganization(code)
      if (cancelled || !org) return
      await Promise.all([fetchShepherds(org.id), fetchInvitations(org.id)])
    }
    void load()
    return () => { cancelled = true }
  }, [code, fetchOrganization, fetchShepherds, fetchInvitations])

  const totalMembers = shepherds.reduce((sum, s) => sum + (s.flocks?.[0]?.flock_members?.[0]?.count || 0), 0)

  return (
    <ChurchLayout>
      {/* Page header */}
      <div className="pb-8 border-b border-shepherd-linen mb-10 flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
            Shepherd Council
          </h1>
          <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
            {shepherds.length} shepherd{shepherds.length !== 1 ? 's' : ''} · {totalMembers} members in care
          </p>
        </div>
        <ShepherdButton>
          Invite a shepherd
        </ShepherdButton>
      </div>

      {/* AI recommendation card */}
      {shepherds.length > 0 && (
        <div className="mb-8 flex items-start gap-4 rounded-2xl border border-shepherd-gold/25 bg-shepherd-gold-g px-6 py-5">
          <span className="mt-0.5 text-shepherd-gold text-lg">✦</span>
          <div className="flex-1">
            <p className="font-ui text-[13px] font-medium text-shepherd-deep">
              Tanya Richardson may be a natural shepherd.
            </p>
            <p className="mt-0.5 font-body text-[12px] italic text-shepherd-brown">
              She&rsquo;s reached out to 6 members unprompted this month.
            </p>
            <div className="mt-2 flex gap-4">
              <button className="font-ui text-[12px] font-medium text-shepherd-gold-d hover:text-shepherd-gold cursor-pointer">
                See why &rarr;
              </button>
              <button className="font-ui text-[12px] font-light text-shepherd-dust hover:text-shepherd-brown cursor-pointer">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shepherd list */}
      <div className="space-y-3">
        {shepherds.map((shepherd, i) => {
          const memberCount = shepherd.flocks?.[0]?.flock_members?.[0]?.count || 0
          const flockName = shepherd.flocks?.[0]?.name || 'No flock'
          const pasture = shepherd.flocks?.[0]?.pasture_score || 82
          const isExpanded = expanded === shepherd.id

          return (
            <motion.div
              key={shepherd.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : shepherd.id)}
                className={[
                  'w-full rounded-[20px] border bg-shepherd-cream p-6 text-left transition-all duration-200 cursor-pointer',
                  'border-shepherd-linen hover:border-shepherd-gold/30',
                ].join(' ')}
              >
                {/* Top row */}
                <div className="flex items-center gap-4">
                  <ShepherdAvatar name={shepherd.display_name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-ui text-base font-medium text-shepherd-deep">{shepherd.display_name}</p>
                    <p className="font-body text-[13px] italic text-shepherd-brown">
                      {flockName} · {memberCount} member{memberCount !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <ShepherdStatusPill label="Active" color="moss" />
                </div>

                {/* Metrics row */}
                <div className="mt-5 grid grid-cols-4 gap-4 text-center">
                  <div>
                    <p className={['font-display text-[22px] font-medium', scoreColor(pasture)].join(' ')}>{pasture}</p>
                    <p className="font-ui text-[10px] font-light uppercase tracking-wider text-shepherd-dust">Pasture</p>
                  </div>
                  <div>
                    <p className="font-display text-[22px] font-medium text-shepherd-deep">89%</p>
                    <p className="font-ui text-[10px] font-light uppercase tracking-wider text-shepherd-dust">Care spread</p>
                  </div>
                  <div>
                    <p className="font-display text-[22px] font-medium text-shepherd-deep">4h</p>
                    <p className="font-ui text-[10px] font-light uppercase tracking-wider text-shepherd-dust">Response</p>
                  </div>
                  <div>
                    <p className="font-display text-[22px] font-medium text-shepherd-deep">{memberCount}</p>
                    <p className="font-ui text-[10px] font-light uppercase tracking-wider text-shepherd-dust">Flock size</p>
                  </div>
                </div>
              </button>

              {/* Expanded state */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mx-4 rounded-b-[16px] border border-t-0 border-shepherd-linen bg-shepherd-mist px-5 py-4">
                      <p className="font-ui text-[12px] font-medium text-shepherd-dust uppercase tracking-wider mb-3">
                        Quick actions
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <ShepherdButton variant="secondary" size="sm">Message shepherd</ShepherdButton>
                        <ShepherdButton variant="secondary" size="sm">Adjust flock</ShepherdButton>
                        <ShepherdButton variant="ghost" size="sm">View full dashboard</ShepherdButton>
                      </div>

                      {shepherd.covenant_accepted_at && (
                        <p className="mt-3 font-body text-[11px] italic text-shepherd-dust">
                          Covenant accepted {new Date(shepherd.covenant_accepted_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {shepherds.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-shepherd-dust mb-3">
            <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
            <path d="M5 21v-2a7 7 0 0114 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="font-body text-[14px] italic text-shepherd-brown">
            No shepherds yet. Invite someone to begin.
          </p>
        </div>
      )}
    </ChurchLayout>
  )
}
