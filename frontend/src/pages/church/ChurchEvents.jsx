import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { useChurchStore } from '@/stores/churchStore'
import api from '@/lib/api'

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

const EVENT_TYPES = [
  'Sunday Service', 'Bible Study', 'Prayer Meeting', 'Youth Night',
  'Community Outreach', 'Fellowship Dinner', 'Worship Night', 'Other',
]

function emptyEvent() {
  return {
    title: '',
    event_type: '',
    date: '',
    start_time: '',
    end_time: '',
    location: '',
    is_online: false,
    description: '',
  }
}

export default function ChurchEvents() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const organization = useChurchStore(s => s.organization)

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('upcoming')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(emptyEvent())
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchOrganization(code).then(async org => {
      if (cancelled || !org) { setLoading(false); return }
      const now = new Date().toISOString()
      try {
        const data = await api.get('/api/events')
        if (!cancelled) {
          setEvents(data || [])
          setLoading(false)
        }
      } catch {
        if (!cancelled) setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [code, fetchOrganization, tab])

  const handleCreate = async () => {
    if (!form.title.trim() || !form.date) return
    setCreating(true)
    try {
      const data = await api.post('/api/events', {
        title: form.title.trim(),
        eventType: form.event_type || 'Other',
        startsAt: form.date + (form.start_time ? `T${form.start_time}` : 'T00:00:00'),
        endsAt: form.end_time ? form.date + `T${form.end_time}` : null,
        location: form.is_online ? 'Online' : form.location || null,
        description: form.description || null,
        isOnline: form.is_online || false,
      })
      if (data) {
        setEvents(prev => [data, ...prev])
        setForm(emptyEvent())
        setShowCreate(false)
      }
    } catch { /* retry silently */ }
    setCreating(false)
  }

  return (
    <ChurchLayout>
      <div className="pb-8 border-b border-shepherd-linen mb-10 flex items-end justify-between">
        <div>
          <h1 className="font-display text-[28px] font-medium text-shepherd-deep">Events</h1>
          <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
            Manage your church gatherings.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-[14px] bg-shepherd-gold px-5 py-2.5 font-ui text-[14px] font-medium text-shepherd-deep hover:bg-shepherd-gold-d transition-colors cursor-pointer"
        >
          Create event
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        {['upcoming', 'past'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={[
              'font-ui text-[14px] pb-1 transition-colors cursor-pointer capitalize',
              tab === t ? 'text-shepherd-deep font-medium border-b-2 border-shepherd-gold' : 'text-shepherd-dust',
            ].join(' ')}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="breathing h-3 w-3 rounded-full bg-shepherd-gold" />
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <p className="font-body text-[14px] italic text-shepherd-brown">
            No {tab} events yet.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-3 font-ui text-[13px] text-shepherd-gold-d hover:text-shepherd-gold cursor-pointer"
          >
            Create your first event →
          </button>
        </div>
      ) : (
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-3">
          {events.map(event => (
            <div
              key={event.id}
              className="rounded-[16px] border border-shepherd-linen bg-shepherd-cream px-6 py-4 hover:border-shepherd-gold/30 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-ui text-[15px] font-medium text-shepherd-deep">{event.title}</p>
                  <p className="mt-1 font-body text-[12px] italic text-shepherd-brown">
                    {event.date && new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    {event.start_time && ` · ${event.start_time}`}
                    {event.location && ` · ${event.location}`}
                  </p>
                </div>
                <span className="shrink-0 rounded-[100px] bg-shepherd-gold-g px-2.5 py-1 font-ui text-[10px] text-shepherd-gold-d">
                  {event.event_type || 'Event'}
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Create event bottom sheet */}
      <AnimatePresence>
        {showCreate && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-shepherd-deep/30"
              onClick={() => setShowCreate(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-shepherd-cream border-t border-shepherd-linen p-8 max-h-[85vh] overflow-y-auto shadow-[var(--shadow-deep)]"
            >
              <h3 className="font-display text-xl font-medium text-shepherd-deep mb-6">Create Event</h3>

              <div className="space-y-4 max-w-[520px]">
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Event title"
                  className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-body text-[16px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none focus:border-shepherd-gold/50"
                />

                <div className="flex flex-wrap gap-2">
                  {EVENT_TYPES.map(type => (
                    <button
                      key={type}
                      onClick={() => setForm(f => ({ ...f, event_type: type }))}
                      className={[
                        'rounded-[100px] border px-3 py-1.5 font-ui text-[12px] transition-all cursor-pointer',
                        form.event_type === type
                          ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                          : 'border-shepherd-linen text-shepherd-brown',
                      ].join(' ')}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-ui text-[14px] text-shepherd-deep outline-none focus:border-shepherd-gold/50"
                />

                <div className="flex gap-3">
                  <input
                    type="time"
                    value={form.start_time}
                    onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                    placeholder="Start"
                    className="flex-1 rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-ui text-[14px] text-shepherd-deep outline-none focus:border-shepherd-gold/50"
                  />
                  <input
                    type="time"
                    value={form.end_time}
                    onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                    placeholder="End"
                    className="flex-1 rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-ui text-[14px] text-shepherd-deep outline-none focus:border-shepherd-gold/50"
                  />
                </div>

                <input
                  type="text"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  placeholder="Location"
                  className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-body text-[15px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none focus:border-shepherd-gold/50"
                />

                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Description (optional)"
                  rows={3}
                  className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-body text-[15px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none focus:border-shepherd-gold/50 resize-none"
                />

                <button
                  onClick={handleCreate}
                  disabled={!form.title.trim() || !form.date || creating}
                  className="w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d disabled:opacity-40 cursor-pointer"
                >
                  {creating ? 'Creating…' : 'Create event'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </ChurchLayout>
  )
}
