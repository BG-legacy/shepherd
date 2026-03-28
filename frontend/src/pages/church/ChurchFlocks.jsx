import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'
import { useChurchStore } from '@/stores/churchStore'

function HealthBar({ score }) {
  const color = score >= 75 ? 'bg-shepherd-moss' : score >= 50 ? 'bg-shepherd-amber' : 'bg-shepherd-ember'
  return (
    <div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-shepherd-linen">
        <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${score}%` }} />
      </div>
      <p className="mt-1 font-ui text-[11px] font-light text-shepherd-dust">Pasture score: {score}</p>
    </div>
  )
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.3 },
  }),
}

export default function ChurchFlocks() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const fetchFlocks = useChurchStore(s => s.fetchFlocks)
  const flocks = useChurchStore(s => s.flocks)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const org = await fetchOrganization(code)
      if (cancelled || !org) return
      await fetchFlocks(org.id)
    }
    void load()
    return () => { cancelled = true }
  }, [code, fetchOrganization, fetchFlocks])

  return (
    <ChurchLayout>
      {/* Page header */}
      <div className="pb-8 border-b border-shepherd-linen mb-10">
        <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
          Flocks
        </h1>
        <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
          {flocks.length} flock{flocks.length !== 1 ? 's' : ''} in your community
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {flocks.map((flock, i) => {
          const shepherd = flock.profiles
          const memberCount = flock.flock_members?.[0]?.count || 0
          const score = flock.pasture_score || 0

          return (
            <motion.div
              key={flock.id}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-6"
            >
              {/* Flock name + tag */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-shepherd-deep">{flock.name}</h3>
                <span className="shrink-0 rounded-[100px] bg-shepherd-stone px-2.5 py-0.5 font-ui text-[10px] font-light text-shepherd-brown">
                  {flock.focus_area || 'Ministry'}
                </span>
              </div>

              {/* Shepherd row */}
              <div className="mt-3 flex items-center justify-between">
                {shepherd?.display_name ? (
                  <div className="flex items-center gap-2">
                    <ShepherdAvatar name={shepherd.display_name} size="xs" />
                    <span className="font-ui text-[13px] text-shepherd-bark">{shepherd.display_name}</span>
                  </div>
                ) : (
                  <p className="font-body text-[13px] italic text-shepherd-ember">
                    Needs a shepherd assigned
                  </p>
                )}
                <button className="font-ui text-[11px] font-light text-shepherd-dust hover:text-shepherd-brown cursor-pointer">
                  Change
                </button>
              </div>

              {/* Health bar */}
              <div className="mt-4">
                <HealthBar score={score} />
              </div>

              {/* State summary */}
              <div className="mt-3 flex items-center gap-2 font-ui text-[12px]">
                <span className="text-shepherd-moss">🟢 {Math.floor(memberCount * 0.6)}</span>
                <span className="text-shepherd-dust">·</span>
                <span className="text-shepherd-amber">🟡 {Math.floor(memberCount * 0.2)}</span>
                <span className="text-shepherd-dust">·</span>
                <span className="text-shepherd-ember">🔴 {Math.floor(memberCount * 0.1)}</span>
                <span className="text-shepherd-dust">·</span>
                <span className="text-shepherd-sky">⚪ {Math.floor(memberCount * 0.1)}</span>
              </div>

              {/* Bottom links */}
              <div className="mt-4 flex items-center justify-between">
                <button className="font-body text-[13px] italic text-shepherd-gold-d hover:text-shepherd-gold cursor-pointer">
                  View flock
                </button>
                <button className="font-ui text-[12px] font-light text-shepherd-dust hover:text-shepherd-brown cursor-pointer">
                  Edit
                </button>
              </div>
            </motion.div>
          )
        })}

        {/* Create flock card */}
        <motion.button
          custom={flocks.length}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="group flex flex-col items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-shepherd-linen bg-shepherd-mist p-6 transition-colors hover:border-shepherd-gold cursor-pointer min-h-[200px]"
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-shepherd-dust group-hover:text-shepherd-gold transition-colors">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="font-body text-[14px] italic text-shepherd-dust group-hover:text-shepherd-gold transition-colors">
            Create a new flock
          </span>
        </motion.button>
      </div>

      {flocks.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center">
          <p className="font-body text-[14px] italic text-shepherd-brown">
            No flocks yet. Create your first to organize your community.
          </p>
        </div>
      )}
    </ChurchLayout>
  )
}
