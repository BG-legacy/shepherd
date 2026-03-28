import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { CandleSmallIcon, ArrowUpIcon, LeafIcon } from '@/components/sanctuary/PathIcons'
import { TypewriterText } from '@/components/sanctuary/TypewriterText'
import { useSanctuaryStore } from '@/stores/sanctuaryStore'
import { callClaudeListeningRoom } from '@/lib/claude'
import { containsCrisisLanguage } from '@/utils/moderation'

function TypingIndicator() {
  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-[4px_16px_16px_16px] px-4 py-3"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(212,168,83,0.1)',
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-1.5 w-1.5 rounded-full"
          style={{
            background: '#D4A853',
            opacity: 0.4,
            animation: `dotBob 0.6s ease ${i * 0.15}s infinite`,
          }}
        />
      ))}
    </div>
  )
}

function ScriptureCard({ text, attribution }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.4 }}
      className="mt-2 rounded-[0_12px_12px_0] p-[14px_16px]"
      style={{
        maxWidth: '85%',
        background: 'rgba(212,168,83,0.06)',
        border: '1px solid rgba(212,168,83,0.15)',
        borderLeft: '3px solid #D4A853',
      }}
    >
      <p
        className="font-ui text-[10px] font-light uppercase tracking-wide"
        style={{ color: '#A67C68' }}
      >
        From the tradition
      </p>
      <p className="mt-2 font-body text-sm italic" style={{ color: '#C4A090', lineHeight: 1.8 }}>
        {text}
      </p>
      {attribution && (
        <p className="mt-2 font-ui text-[11px]" style={{ color: '#A67C68' }}>
          {attribution}
        </p>
      )}
    </motion.div>
  )
}

function ShepherdOfferCard({ onAccept, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="my-4 rounded-2xl p-5"
      style={{
        background: 'rgba(74,103,65,0.08)',
        border: '1px solid rgba(74,103,65,0.2)',
      }}
    >
      <div className="mb-3 flex justify-center">
        <LeafIcon size={16} />
      </div>
      <p className="font-body text-sm italic" style={{ color: '#C4A090', lineHeight: 1.7 }}>
        There's something I want to offer you gently. There's a real person here who has walked
        through something similar to what you're describing. They're not here to fix you or convince
        you of anything. Would you like to hear about them?
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onAccept}
          className="rounded-full px-[18px] py-[10px] font-ui text-[13px] font-medium transition-all duration-200"
          style={{
            background: 'rgba(74,103,65,0.15)',
            border: '1px solid rgba(74,103,65,0.3)',
            color: '#6B9462',
          }}
        >
          Yes, tell me about them
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-full px-[18px] py-[10px] font-ui text-[13px] transition-all duration-200"
          style={{
            background: 'transparent',
            border: '1px solid rgba(212,168,83,0.15)',
            color: '#A67C68',
          }}
        >
          Not yet
        </button>
      </div>
    </motion.div>
  )
}

