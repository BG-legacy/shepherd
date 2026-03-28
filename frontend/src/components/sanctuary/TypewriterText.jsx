import { useEffect, useRef, useState, useCallback } from 'react'

export function TypewriterText({
  text,
  onComplete,
  playSound = false,
  instant = false,
}) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  const [cursorVisible, setCursorVisible] = useState(true)
  const indexRef = useRef(0)
  const audioCtxRef = useRef(null)
  const timeoutRef = useRef(null)
  const completedRef = useRef(false)

  const getDelay = useCallback((char, totalLength) => {
    if (totalLength > 300) return 12
    if (totalLength > 150) return 20
    let delay = 28
    if (['.', '!', '?'].includes(char)) delay += 180
    if (char === ',') delay += 60
    return delay
  }, [])

  const playKeyClick = useCallback(() => {
    if (!playSound) return
    if (typeof window === 'undefined') return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 800 + Math.random() * 400
      gain.gain.setValueAtTime(0.03, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.05)
    } catch {
      // Audio context may not be available
    }
  }, [playSound])

  const completeImmediately = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (!completedRef.current && text) {
      setDisplayed(text)
      setDone(true)
      completedRef.current = true
      setTimeout(() => setCursorVisible(false), 2000)
      onComplete?.()
    }
  }, [text, onComplete])

  useEffect(() => {
    if (!text) return

    if (instant) {
      setDisplayed(text)
      setDone(true)
      setCursorVisible(false)
      completedRef.current = true
      onComplete?.()
      return
    }

    indexRef.current = 0
    setDisplayed('')
    setDone(false)
    setCursorVisible(true)
    completedRef.current = false

    const typeNext = () => {
      if (indexRef.current >= text.length) {
        setDone(true)
        completedRef.current = true
        setTimeout(() => setCursorVisible(false), 2000)
        onComplete?.()
        return
      }

      const char = text[indexRef.current]
      indexRef.current++
      setDisplayed(text.slice(0, indexRef.current))
      playKeyClick()

      const delay = getDelay(char, text.length)
      timeoutRef.current = setTimeout(typeNext, delay)
    }

    timeoutRef.current = setTimeout(typeNext, 100)

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [text, instant, getDelay, playKeyClick, onComplete])

  // Expose complete method for parent to call
  useEffect(() => {
    TypewriterText._completeImmediately = completeImmediately
    return () => { TypewriterText._completeImmediately = null }
  }, [completeImmediately])

  return (
    <span className="typewriter-text">
      {displayed}
      {cursorVisible && (
        <span
          className="typewriter-cursor"
          style={{
            display: 'inline-block',
            width: '2px',
            height: '1.1em',
            background: '#D4A853',
            marginLeft: '2px',
            verticalAlign: 'text-bottom',
            animation: done ? 'none' : 'cursorBlink 0.8s ease-in-out infinite',
            opacity: done ? 0 : 1,
            transition: done ? 'opacity 2s ease' : 'none',
          }}
        />
      )}
    </span>
  )
}
