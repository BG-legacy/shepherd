import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'
import { ShepherdButton } from '@/components/ui/Button'
import { StatePulse } from '@/components/ui/StatePulse'
import { useChurchStore } from '@/stores/churchStore'

const FILTER_OPTIONS = [
  { value: 'all', label: 'All states' },
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'new_lamb', label: 'New this week' },
]

function memberContext(member) {
  if (!member.shepherd_name && member.sheep_state !== 'new_lamb') return 'Needs a shepherd'
  if (member.sheep_state === 'new_lamb') return `Joined ${member.days_since_join ?? 3} days ago`
  if (member.sheep_state === 'lost') return `Silent ${member.days_silent ?? 14} days`
  if (member.sheep_state === 'wandering') return `Quieter lately · ${member.days_since_contact ?? 7} days`
  if (member.flock_name) return `${member.flock_name}${member.shepherd_name ? ` · ${member.shepherd_name}` : ''}`
  return ''
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.04, duration: 0.2 },
  }),
}

export default function ChurchMembers() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const fetchMembers = useChurchStore(s => s.fetchMembers)
  const members = useChurchStore(s => s.members)
  const organization = useChurchStore(s => s.organization)
  const isLoading = useChurchStore(s => s.isLoading)

  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedMember, setSelectedMember] = useState(null)
  const [page, setPage] = useState(1)
  const PER_PAGE = 20

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const org = await fetchOrganization(code)
      if (cancelled || !org) return
      await fetchMembers(org.id)
    }
    void load()
    return () => { cancelled = true }
  }, [code, fetchOrganization, fetchMembers])

  const filtered = members.filter(m => {
    if (filter === 'unassigned' && m.shepherd_name) return false
    if (filter === 'new_lamb' && m.sheep_state !== 'new_lamb') return false
    if (search && !m.display_name?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const paged = filtered.slice(0, page * PER_PAGE)
  const hasMore = paged.length < filtered.length

  return (
    <ChurchLayout>
      {/* Page header */}
      <div className="pb-8 border-b border-shepherd-linen mb-10 flex items-end justify-between">
        <div>
          <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
            Members
          </h1>
          <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
            {members.length} people in your community
          </p>
        </div>
        <ShepherdButton variant="secondary" size="sm">
          Invite member
        </ShepherdButton>
      </div>

      <div className="flex gap-6">
        {/* Main column */}
        <div className="flex-1 min-w-0">
          {/* Search + filter bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-shepherd-linen bg-shepherd-mist px-4 py-3.5 mb-6">
            <div className="flex items-center gap-2.5 flex-1">
              <svg viewBox="0 0 18 18" fill="none" className="w-4 h-4 text-shepherd-dust shrink-0">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.25" />
                <path d="M16 16l-3.5-3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name..."
                className="flex-1 bg-transparent font-body text-[14px] italic text-shepherd-deep placeholder:text-shepherd-dust outline-none"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {FILTER_OPTIONS.map(f => (
                <button
                  key={f.value}
                  onClick={() => { setFilter(f.value); setPage(1) }}
                  className={[
                    'shrink-0 rounded-[100px] border px-3.5 py-1.5 font-ui text-[12px] transition-colors cursor-pointer',
                    filter === f.value
                      ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                      : 'border-shepherd-linen text-shepherd-brown',
                  ].join(' ')}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Member list */}
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="breathing h-3 w-3 rounded-full bg-shepherd-gold" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-shepherd-moss mb-3">
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="font-body text-[14px] italic text-shepherd-brown">
                No members match your filters.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {paged.map((member, i) => (
                <motion.button
                  key={member.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  onClick={() => setSelectedMember(member)}
                  className={[
                    'flex w-full items-center gap-4 rounded-2xl border bg-shepherd-cream px-5 py-4 text-left transition-all duration-150 cursor-pointer',
                    selectedMember?.id === member.id
                      ? 'border-shepherd-gold/30 bg-shepherd-mist'
                      : 'border-shepherd-linen hover:border-shepherd-gold/30 hover:bg-shepherd-mist',
                  ].join(' ')}
                >
                  <ShepherdAvatar name={member.display_name} size="md" />

                  <div className="flex-1 min-w-0">
                    <p className="font-ui text-[15px] font-medium text-shepherd-deep truncate">
                      {member.display_name}
                    </p>
                    <p className="font-body text-[12px] italic text-shepherd-brown truncate">
                      {memberContext(member)}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <StatePulse state={member.sheep_state} />
                    <span className={[
                      'font-ui text-[10px] font-light',
                      member.sheep_state === 'thriving' ? 'text-shepherd-moss' :
                      member.sheep_state === 'wandering' ? 'text-shepherd-amber' :
                      member.sheep_state === 'lost' ? 'text-shepherd-ember' :
                      'text-shepherd-sky',
                    ].join(' ')}>
                      {member.sheep_state?.replace('_', ' ')}
                    </span>
                  </div>
                </motion.button>
              ))}

              {hasMore && (
                <button
                  onClick={() => setPage(p => p + 1)}
                  className="w-full py-3 text-center font-body text-[13px] italic text-shepherd-gold-d hover:text-shepherd-gold cursor-pointer"
                >
                  Show more members
                </button>
              )}
            </div>
          )}
        </div>

        {/* Detail panel (desktop) */}
        <AnimatePresence>
          {selectedMember && (
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="hidden lg:block w-[380px] shrink-0 rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-7 self-start sticky top-10"
            >
              {/* Close */}
              <button
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 font-ui text-[16px] text-shepherd-dust hover:text-shepherd-brown cursor-pointer"
              >
                &times;
              </button>

              {/* Top */}
              <div className="flex flex-col items-center text-center">
                <ShepherdAvatar name={selectedMember.display_name} size="lg" />
                <h3 className="mt-3 font-display text-xl font-medium text-shepherd-deep">
                  {selectedMember.display_name}
                </h3>
                <div className="mt-2 flex items-center gap-2">
                  <StatePulse state={selectedMember.sheep_state} />
                  <span className="font-ui text-[12px] text-shepherd-brown capitalize">
                    {selectedMember.sheep_state?.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Care history */}
              <div className="mt-6 rounded-2xl border border-shepherd-linen bg-shepherd-mist p-4">
                <p className="font-ui text-[10px] font-medium uppercase tracking-wider text-shepherd-dust mb-3">
                  CARE HISTORY
                </p>
                <div className="flex justify-center gap-2 mb-3">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-5 w-5 rounded-full bg-shepherd-linen" />
                  ))}
                </div>
                <p className="font-body text-[12px] italic text-shepherd-brown text-center">
                  Last contact: {selectedMember.days_since_contact ?? 3} days ago
                </p>
              </div>

              {/* Info */}
              <div className="mt-4 space-y-3">
                <div className="flex justify-between py-2 border-b border-shepherd-linen">
                  <span className="font-ui text-[13px] text-shepherd-brown">Shepherd</span>
                  <span className="font-ui text-[13px] font-medium text-shepherd-deep">
                    {selectedMember.shepherd_name || 'Unassigned'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-shepherd-linen">
                  <span className="font-ui text-[13px] text-shepherd-brown">Flock</span>
                  <span className="font-ui text-[13px] font-medium text-shepherd-deep">
                    {selectedMember.flock_name || 'None'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-shepherd-linen">
                  <span className="font-ui text-[13px] text-shepherd-brown">Role</span>
                  <span className="font-ui text-[13px] font-medium text-shepherd-deep capitalize">
                    {selectedMember.role?.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 space-y-2">
                <ShepherdButton variant="primary" fullWidth size="sm">
                  {selectedMember.shepherd_name ? 'Reassign shepherd' : 'Assign shepherd'}
                </ShepherdButton>
                <ShepherdButton variant="secondary" fullWidth size="sm">
                  Move to flock
                </ShepherdButton>
                <ShepherdButton variant="ghost" fullWidth size="sm">
                  Flag for pastoral care
                </ShepherdButton>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </ChurchLayout>
  )
}
