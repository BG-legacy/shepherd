import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Layout } from '@/components/ui/Layout'
import { PostComposer } from '@/components/shepherd/PostComposer'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'
import { ShepherdPostBadge } from '@/components/ui/ShepherdBadge'
import { useAuthStore } from '@/stores/authStore'
import { useFeedStore } from '@/stores/feedStore'
import { usePulseStore } from '@/stores/pulseStore'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function getContextLine() {
  const day = new Date().getDay()
  if (day === 1) return 'Your pulse is waiting.'
  if (day === 0) return "Glad you're here."
  if (day >= 2 && day <= 4) return 'Someone in your flock is thinking of you.'
  return 'A quiet moment. How are you doing?'
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  return `${days}d`
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.25, ease: 'easeOut' },
  }),
}

export default function HomeScreen() {
  const navigate = useNavigate()
  const profile = useAuthStore(s => s.profile)
  const user = useAuthStore(s => s.user)

  const posts = useFeedStore(s => s.posts)
  const isLoading = useFeedStore(s => s.isLoading)
  const fetchPosts = useFeedStore(s => s.fetchPosts)
  const reactToPost = useFeedStore(s => s.reactToPost)

  const hasSubmittedThisWeek = usePulseStore(s => s.hasSubmittedThisWeek)
  const checkThisWeek = usePulseStore(s => s.checkThisWeek)

  const [composerOpen, setComposerOpen] = useState(false)
  const [pulseCardDismissed, setPulseCardDismissed] = useState(false)
  const [prayedPosts, setPrayedPosts] = useState(new Set())

  const orgId = profile?.org_id
  const isMonday = new Date().getDay() === 1
  const firstName = profile?.display_name?.split(' ')[0] || 'Friend'

  useEffect(() => {
    if (orgId) void fetchPosts(orgId)
  }, [orgId, fetchPosts])

  useEffect(() => {
    if (user?.id) void checkThisWeek(user.id)
  }, [user?.id, checkThisWeek])

  const handlePray = async (postId) => {
    setPrayedPosts(prev => new Set([...prev, postId]))
    await reactToPost(postId, 'prayer')
  }

  const showPulseCard = isMonday && !hasSubmittedThisWeek && !pulseCardDismissed

  return (
    <Layout userName={firstName}>
      <div className="pb-4">
        {/* Header — warm greeting, not a dashboard */}
        <header className="px-5 pt-6 pb-0">
          <h1 className="font-display text-[22px] font-medium text-shepherd-deep">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
            {getContextLine()}
          </p>
        </header>

        {/* Pulse reminder (Monday only, before submitted) */}
        <AnimatePresence>
          {showPulseCard && (
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0, marginTop: 0, padding: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => navigate('/pulse')}
              className="relative mx-5 mt-4 flex items-center gap-4 rounded-2xl border border-shepherd-gold/25 bg-shepherd-gold-g px-5 py-4 text-left cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px] shrink-0 text-shepherd-gold">
                <path d="M4 12h3l2-7 4 14 2-7h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex-1">
                <p className="font-ui text-[14px] font-medium text-shepherd-deep">
                  How are you showing up today?
                </p>
                <p className="font-body text-[12px] italic text-shepherd-brown">
                  Takes 10 seconds. Your shepherd will know.
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setPulseCardDismissed(true) }}
                className="absolute top-2 right-3 font-ui text-[14px] text-shepherd-dust hover:text-shepherd-brown cursor-pointer"
                aria-label="Dismiss"
              >
                &times;
              </button>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Pulse confirmed line */}
        {isMonday && hasSubmittedThisWeek && (
          <p className="mx-5 mt-4 text-center font-body text-[13px] italic text-shepherd-brown">
            Your shepherd knows. ✓
          </p>
        )}

        {/* Testimony Feed */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="breathing h-3 w-3 rounded-full bg-shepherd-gold" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
            <svg viewBox="0 0 24 32" fill="none" className="w-8 h-8 text-shepherd-dust mb-4">
              <rect x="10" y="14" width="4" height="14" rx="1.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="0.75" />
              <path d="M12 4c-2 3-3 5-3 7s1.5 3 3 3 3-1 3-3-1-4-3-7z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="0.75" />
            </svg>
            <p className="font-body text-[14px] italic text-shepherd-brown">
              The first story is waiting to be told.
            </p>
          </div>
        ) : (
          <ul className="mt-4 flex flex-col gap-4 px-4">
            {posts.map((post, i) => {
              const author = post.profiles
              const showName = post.is_anonymous || author?.is_anonymous
                ? 'Anonymous'
                : author?.display_name || 'Friend'
              const isAnon = showName === 'Anonymous'
              const hasPrayed = prayedPosts.has(post.id)

              return (
                <motion.li
                  key={post.id}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                >
                  <article className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream px-5 py-5 shadow-[var(--shadow-card)]">
                    {/* Top row */}
                    <div className="flex items-center gap-3">
                      <ShepherdAvatar
                        name={showName}
                        anonymous={isAnon}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-ui text-[14px] font-medium text-shepherd-deep truncate">
                            {showName}
                          </span>
                          <ShepherdPostBadge type={post.post_type} />
                        </div>
                      </div>
                      <span className="font-ui text-[11px] font-light text-shepherd-dust">
                        {timeAgo(post.created_at)}
                      </span>
                    </div>

                    {/* Content */}
                    <p className="mt-3 font-body text-[15px] leading-[1.8] text-shepherd-deep whitespace-pre-wrap">
                      {post.content}
                    </p>

                    {/* Reaction row */}
                    <div className="mt-3.5 flex items-center gap-5 border-t border-shepherd-linen pt-3">
                      <button
                        onClick={() => handlePray(post.id)}
                        className="flex items-center gap-1.5 font-ui text-[13px] text-shepherd-brown hover:text-shepherd-gold transition-colors cursor-pointer"
                      >
                        <span className={hasPrayed ? 'scale-110' : ''} style={{ transition: 'transform 200ms' }}>🙏</span>
                        <span className="tabular-nums">{(post.prayer_count ?? 0) + (hasPrayed ? 1 : 0)}</span>
                      </button>

                      <button
                        onClick={() => void reactToPost(post.id, 'heart')}
                        className="flex items-center gap-1.5 font-ui text-[13px] text-shepherd-brown hover:text-shepherd-gold transition-colors cursor-pointer"
                      >
                        <span>♡</span>
                        <span className="tabular-nums">{post.reaction_count ?? 0}</span>
                      </button>

                      <div className="flex-1" />

                      {!hasPrayed ? (
                        <button
                          onClick={() => handlePray(post.id)}
                          className="rounded-[100px] border border-shepherd-linen px-3.5 py-1.5 font-ui text-[12px] font-medium text-shepherd-brown hover:border-shepherd-gold hover:text-shepherd-gold-d transition-colors cursor-pointer"
                        >
                          Pray
                        </button>
                      ) : (
                        <span className="rounded-[100px] bg-shepherd-gold-g px-3.5 py-1.5 font-ui text-[12px] font-medium text-shepherd-gold-d">
                          Praying
                        </span>
                      )}
                    </div>
                  </article>
                </motion.li>
              )
            })}
          </ul>
        )}
      </div>

      {/* New post FAB */}
      <button
        onClick={() => setComposerOpen(true)}
        disabled={!orgId}
        className="fixed bottom-24 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-shepherd-gold text-shepherd-deep shadow-[var(--shadow-float)] btn-press cursor-pointer disabled:opacity-40 sm:right-[calc(50%-215px+20px)]"
        aria-label="New post"
      >
        <span className="font-ui text-2xl font-light">+</span>
      </button>

      {/* Post composer bottom sheet */}
      <AnimatePresence>
        {composerOpen && orgId && (
          <PostComposer orgId={orgId} onClose={() => setComposerOpen(false)} />
        )}
      </AnimatePresence>
    </Layout>
  )
}
