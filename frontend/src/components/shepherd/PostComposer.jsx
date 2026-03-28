import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShepherdButton } from '@/components/ui/Button'
import { ShepherdToggle } from '@/components/ui/ShepherdToggle'
import { useFeedStore } from '@/stores/feedStore'
import { sanitizeInput } from '@/utils/moderation'
import { getCrisisResources } from '@/utils/safety'

const TYPES = [
  { value: 'update', label: 'Update' },
  { value: 'prayer', label: 'Prayer request' },
  { value: 'praise', label: 'Praise' },
  { value: 'answered', label: 'Answered prayer' },
]

export function PostComposer({ orgId, onClose }) {
  const createPost = useFeedStore(s => s.createPost)
  const fetchPosts = useFeedStore(s => s.fetchPosts)
  const isPosting = useFeedStore(s => s.isPosting)

  const [content, setContent] = useState('')
  const [postType, setPostType] = useState('update')
  const [anonymous, setAnonymous] = useState(false)
  const [status, setStatus] = useState(null)

  const resources = getCrisisResources()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const clean = sanitizeInput(content)
    if (!clean) return

    try {
      const { post, moderation } = await createPost(clean, postType, anonymous)

      const needsHuman = moderation?.requires_human_review || moderation?.requiresHumanReview
      const crisis = moderation?.crisis_flag || moderation?.crisisFlag || post?.crisis_flag

      if (crisis) { setStatus('crisis'); return }
      if (post?.moderation_status === 'rejected') { setStatus('rejected'); return }
      if (needsHuman || post?.moderation_status === 'human_review') { setStatus('review'); return }
      if (post?.moderation_status === 'approved') {
        setStatus('shared')
        if (orgId) void fetchPosts(orgId)
        return
      }
      setStatus('review')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-shepherd-deep/30"
        onClick={() => onClose?.()}
      />

      {/* Bottom sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-t border-shepherd-linen bg-shepherd-cream px-5 py-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-title"
      >
        {/* Handle */}
        <div className="mx-auto mb-5 h-1 w-8 rounded-full bg-shepherd-linen" />

        {status === 'shared' ? (
          <div className="flex flex-col items-center py-8">
            <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-shepherd-moss mb-4">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                style={{ strokeDasharray: 24, animation: 'drawCheck 400ms ease-in-out forwards' }} />
            </svg>
            <p className="font-display text-lg font-medium text-shepherd-moss">Shared.</p>
            <button onClick={() => onClose?.()} className="mt-4 font-ui text-[13px] text-shepherd-dust cursor-pointer">Close</button>
          </div>
        ) : status === 'review' ? (
          <div className="flex flex-col items-center py-8">
            <p className="font-body text-[14px] italic text-shepherd-brown">Your post is being reviewed.</p>
            <button onClick={() => onClose?.()} className="mt-4 font-ui text-[13px] text-shepherd-dust cursor-pointer">Close</button>
          </div>
        ) : status === 'rejected' ? (
          <div className="flex flex-col items-center py-8">
            <p className="font-body text-[14px] italic text-shepherd-ember">We&apos;re not able to post this right now.</p>
            <button onClick={() => onClose?.()} className="mt-4 font-ui text-[13px] text-shepherd-dust cursor-pointer">Close</button>
          </div>
        ) : status === 'crisis' ? (
          <div className="py-4">
            <div className="rounded-2xl border border-state-lost-border bg-state-lost-bg p-5">
              <p className="font-ui text-[14px] font-medium text-state-lost">Are you doing okay?</p>
              <p className="mt-2 font-body text-[13px] text-shepherd-brown leading-relaxed">
                If you need immediate help, call{' '}
                <a className="font-medium text-shepherd-deep underline" href={`tel:${resources.hotline}`}>{resources.hotline}</a>
                , text HOME to {resources.text}, or visit{' '}
                <a className="font-medium text-shepherd-deep underline" href={resources.chat}>988 Lifeline chat</a>.
              </p>
            </div>
            <button onClick={() => onClose?.()} className="mt-4 font-ui text-[13px] text-shepherd-dust cursor-pointer">Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Type selector */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
              {TYPES.map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setPostType(t.value)}
                  className={[
                    'shrink-0 rounded-[100px] border px-3.5 py-1.5 font-ui text-[12px] font-medium transition-colors cursor-pointer',
                    postType === t.value
                      ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d'
                      : 'border-shepherd-linen bg-transparent text-shepherd-brown',
                  ].join(' ')}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Textarea */}
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="What's on your heart?"
              className="mt-4 w-full resize-none bg-transparent font-body text-[15px] italic text-shepherd-deep placeholder:text-shepherd-tan outline-none leading-relaxed"
              style={{ minHeight: '80px' }}
              autoFocus
            />

            {status === 'error' && (
              <p className="mt-2 font-ui text-[12px] text-shepherd-ember">Something went wrong. Please try again.</p>
            )}

            {/* Bottom row */}
            <div className="mt-4 flex items-center justify-between">
              <ShepherdToggle
                checked={anonymous}
                onChange={setAnonymous}
                label="Post anonymously"
              />

              <ShepherdButton
                type="submit"
                size="md"
                loading={isPosting}
                disabled={!content.trim() || isPosting}
              >
                Post
              </ShepherdButton>
            </div>
          </form>
        )}
      </motion.div>
    </>
  )
}

export default PostComposer
