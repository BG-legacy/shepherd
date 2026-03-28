import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { useChurchStore } from '@/stores/churchStore'

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

function currentMonthYear() {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

const REPORT_NARRATIVE = `March was a steady month for your community. Your congregation added 31 new members and retained 96.8% of existing members — well below the typical 18% annual loss rate. Fourteen people who had gone silent were reached within the month and are active again. Sister Joy had an exceptional month, personally connecting with every member of her flock at least twice. Three new shepherds completed their covenant this month, expanding your care capacity by 40%.`

const BY_THE_NUMBERS = [
  { label: 'Members total', value: '247' },
  { label: 'Active this month', value: '189' },
  { label: 'New members', value: '31' },
  { label: 'Crook alerts sent', value: '23' },
  { label: 'Alerts responded <48h', value: '19' },
  { label: 'Milestones celebrated', value: '16' },
  { label: 'Testimony posts', value: '44' },
  { label: 'Sanctuary Mode visits', value: '14' },
]

export default function ChurchReports() {
  const { code } = useParams()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)

  useEffect(() => {
    void fetchOrganization(code)
  }, [code, fetchOrganization])

  return (
    <ChurchLayout>
      {/* Page header */}
      <div className="pb-8 border-b border-shepherd-linen mb-10">
        <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
          Church Health
        </h1>
        <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
          {currentMonthYear()} · Generated Monday
        </p>
      </div>

      <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-8">
        {/* Monthly Letter Card */}
        <motion.div
          variants={fadeUp}
          className="grain-overlay relative overflow-hidden rounded-3xl bg-shepherd-deep p-10 lg:p-12"
        >
          {/* Gold glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(212,168,83,0.08), transparent 70%)' }}
          />

          <div className="relative z-10">
            <p className="font-ui text-[10px] font-medium uppercase tracking-[0.12em] text-shepherd-gold/40">
              MONTHLY HEALTH REPORT · {currentMonthYear().toUpperCase()}
            </p>

            <p className="mt-6 font-body text-base leading-[1.9] text-shepherd-pale">
              {REPORT_NARRATIVE}
            </p>

            {/* Divider */}
            <div className="my-8 h-px bg-shepherd-gold/15" />

            {/* Three key metrics */}
            <div className="grid grid-cols-3 gap-6 text-center">
              {[
                { value: '96.8%', label: 'Retention' },
                { value: '61%', label: 'Recovery rate' },
                { value: '83', label: 'Pasture score' },
              ].map(m => (
                <div key={m.label}>
                  <p className="font-display text-[28px] font-semibold text-shepherd-gold">{m.value}</p>
                  <p className="mt-1 font-ui text-[11px] font-light uppercase tracking-wider text-shepherd-pale">{m.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <button className="font-body text-[13px] italic text-shepherd-tan hover:text-shepherd-gold-l transition-colors cursor-pointer">
                Download as PDF
              </button>
            </div>
          </div>
        </motion.div>

        {/* By the Numbers */}
        <motion.div variants={fadeUp}>
          <p className="font-ui text-[12px] font-medium uppercase tracking-[0.12em] text-shepherd-dust mb-4">
            BY THE NUMBERS
          </p>

          <div className="space-y-0">
            {BY_THE_NUMBERS.map(row => (
              <div
                key={row.label}
                className="flex items-center justify-between py-3 border-b border-shepherd-linen"
              >
                <span className="font-body text-[14px] italic text-shepherd-bark">{row.label}</span>
                <span className="font-ui text-[14px] font-medium text-shepherd-deep tabular-nums">
                  {row.value}
                  {row.label === 'Sanctuary Mode visits' && (
                    <span className="ml-1 font-light text-shepherd-dust">(anonymous)</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </ChurchLayout>
  )
}
