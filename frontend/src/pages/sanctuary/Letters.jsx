import { useState } from 'react'
import { motion } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'

const SEED_LETTERS = [
  {
    id: 1,
    content:
      "I downloaded this app at 2am when I couldn't sleep and couldn't name what I was looking for. I didn't believe in any of it. I still don't know what I believe. But I talked to someone here who didn't try to fix that. Just sat with me in it. That was enough for now.",
    entryPath: 'exploring',
    timeAgo: '3 weeks ago',
  },
  {
    id: 2,
    content:
      'I asked if God could accept someone like me. I was expecting an answer. I got a question back: what would it mean to you if the answer was yes? I\'m still sitting with that.',
    entryPath: 'questioning',
    timeAgo: '2 weeks ago',
  },
  {
    id: 3,
    content:
      "I was told God couldn't love me because of who I am. I carried that for six years. I came here angry. I'm still figuring things out. But I feel less alone in the figuring.",
    entryPath: 'hurting',
    timeAgo: 'Last month',
  },
  {
    id: 4,
    content:
      "I'm a therapist. I don't believe in easy answers about faith. This didn't give me easy answers. It gave me a real conversation. That surprised me.",
    entryPath: 'exploring',
    timeAgo: '1 month ago',
  },
  {
    id: 5,
    content:
      "My pastor said my depression was a lack of faith. I came here not expecting anything. The AI told me about a man in the Bible who sat under a tree and asked God to let him die. Elijah. I didn't know that was in there. I felt less broken.",
    entryPath: 'hurting',
    timeAgo: '3 weeks ago',
  },
  {
    id: 6,
    content: "I'm still not sure I belong anywhere. But I'm less sure that I don't.",
    entryPath: 'questioning',
    timeAgo: '1 week ago',
  },
]

const PATH_LABELS = {
  exploring: 'From someone exploring',
  hurting: 'From someone who was hurting',
  questioning: 'From someone questioning',
}

export default function Letters() {
  const [myLetter, setMyLetter] = useState('')
  const [myPath, setMyPath] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    if (!myLetter.trim()) return
    setSubmitted(true)
  }

  return (
    <SanctuaryLayout>
      <div className="min-h-screen px-6 py-8">
        {/* Header */}
        <div className="mx-auto text-center" style={{ maxWidth: 400 }}>
          <h1
            className="font-display text-lg italic"
            style={{ color: '#D4A853', fontWeight: 500 }}
          >
            Letters
          </h1>
          <p
            className="mt-2 font-body text-[11px] italic"
            style={{ color: '#A67C68' }}
          >
            Words left by people who came through this door before you.
          </p>
        </div>

        <div className="h-8" />

        {/* Letter cards */}
        <div className="mx-auto flex flex-col gap-5" style={{ maxWidth: 400 }}>
          {SEED_LETTERS.map((letter, i) => (
            <motion.div
              key={letter.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="relative rounded-2xl px-5 py-6"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(212,168,83,0.1)',
              }}
            >
              {/* Opening quote */}
              <span
                className="pointer-events-none absolute font-display text-5xl font-bold"
                style={{
                  color: 'rgba(212,168,83,0.15)',
                  top: -8,
                  left: 12,
                  lineHeight: 1,
                }}
              >
                &ldquo;
              </span>

              <p
                className="relative font-body text-[15px] italic"
                style={{ color: '#C4A090', lineHeight: 1.9 }}
              >
                {letter.content}
              </p>

              {/* Bottom row */}
              <div className="mt-4 flex items-center justify-between">
                <span
                  className="rounded-full px-[10px] py-[3px] font-ui text-[10px] font-light"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(212,168,83,0.08)',
                    color: '#A67C68',
                  }}
                >
                  {PATH_LABELS[letter.entryPath] || letter.entryPath}
                </span>
                <span className="font-ui text-[10px] font-light" style={{ color: '#A67C68' }}>
                  {letter.timeAgo}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="h-10" />

        {/* Write a letter */}
        <div className="mx-auto" style={{ maxWidth: 400 }}>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'rgba(212,168,83,0.1)' }} />
            <span
              className="font-ui text-[11px] font-light tracking-[0.1em] uppercase"
              style={{ color: '#A67C68' }}
            >
              Leave something for someone else
            </span>
            <div className="h-px flex-1" style={{ background: 'rgba(212,168,83,0.1)' }} />
          </div>

          <div className="h-4" />

          {submitted ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center font-body text-sm italic"
              style={{ color: '#D4A853' }}
            >
              Your words will be here for someone who needs them.
            </motion.p>
          ) : (
            <>
              <textarea
                value={myLetter}
                onChange={(e) => setMyLetter(e.target.value)}
                rows={4}
                placeholder="What would you want someone like you to have heard when they first came here?"
                className="w-full resize-none rounded-2xl px-[18px] py-3 font-body text-sm italic outline-none transition-colors duration-200"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(212,168,83,0.15)',
                  color: '#F5E6C0',
                  lineHeight: 1.7,
                }}
                onFocus={(e) => { e.target.style.borderColor = 'rgba(212,168,83,0.3)' }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(212,168,83,0.15)' }}
              />

              {/* Path pills */}
              <div className="mt-3 flex gap-2">
                {['exploring', 'hurting', 'questioning'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setMyPath(p)}
                    className="rounded-full px-3 py-[3px] font-ui text-[10px] font-light capitalize transition-all duration-150"
                    style={{
                      background: myPath === p ? 'rgba(212,168,83,0.12)' : 'transparent',
                      border: `1px solid ${myPath === p ? '#D4A853' : 'rgba(212,168,83,0.15)'}`,
                      color: myPath === p ? '#F5E6C0' : '#A67C68',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!myLetter.trim()}
                  className="w-full rounded-full py-3 font-ui text-sm font-medium transition-all duration-200"
                  style={{
                    background: '#2C1810',
                    border: '1px solid rgba(212,168,83,0.3)',
                    color: '#F5E6C0',
                    opacity: myLetter.trim() ? 1 : 0.4,
                  }}
                >
                  Leave this letter
                </button>
              </div>
            </>
          )}
        </div>

        <div className="h-16" />
      </div>
    </SanctuaryLayout>
  )
}
