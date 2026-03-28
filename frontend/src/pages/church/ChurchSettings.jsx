import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ChurchLayout from '@/components/church/ChurchLayout'
import { ShepherdToggle } from '@/components/ui/ShepherdToggle'
import { ShepherdButton } from '@/components/ui/Button'
import { useChurchStore } from '@/stores/churchStore'

const SETTINGS_SECTIONS = [
  'Church profile',
  'Care settings',
  'Shepherd defaults',
  'Notifications',
  'Sanctuary mode',
  'Team & permissions',
  'Billing',
  'Data & privacy',
]

const DEFAULT_SETTINGS = {
  crook_alert_days: 14,
  new_lamb_welcome_hours: 48,
  distribution_alert_threshold: 50,
  ghost_shepherd_days: 7,
  pulse_day: 'monday',
  pulse_time: '08:00',
  pulse_reminder_time: '06:00',
  wool_report_time: '10:00',
  distribution_calc_time: '12:00',
  max_flock_size: 12,
  auto_assign_new_members: true,
  auto_assign_flock: true,
  sanctuary_enabled: true,
  anonymous_posting: true,
  covenant_required: true,
  escalation_hours: 48,
}

export default function ChurchSettings() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const updateSettings = useChurchStore(s => s.updateSettings)
  const organization = useChurchStore(s => s.organization)

  const [activeSection, setActiveSection] = useState('Care settings')
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const org = await fetchOrganization(code)
      if (cancelled || !org) return
      setSettings({ ...DEFAULT_SETTINGS, ...(org.settings || {}) })
    }
    void load()
    return () => { cancelled = true }
  }, [code, fetchOrganization])

  const handleSave = async () => {
    if (!organization) return
    setSaving(true)
    try {
      await updateSettings(organization.id, settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Save failed:', err)
    }
    setSaving(false)
  }

  const update = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  return (
    <ChurchLayout>
      {/* Page header */}
      <div className="pb-8 border-b border-shepherd-linen mb-10">
        <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
          Settings
        </h1>
        <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
          Configure your community&rsquo;s care system.
        </p>
      </div>

      <div className="flex gap-10">
        {/* Settings nav (desktop) */}
        <nav className="hidden lg:block w-[180px] shrink-0">
          <div className="sticky top-10 space-y-0.5">
            {SETTINGS_SECTIONS.map(section => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={[
                  'block w-full text-left px-2 py-2 rounded-lg font-ui text-[14px] transition-colors cursor-pointer',
                  activeSection === section
                    ? 'text-shepherd-gold-d font-medium'
                    : 'text-shepherd-bark hover:text-shepherd-deep',
                ].join(' ')}
              >
                {section}
              </button>
            ))}
          </div>
        </nav>

        {/* Settings content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Care thresholds */}
          <div>
            <p className="font-ui text-[11px] font-medium uppercase tracking-[0.12em] text-shepherd-dust mb-4">
              Care thresholds
            </p>

            <SettingRow
              label="Crook alert threshold"
              description="Flag a member as lost after this many days of silence"
            >
              <div className="flex gap-2">
                {[7, 10, 14].map(d => (
                  <button
                    key={d}
                    onClick={() => { update('crook_alert_days', d); handleSave() }}
                    className={[
                      'rounded-[100px] border px-3 py-1.5 font-ui text-[12px] cursor-pointer transition-all',
                      settings.crook_alert_days === d
                        ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                        : 'border-shepherd-linen text-shepherd-brown',
                    ].join(' ')}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </SettingRow>

            <SettingRow
              label="New lamb welcome window"
              description="Alert shepherd if new member not welcomed in time"
            >
              <div className="flex gap-2">
                {[24, 48, 72].map(h => (
                  <button
                    key={h}
                    onClick={() => { update('new_lamb_welcome_hours', h); handleSave() }}
                    className={[
                      'rounded-[100px] border px-3 py-1.5 font-ui text-[12px] cursor-pointer transition-all',
                      settings.new_lamb_welcome_hours === h
                        ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                        : 'border-shepherd-linen text-shepherd-brown',
                    ].join(' ')}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </SettingRow>

            <SettingRow
              label="Distribution score alert"
              description="Alert lead shepherd when distribution drops below"
            >
              <div className="flex gap-2">
                {[40, 50, 60].map(n => (
                  <button
                    key={n}
                    onClick={() => { update('distribution_alert_threshold', n); handleSave() }}
                    className={[
                      'rounded-[100px] border px-3 py-1.5 font-ui text-[12px] cursor-pointer transition-all',
                      settings.distribution_alert_threshold === n
                        ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                        : 'border-shepherd-linen text-shepherd-brown',
                    ].join(' ')}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </SettingRow>

            <SettingRow
              label="Ghost shepherd threshold"
              description="Alert lead shepherd when shepherd inactive for"
            >
              <div className="flex gap-2">
                {[5, 7, 10].map(d => (
                  <button
                    key={d}
                    onClick={() => { update('ghost_shepherd_days', d); handleSave() }}
                    className={[
                      'rounded-[100px] border px-3 py-1.5 font-ui text-[12px] cursor-pointer transition-all',
                      settings.ghost_shepherd_days === d
                        ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                        : 'border-shepherd-linen text-shepherd-brown',
                    ].join(' ')}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </SettingRow>
          </div>

          {/* Pulse & scheduling */}
          <div className="pt-4">
            <p className="font-ui text-[11px] font-medium uppercase tracking-[0.12em] text-shepherd-dust mb-4">
              Pulse settings
            </p>

            <SettingRow
              label="Weekly pulse day"
              description="Send pulse reminder on"
            >
              <select
                value={settings.pulse_day}
                onChange={e => update('pulse_day', e.target.value)}
                className="rounded-[10px] border border-shepherd-linen bg-shepherd-mist px-3 py-2 font-ui text-[13px] text-shepherd-bark outline-none cursor-pointer"
              >
                {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(d => (
                  <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
                ))}
              </select>
            </SettingRow>

            <SettingRow
              label="Pulse reminder time"
              description="Time in church timezone"
            >
              <input
                type="time"
                value={settings.pulse_time || '08:00'}
                onChange={e => update('pulse_time', e.target.value)}
                className="rounded-[10px] border border-shepherd-linen bg-shepherd-mist px-3 py-2 font-ui text-[13px] text-shepherd-bark outline-none cursor-pointer"
              />
            </SettingRow>

            <SettingRow
              label="Max flock size"
              description="Maximum number of members per flock"
            >
              <input
                type="number"
                min={3}
                max={30}
                value={settings.max_flock_size}
                onChange={e => update('max_flock_size', parseInt(e.target.value, 10) || 12)}
                className="w-20 rounded-[10px] border border-shepherd-linen bg-shepherd-mist px-3 py-2 font-ui text-[13px] text-shepherd-bark outline-none text-center"
              />
            </SettingRow>
          </div>

          {/* Toggles */}
          <div className="pt-4">
            <p className="font-ui text-[11px] font-medium uppercase tracking-[0.12em] text-shepherd-dust mb-4">
              Features
            </p>

            <SettingRow label="Auto-assign new members" description="Automatically place new members into flocks">
              <ShepherdToggle checked={settings.auto_assign_new_members} onChange={v => update('auto_assign_new_members', v)} />
            </SettingRow>

            <SettingRow label="Enable Sanctuary mode" description="Allow anonymous access without account">
              <ShepherdToggle checked={settings.sanctuary_enabled} onChange={v => update('sanctuary_enabled', v)} />
            </SettingRow>

            <SettingRow label="Anonymous posting" description="Members can post without showing their name">
              <ShepherdToggle checked={settings.anonymous_posting} onChange={v => update('anonymous_posting', v)} />
            </SettingRow>

            <SettingRow label="Require Care Covenant" description="Shepherds must accept covenant before serving">
              <ShepherdToggle checked={settings.covenant_required} onChange={v => update('covenant_required', v)} />
            </SettingRow>
          </div>

          {/* Save button */}
          <div className="flex items-center gap-4 pt-4">
            <ShepherdButton onClick={handleSave} loading={saving}>
              {saved ? 'Saved!' : 'Save settings'}
            </ShepherdButton>
            {saved && (
              <span className="font-body text-[13px] italic text-shepherd-moss">Settings saved.</span>
            )}
          </div>

          {/* Danger zone */}
          <div className="pt-12">
            <p className="font-ui text-[11px] font-medium uppercase tracking-[0.12em] text-shepherd-ember mb-4">
              DANGER ZONE
            </p>

            <SettingRow label="Export all data" description="Download a complete backup of your community data">
              <ShepherdButton variant="danger" size="sm">Export</ShepherdButton>
            </SettingRow>

            <SettingRow label="Delete community" description="Permanently remove all data. This cannot be undone.">
              <ShepherdButton variant="danger" size="sm">Delete</ShepherdButton>
            </SettingRow>
          </div>
        </div>
      </div>
    </ChurchLayout>
  )
}

function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-center justify-between py-5 border-b border-shepherd-linen">
      <div>
        <p className="font-ui text-[14px] font-medium text-shepherd-deep">{label}</p>
        {description && (
          <p className="mt-0.5 font-body text-[12px] italic text-shepherd-brown">{description}</p>
        )}
      </div>
      <div className="shrink-0 ml-4">
        {children}
      </div>
    </div>
  )
}