function CrisisCard({ onShepherd, onHotline, onContinue }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl p-[18px]"
      style={{
        background: 'rgba(196,98,45,0.08)',
        border: '1px solid rgba(196,98,45,0.2)',
        animation: 'crisisPulse 3s ease-in-out infinite',
      }}
    >
      <p className="font-body text-sm italic" style={{ color: '#C4A090', lineHeight: 1.7 }}>
        What you're feeling matters deeply. You don't have to carry this alone right now.
      </p>
      <div className="mt-4 space-y-0">
        {[
          {
            emoji: '🕊',
            text: 'Talk to my shepherd — a real person, right now',
            onClick: onShepherd,
            color: '#F5E6C0',
            weight: 500,
          },
          {
            emoji: '📞',
            text: '988 Suicide & Crisis Lifeline',
            onClick: onHotline,
            color: '#C4A090',
            weight: 400,
          },
          {
            emoji: '💬',
            text: 'Keep talking here',
            onClick: onContinue,
            color: '#A67C68',
            weight: 400,
          },
        ].map((item) => (
          <button
            key={item.text}
            type="button"
            onClick={item.onClick}
            className="flex w-full items-center gap-3 py-[10px] text-left font-ui text-[13px] transition-opacity duration-200 hover:opacity-80"
            style={{
              color: item.color,
              fontWeight: item.weight,
              borderBottom: '1px solid rgba(255,255,255,0.05)',
            }}
          >
            <span>{item.emoji}</span>
            <span>{item.text}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 font-ui text-[10px] font-light" style={{ color: '#A67C68' }}>
        The conversation continues either way.
      </p>
    </motion.div>
  )
}

function MessageBubble({ message, isLatestAI }) {
  const isUser = message.role === 'user'
  const [typewriteDone, setTypewriteDone] = useState(message._typewriteDone || false)

  const formatTime = () => {
    if (!message.timestamp) return null
    const d = new Date(message.timestamp)
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex justify-end"
      >
        <div
          className="rounded-[16px_4px_16px_16px] px-4 py-3"
          style={{
            maxWidth: '80%',
            background: 'rgba(212,168,83,0.1)',
            border: '1px solid rgba(212,168,83,0.2)',
          }}
        >
          <p className="font-ui text-sm" style={{ color: '#F5E6C0', lineHeight: 1.6 }}>
            {message.content}
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col"
    >
      <div
        className="rounded-[4px_16px_16px_16px] px-4 py-[14px]"
        style={{
          maxWidth: '88%',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(212,168,83,0.1)',
        }}
      >
        <div className="font-body text-[15px]" style={{ color: '#C4A090', lineHeight: 1.8 }}>
          {isLatestAI && !typewriteDone ? (
            <TypewriterText
              text={message.content}
              onComplete={() => setTypewriteDone(true)}
            />
          ) : (
            message.content
          )}
        </div>
      </div>
      <AnimatePresence>
        {typewriteDone && message.timestamp && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="mt-1 font-ui text-[10px]"
            style={{ color: '#A67C68' }}
          >
            {formatTime()}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function ListeningRoom() {
  const navigate = useNavigate()
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  const messages = useSanctuaryStore((s) => s.messages)
  const isGenerating = useSanctuaryStore((s) => s.isGenerating)
  const entryPath = useSanctuaryStore((s) => s.entryPath)
  const sessionToken = useSanctuaryStore((s) => s.sessionToken)
  const exchangeCount = useSanctuaryStore((s) => s.exchangeCount)
  const crisisDetected = useSanctuaryStore((s) => s.crisisDetected)
  const addMessage = useSanctuaryStore((s) => s.addMessage)
  const updateMessage = useSanctuaryStore((s) => s.updateMessage)
  const setIsGenerating = useSanctuaryStore((s) => s.setIsGenerating)
  const setCrisisDetected = useSanctuaryStore((s) => s.setCrisisDetected)
  const incrementExchangeCount = useSanctuaryStore((s) => s.incrementExchangeCount)
  const shouldShowShepherdOffer = useSanctuaryStore((s) => s.shouldShowShepherdOffer)
  const setOfferedShepherd = useSanctuaryStore((s) => s.setOfferedShepherd)
  const dismissShepherdOffer = useSanctuaryStore((s) => s.dismissShepherdOffer)

  const [draft, setDraft] = useState('')
  const [showShepherdOffer, setShowShepherdOffer] = useState(false)

  // Auto-scroll
  useEffect(() => {
    if (typeof messagesEndRef.current?.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isGenerating])

  // Check shepherd offer timing
  useEffect(() => {
    if (shouldShowShepherdOffer()) {
      setShowShepherdOffer(true)
    }
  }, [exchangeCount, shouldShowShepherdOffer])

  // Auto-expand textarea
  const handleTextareaChange = useCallback((e) => {
    setDraft(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }, [])

  const handleSend = useCallback(async () => {
    const text = draft.trim()
    if (!text || isGenerating) return

    setDraft('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    const userMessage = { role: 'user', content: text, timestamp: Date.now() }
    addMessage(userMessage)
    incrementExchangeCount()

    if (containsCrisisLanguage(text)) {
      setCrisisDetected(true)
    }

    setIsGenerating(true)

    try {
      const allMessages = [...useSanctuaryStore.getState().messages]
      const response = await callClaudeListeningRoom(
        allMessages.map((m) => ({ role: m.role, content: m.content })),
        entryPath,
        sessionToken
      )
      const aiText = response.content?.[0]?.text || "I'm here with you."

      addMessage({
        role: 'assistant',
        content: aiText,
        timestamp: Date.now(),
      })

      if (aiText.includes("What you're feeling matters deeply")) {
        setCrisisDetected(true)
      }
    } catch (err) {
      const fallbacks = [
        "I'm here. Take your time.",
        "Something in me wanted to pause on that. Say more when you're ready.",
        "I hear you. And I'm not going anywhere.",
      ]
      addMessage({
        role: 'assistant',
        content: fallbacks[Math.floor(Math.random() * fallbacks.length)],
        timestamp: Date.now(),
      })
    } finally {
      setIsGenerating(false)
    }
  }, [draft, isGenerating, entryPath, sessionToken, addMessage, incrementExchangeCount, setCrisisDetected, setIsGenerating])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
      if (e.key === 'Escape') {
        setDraft('')
        if (textareaRef.current) textareaRef.current.style.height = 'auto'
      }
    },
    [handleSend]
  )

  const latestAIIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i]?.role === 'assistant') return i
    }
    return -1
  })()

  const hasDraft = draft.trim().length > 0

  return (
    <div className="sanctuary-grain relative flex h-screen flex-col overflow-hidden" style={{ background: '#0D0906' }}>
      {/* Ambient glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(212,168,83,0.06) 0%, transparent 70%)',
          animation: 'candleGlow 4s ease-in-out infinite',
        }}
      />

      {/* Header */}
      <header
        className="relative z-20 flex h-[60px] shrink-0 items-center justify-between px-5"
        style={{
          background: 'rgba(26,15,8,0.92)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(212,168,83,0.08)',
        }}
      >
        <div className="flex items-center gap-[10px]">
          <CandleSmallIcon size={18} />
          <div>
            <p className="font-ui text-[13px] font-medium" style={{ color: '#8B6420' }}>
              The Listening Room
            </p>
            <p className="font-ui text-[10px] font-light" style={{ color: '#A67C68' }}>
              Private · Anonymous
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/sanctuary/letters')}
            className="font-body text-[11px] italic transition-opacity duration-200 hover:opacity-70"
            style={{ color: '#A67C68' }}
          >
            Letters from others →
          </button>
          <button
            type="button"
            onClick={() => navigate('/sanctuary/exit')}
            className="font-ui text-lg font-light transition-opacity duration-200 hover:opacity-70"
            style={{ color: '#A67C68' }}
            aria-label="Exit"
          >
            ×
          </button>
        </div>
      </header>

      {/* Messages area */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-6" style={{ scrollBehavior: 'smooth' }}>
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <CandleSVG size={40} slow />
            <p className="mt-4 font-body text-sm italic" style={{ color: '#C4A090' }}>
              This space is yours.
            </p>
            <p className="font-body text-sm italic" style={{ color: '#C4A090' }}>
              Take as much time as you need.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((msg, i) => (
              <MessageBubble
                key={msg.id || i}
                message={msg}
                isLatestAI={msg.role === 'assistant' && i === latestAIIndex}
              />
            ))}

            {isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <TypingIndicator />
              </motion.div>
            )}

            {/* Shepherd offer */}
            <AnimatePresence>
              {showShepherdOffer && (
                <ShepherdOfferCard
                  onAccept={() => {
                    setOfferedShepherd()
                    navigate('/sanctuary/shepherd')
                  }}
                  onDismiss={() => {
                    dismissShepherdOffer()
                    setShowShepherdOffer(false)
                  }}
                />
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Crisis card (above input) */}
      <AnimatePresence>
        {crisisDetected && (
          <div className="relative z-20 px-5 pb-2">
            <CrisisCard
              onShepherd={() => navigate('/sanctuary/shepherd?crisis=true')}
              onHotline={() => { window.location.href = 'tel:988' }}
              onContinue={() => setCrisisDetected(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Input area */}
      <div
        className="relative z-20 shrink-0 px-5 py-4"
        style={{
          background: 'rgba(13,9,6,0.95)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(212,168,83,0.08)',
          paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
        }}
      >
        <div className="flex items-end gap-3">
          <label className="sr-only" htmlFor="sanctuary-input">
            Message
          </label>
          <textarea
            ref={textareaRef}
            id="sanctuary-input"
            rows={1}
            value={draft}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Say anything..."
            className="flex-1 resize-none rounded-[20px] px-[18px] py-3 font-body text-[15px] outline-none transition-colors duration-200"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(212,168,83,0.15)',
              color: '#F5E6C0',
              minHeight: 48,
              maxHeight: 160,
              lineHeight: 1.5,
            }}
            onFocus={(e) => { e.target.style.borderColor = 'rgba(212,168,83,0.3)' }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(212,168,83,0.15)' }}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!hasDraft || isGenerating}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-200"
            style={{
              background: hasDraft ? '#D4A853' : 'rgba(212,168,83,0.15)',
              cursor: hasDraft && !isGenerating ? 'pointer' : 'default',
              opacity: isGenerating ? 0.5 : 1,
            }}
            aria-label="Send message"
          >
            <ArrowUpIcon
              size={18}
              color={hasDraft ? '#1A0F08' : '#A67C68'}
            />
          </button>
        </div>
      </div>
    </div>
  )
}
