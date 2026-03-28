import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'
import { useSanctuaryStore } from '@/stores/sanctuaryStore'

const PRESET_NAMES = [
  'Wanderer',
  'Seeker',
  'Just Looking',
  'Tired Soul',
  'Open Heart',
  'Still Searching',
]

export default function NamePicker() {
  const navigate = useNavigate()
  const setShepherdName = useSanctuaryStore((s) => s.setShepherdName)
  const [selectedPreset, setSelectedPreset] = useState(null)
  const [customName, setCustomName] = useState('')

  const activeName = customName.trim() || selectedPreset
  const displayName = activeName || ''

  const handlePresetClick = (name) => {
    setSelectedPreset(name)
    setCustomName('')
  }

  const handleCustomChange = (e) => {
    const val = e.target.value.slice(0, 24)
    setCustomName(val)
    if (val.trim()) setSelectedPreset(null)
  }

  const handleContinue = () => {
    if (!activeName) return
    setShepherdName(activeName)
    navigate('/sanctuary/welcome')
  }

  return (
    <SanctuaryLayout>
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full"
          style={{ maxWidth: 400 }}
        >
          {/* Headline */}
          <h1
            className="text-center font-display text-2xl"
            style={{ color: '#D4A853', fontWeight: 500 }}
          >
            Choose a name for yourself
          </h1>
          <p
            className="mt-2 text-center font-body text-sm italic"
            style={{ color: '#C4A090' }}
          >
            You'll be known by this — nothing else.
          </p>

          {/* Name pills */}
          <div className="mt-10 flex flex-wrap justify-center gap-[10px]">
            {PRESET_NAMES.map((name) => {
              const isSelected = selectedPreset === name && !customName.trim()
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => handlePresetClick(name)}
                  className="rounded-full px-5 py-[10px] font-ui text-[13px] transition-all duration-[180ms]"
                  style={{
                    background: isSelected
                      ? 'rgba(212,168,83,0.12)'
                      : 'transparent',
                    border: `1.5px solid ${
                      isSelected ? '#D4A853' : 'rgba(212,168,83,0.2)'
                    }`,
                    color: isSelected ? '#F5E6C0' : '#C4A090',
                    transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                  }}
                >
                  {name}
                </button>
              )
            })}
          </div>

          {/* Divider */}
          <div className="mt-6 flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: '#3D2314' }} />
            <span
              className="font-ui text-[11px] font-light tracking-[0.1em] uppercase"
              style={{ color: '#A67C68' }}
            >
              Or write your own
            </span>
            <div className="h-px flex-1" style={{ background: '#3D2314' }} />
          </div>

          {/* Custom input */}
          <div className="mt-4">
            <input
              type="text"
              value={customName}
              onChange={handleCustomChange}
              maxLength={24}
              placeholder="A name that feels right..."
              className="w-full rounded-xl px-[18px] py-[14px] font-body text-[15px] italic outline-none transition-colors duration-200"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(212,168,83,0.15)',
                color: '#F5E6C0',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'rgba(212,168,83,0.4)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(212,168,83,0.15)'
              }}
            />
          </div>

          {/* Continue button */}
          <div className="mt-10">
            <button
              type="button"
              onClick={handleContinue}
              disabled={!activeName}
              className="w-full rounded-full py-[14px] px-7 font-ui text-sm font-medium transition-all duration-200"
              style={{
                background: '#2C1810',
                border: '1px solid rgba(212,168,83,0.3)',
                color: '#F5E6C0',
                opacity: activeName ? 1 : 0.4,
                cursor: activeName ? 'pointer' : 'not-allowed',
              }}
            >
              {activeName ? `I'm ${displayName} →` : 'Choose a name first'}
            </button>
          </div>

          {/* Footer */}
          <p
            className="mt-8 text-center font-body text-[11px] italic"
            style={{ color: '#A67C68' }}
          >
            This name is yours to keep or change anytime.
          </p>
        </motion.div>
      </div>
    </SanctuaryLayout>
  )
}
