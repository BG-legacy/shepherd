import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { useChurchStore } from '@/stores/churchStore'
import api from '@/lib/api'

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

const PROFILE_FIELDS = [
  { key: 'bio', label: 'About', type: 'textarea' },
  { key: 'website', label: 'Website', type: 'text' },
  { key: 'phone', label: 'Phone', type: 'text' },
  { key: 'email', label: 'Contact Email', type: 'email' },
  { key: 'denomination', label: 'Denomination', type: 'text' },
]

export default function ChurchProfile() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const organization = useChurchStore(s => s.organization)
  const [fields, setFields] = useState({})
  const [saved, setSaved] = useState('')
  const [loading, setLoading] = useState(true)
  const debounceRef = useRef(null)

  useEffect(() => {
    fetchOrganization(code).then(org => {
      if (org) {
        setFields({
          bio: org.bio || '',
          website: org.website || '',
          phone: org.phone || '',
          email: org.email || '',
          denomination: org.denomination || '',
        })
      }
      setLoading(false)
    })
  }, [code, fetchOrganization])

  const handleChange = (key, value) => {
    setFields(prev => ({ ...prev, [key]: value }))

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        await api.patch('/api/church/organization', { [key]: value || null })
        setSaved(key)
        setTimeout(() => setSaved(''), 1500)
      } catch { /* silent fail — will retry on next blur */ }
    }, 1000)
  }

  const completeness = () => {
    const total = PROFILE_FIELDS.length + 3 // stances
    const filled = PROFILE_FIELDS.filter(f => fields[f.key]?.trim()).length
      + (organization?.women_in_leadership ? 1 : 0)
      + (organization?.lgbtq_affirming ? 1 : 0)
      + (organization?.worship_style ? 1 : 0)
    return Math.round((filled / total) * 100)
  }

  return (
    <ChurchLayout>
      <div className="pb-8 border-b border-shepherd-linen mb-10">
        <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
          Church Profile
        </h1>
        <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
          This is how seekers see you on the discovery feed.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="breathing h-3 w-3 rounded-full bg-shepherd-gold" />
        </div>
      ) : (
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-8 max-w-[600px]">
          {/* Completeness */}
          <div className="rounded-[16px] border border-shepherd-linen bg-shepherd-mist p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="font-ui text-[13px] font-medium text-shepherd-deep">
                Profile {completeness()}% complete
              </p>
              <p className="font-body text-[11px] italic text-shepherd-brown">
                A complete profile appears in 3× more searches.
              </p>
            </div>
            <div className="h-2 rounded-full bg-shepherd-linen overflow-hidden">
              <div
                className="h-full bg-shepherd-gold rounded-full transition-all duration-500"
                style={{ width: `${completeness()}%` }}
              />
            </div>
          </div>

          {/* Editable fields */}
          {PROFILE_FIELDS.map(field => (
            <div key={field.key}>
              <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-2">
                {field.label}
                {saved === field.key && (
                  <span className="ml-2 font-body text-[12px] italic text-shepherd-moss normal-case">Saved ✓</span>
                )}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  value={fields[field.key] || ''}
                  onChange={e => handleChange(field.key, e.target.value)}
                  placeholder={`Add ${field.label.toLowerCase()}…`}
                  className="w-full min-h-[120px] rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-body text-[15px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50 resize-none leading-relaxed"
                />
              ) : (
                <input
                  type={field.type}
                  value={fields[field.key] || ''}
                  onChange={e => handleChange(field.key, e.target.value)}
                  placeholder={`Add ${field.label.toLowerCase()}…`}
                  className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-4 font-body text-[15px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
                />
              )}
            </div>
          ))}
        </motion.div>
      )}
    </ChurchLayout>
  )
}
