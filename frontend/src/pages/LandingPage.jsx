import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { ShepherdButton } from '@/components/ui/Button'

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

const PROBLEMS = [
  {
    title: 'People suffer in silence',
    body: 'Someone misses three Sundays. A volunteer stops answering texts. A teen pulls away. By the time anyone notices, the window for a gentle word has closed.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7">
        <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
        <path d="M16 10v6l4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: 'Care doesn\u2019t scale',
    body: 'Pastors carry hundreds of names in their heads. Shepherds burn out guessing who to call. Good intentions fall through the cracks of a spreadsheet.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7">
        <path d="M6 26c0-6 6-10 10-10s10 4 10 10" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
        <circle cx="16" cy="10" r="5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    title: 'The first step is the hardest',
    body: 'Before someone is ready for a phone call, a small group, or a prayer chain\u2014they need a space with no judgment, no signup, and no strings.',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7">
        <rect x="5" y="8" width="22" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
        <path d="M12 18l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
]

const STEPS = [
  {
    number: '01',
    label: 'Sanctuary',
    description: 'Anyone can walk in\u2014no login, no name. Choose what brought you here and enter a private AI listening room.',
  },
  {
    number: '02',
    label: 'Pulse',
    description: 'Members check in weekly with a single tap. How are you really doing? Your shepherd sees. No one else.',
  },
  {
    number: '03',
    label: 'Shepherd',
    description: 'Shepherds see their flock at a glance\u2014who\u2019s thriving, who\u2019s wandering, who may be lost. Gentle alerts surface before crises.',
  },
  {
    number: '04',
    label: 'Council',
    description: 'Leadership gets AI-written health reports, care distribution scores, and tools so no one is ever forgotten.',
  },
]

const CARE_FEATURES = [
  'Weekly Wool Reports summarizing flock health',
  'Crook Alerts when someone may be struggling',
  'Neglect scores so no one is forgotten',
  'Council briefs for leadership clarity',
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: 'var(--color-shepherd-cream)' }}>

      {/* ───── Nav — brown, not white ───── */}
      <nav
        className="sticky top-0 z-50"
        style={{
          background: 'var(--color-shepherd-deep)',
          borderBottom: '1px solid rgba(212,168,83,0.12)',
        }}
      >
        <div
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 24px',
          }}
        >
          <button
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              background: 'none',
              border: 'none',
            }}
          >
            <svg viewBox="0 0 20 20" fill="none" style={{ width: '20px', height: '20px', color: 'var(--color-shepherd-gold)' }}>
              <path d="M10 2C6 2 4 6 4 9c0 2 1 4 3 5.5L10 17l3-2.5C15 13 16 11 16 9c0-3-2-7-6-7z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
            </svg>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 500, color: 'var(--color-shepherd-gold)' }}>
              Shepherd
            </span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => navigate('/sanctuary')}
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '13px',
                color: 'var(--color-shepherd-pale)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Sanctuary
            </button>
            <ShepherdButton size="sm" variant="gold" onClick={() => navigate('/get-started')}>
              Sign in
            </ShepherdButton>
          </div>
        </div>
      </nav>

      {/* ───── Hero ───── */}
      <section
        className="grain-overlay"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--color-shepherd-deep)',
        }}
      >
        {/* Gold glow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse at 50% 40%, rgba(212,168,83,0.07), transparent 70%)',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            maxWidth: '768px',
            margin: '0 auto',
            padding: '80px 24px 96px',
            textAlign: 'center',
          }}
        >
          {/* Candle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            style={{ marginBottom: '40px', display: 'flex', justifyContent: 'center' }}
          >
            <CandleSVG size={48} />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(32px, 6vw, 56px)',
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
              color: 'var(--color-shepherd-gold)',
              margin: 0,
            }}
          >
            No one should walk through the dark alone.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(16px, 2.5vw, 20px)',
              fontStyle: 'italic',
              lineHeight: 1.7,
              color: 'rgba(196,160,144,0.8)',
              maxWidth: '560px',
              margin: '24px auto 0',
            }}
          >
            Shepherd is a care platform for faith communities&mdash;built
            so no one falls through the cracks and every cry is heard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              marginTop: '40px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '16px',
            }}
          >
            <ShepherdButton
              size="lg"
              variant="gold"
              onClick={() => navigate('/sanctuary')}
              className="min-w-[200px]"
            >
              Enter Sanctuary
            </ShepherdButton>
            <ShepherdButton
              variant="secondary"
              size="lg"
              onClick={() => navigate('/get-started')}
              className="min-w-[200px] border-shepherd-pale/20! text-shepherd-pale! hover:bg-shepherd-pale/10!"
            >
              Sign in
            </ShepherdButton>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            style={{
              marginTop: '20px',
              fontFamily: 'var(--font-ui)',
              fontSize: '11px',
              letterSpacing: '0.03em',
              color: 'rgba(196,160,144,0.3)',
            }}
          >
            No account needed for Sanctuary &middot; Completely anonymous
          </motion.p>
        </div>

        {/* Wave divider */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: '60px' }}>
            <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,80 L0,80 Z" fill="var(--color-shepherd-cream)" />
          </svg>
        </div>
      </section>

      {/* ───── The Problem ───── */}
      <section style={{ maxWidth: '960px', margin: '0 auto', padding: '80px 24px' }}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          transition={{ staggerChildren: 0.1 }}
          style={{ textAlign: 'center' }}
        >
          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '10px',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
              color: 'var(--color-shepherd-gold-d)',
            }}
          >
            The problem
          </motion.p>
          <motion.h2
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(24px, 4vw, 36px)',
              fontWeight: 500,
              color: 'var(--color-shepherd-deep)',
              marginTop: '12px',
            }}
          >
            Good hearts, broken systems
          </motion.h2>
          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(15px, 2vw, 18px)',
              fontStyle: 'italic',
              lineHeight: 1.7,
              color: 'var(--color-shepherd-brown)',
              maxWidth: '640px',
              margin: '16px auto 0',
            }}
          >
            Communities are full of people who care deeply&mdash;but without
            the right tools, care becomes guesswork, burnout, and missed moments.
          </motion.p>
        </motion.div>

        <div
          style={{
            marginTop: '56px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '24px',
          }}
        >
          {PROBLEMS.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              style={{
                borderRadius: '20px',
                border: '1px solid var(--color-shepherd-linen)',
                background: 'var(--color-shepherd-cream)',
                padding: '28px',
              }}
            >
              <div style={{ color: 'var(--color-shepherd-gold)', marginBottom: '20px' }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 500, color: 'var(--color-shepherd-deep)' }}>
                {f.title}
              </h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.8, color: 'var(--color-shepherd-brown)', marginTop: '8px' }}>
                {f.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── Sanctuary Mode ───── */}
      <section
        className="grain-overlay"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--color-shepherd-deep)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(circle at 20% 30%, rgba(212,168,83,0.05), transparent 50%), radial-gradient(circle at 80% 70%, rgba(196,154,60,0.04), transparent 50%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '960px', margin: '0 auto', padding: '96px 24px' }}>
          <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}
            >
              <CandleSVG size={36} />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.5 }}
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '10px',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
                color: 'var(--color-shepherd-gold)',
              }}
            >
              Sanctuary Mode
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15, duration: 0.6 }}
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(24px, 4vw, 36px)',
                fontWeight: 500,
                lineHeight: 1.2,
                color: 'var(--color-shepherd-gold-l)',
                marginTop: '16px',
              }}
            >
              A safe space before you&rsquo;re ready for people.
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25, duration: 0.6 }}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(15px, 2vw, 18px)',
                fontStyle: 'italic',
                lineHeight: 1.7,
                color: 'rgba(196,160,144,0.7)',
                maxWidth: '500px',
                margin: '20px auto 0',
              }}
            >
              No login. No name. No data kept. Just a warm, AI-powered
              listening room where you can say what you need to say&mdash;and
              be heard without judgment.
            </motion.p>
          </div>

          {/* Chat preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            style={{ maxWidth: '480px', margin: '56px auto 0' }}
          >
            <div
              style={{
                borderRadius: '24px',
                border: '1px solid rgba(212,168,83,0.1)',
                background: 'rgba(61,35,20,0.4)',
                padding: '24px',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ maxWidth: '80%', borderRadius: '16px 16px 16px 6px', background: 'rgba(196,160,144,0.1)', padding: '12px 16px' }}>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.6, color: 'rgba(196,160,144,0.9)', margin: 0 }}>
                      This is a safe space. You don&rsquo;t have to be anything here.
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ maxWidth: '80%', borderRadius: '16px 16px 6px 16px', background: 'rgba(212,168,83,0.15)', padding: '12px 16px' }}>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.6, color: 'rgba(196,160,144,0.8)', margin: 0 }}>
                      I don&rsquo;t even know where to start&hellip;
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ maxWidth: '80%', borderRadius: '16px 16px 16px 6px', background: 'rgba(196,160,144,0.1)', padding: '12px 16px' }}>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: 1.6, color: 'rgba(196,160,144,0.9)', margin: 0 }}>
                      That&rsquo;s okay. You showed up, and that matters. What&rsquo;s weighing on you?
                    </p>
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  borderRadius: '100px',
                  border: '1px solid rgba(196,160,144,0.1)',
                  background: 'rgba(196,160,144,0.05)',
                  padding: '10px 16px',
                }}
              >
                <div className="breathing" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-shepherd-gold)' }} />
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'rgba(196,160,144,0.3)' }}>Your words stay here&hellip;</span>
              </div>
            </div>
          </motion.div>

          {/* CTA */}
          <div style={{ marginTop: '56px', textAlign: 'center' }}>
            <ShepherdButton
              size="lg"
              variant="gold"
              onClick={() => navigate('/sanctuary')}
              className="min-w-[220px]"
            >
              Enter Sanctuary
            </ShepherdButton>

            <div
              style={{
                marginTop: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '24px',
                fontFamily: 'var(--font-ui)',
                fontSize: '11px',
                color: 'rgba(196,160,144,0.3)',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg viewBox="0 0 16 16" fill="none" style={{ width: '14px', height: '14px' }}>
                  <path d="M8 2L2 6v5c0 3 6 5 6 5s6-2 6-5V6L8 2z" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                Anonymous
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg viewBox="0 0 16 16" fill="none" style={{ width: '14px', height: '14px' }}>
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M8 5v3l2 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                No time limit
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg viewBox="0 0 16 16" fill="none" style={{ width: '14px', height: '14px' }}>
                  <path d="M4 8l3 3 5-5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                Nothing saved
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ───── How It Works ───── */}
      <section style={{ maxWidth: '960px', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-shepherd-gold-d)' }}>
            How it works
          </p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 500, color: 'var(--color-shepherd-deep)', marginTop: '12px' }}>
            From silence to being seen
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: 'clamp(15px, 2vw, 18px)', fontStyle: 'italic', lineHeight: 1.7, color: 'var(--color-shepherd-brown)', maxWidth: '520px', margin: '16px auto 0' }}>
            Four layers of care, each one meeting people where they are.
          </p>
        </div>

        <div style={{ marginTop: '56px', position: 'relative' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {STEPS.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: '64px',
                    height: '64px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '16px',
                    border: '1px solid rgba(212,168,83,0.3)',
                    background: 'var(--color-shepherd-cream)',
                    fontFamily: 'var(--font-display)',
                    fontSize: '20px',
                    fontWeight: 500,
                    color: 'var(--color-shepherd-gold-d)',
                  }}
                >
                  {s.number}
                </div>
                <div style={{ paddingTop: '8px' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 500, color: 'var(--color-shepherd-deep)', margin: 0 }}>
                    {s.label}
                  </h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '15px', lineHeight: 1.8, color: 'var(--color-shepherd-brown)', marginTop: '6px' }}>
                    {s.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── For Shepherds & Leaders ───── */}
      <section style={{ borderTop: '1px solid var(--color-shepherd-linen)', background: 'var(--color-shepherd-mist)' }}>
        <div
          style={{
            maxWidth: '960px',
            margin: '0 auto',
            padding: '80px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '56px',
            alignItems: 'center',
          }}
        >
          <div style={{ flex: '1 1 340px' }}>
            <p style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-shepherd-gold-d)' }}>
              For shepherds &amp; leaders
            </p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 500, color: 'var(--color-shepherd-deep)', marginTop: '12px' }}>
              See your flock clearly
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '16px', fontStyle: 'italic', lineHeight: 1.7, color: 'var(--color-shepherd-brown)', marginTop: '16px' }}>
              Shepherd gives care leaders a living dashboard&mdash;not another
              spreadsheet. AI-generated briefs, emotional health scores, and
              gentle alerts mean you reach out at the right moment, every time.
            </p>
            <ul style={{ marginTop: '28px', listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {CARE_FEATURES.map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontFamily: 'var(--font-ui)', fontSize: '14px', color: 'var(--color-shepherd-deep)' }}>
                  <span style={{ marginTop: '2px', flexShrink: 0, width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'rgba(212,168,83,0.15)' }}>
                    <svg viewBox="0 0 16 16" fill="none" style={{ width: '12px', height: '12px', color: 'var(--color-shepherd-gold-d)' }}>
                      <path d="M4 8l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Dashboard preview */}
          <div style={{ flex: '1 1 340px' }}>
            <div
              style={{
                borderRadius: '20px',
                border: '1px solid var(--color-shepherd-linen)',
                background: 'var(--color-shepherd-cream)',
                padding: '24px',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <p style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-shepherd-dust)' }}>
                Flock Health
              </p>
              <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { label: 'Thriving', pct: 64, color: 'var(--color-shepherd-moss)' },
                  { label: 'Steady', pct: 22, color: 'var(--color-shepherd-gold)' },
                  { label: 'Wandering', pct: 10, color: 'var(--color-shepherd-amber)' },
                  { label: 'Needs care', pct: 4, color: 'var(--color-shepherd-ember)' },
                ].map((bar, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--color-shepherd-brown)' }}>{bar.label}</span>
                      <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', fontWeight: 500, color: 'var(--color-shepherd-deep)' }}>{bar.pct}%</span>
                    </div>
                    <div style={{ height: '6px', width: '100%', borderRadius: '3px', background: 'var(--color-shepherd-linen)', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${bar.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                        style={{ height: '100%', borderRadius: '3px', background: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '10px', borderRadius: '12px', background: 'var(--color-shepherd-gold-g)', padding: '12px 16px' }}>
                <div className="breathing" style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-shepherd-amber)' }} />
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--color-shepherd-brown)' }}>2 crook alerts this week</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───── Final CTA ───── */}
      <section
        className="grain-overlay"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--color-shepherd-deep)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse at 50% 50%, rgba(212,168,83,0.06), transparent 60%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '640px', margin: '0 auto', padding: '96px 24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            <CandleSVG size={32} />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(24px, 4vw, 36px)',
              fontWeight: 500,
              lineHeight: 1.2,
              color: 'var(--color-shepherd-gold-l)',
              margin: 0,
            }}
          >
            Whatever brought you here is enough.
          </h2>

          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(15px, 2vw, 18px)',
              fontStyle: 'italic',
              lineHeight: 1.7,
              color: 'rgba(196,160,144,0.6)',
              maxWidth: '500px',
              margin: '20px auto 0',
            }}
          >
            Whether you need to talk, need to be seen, or need to see
            your people more clearly&mdash;Shepherd meets you where you are.
          </p>

          <div style={{ marginTop: '40px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
            <ShepherdButton
              size="lg"
              variant="gold"
              onClick={() => navigate('/sanctuary')}
              className="min-w-[220px]"
            >
              Enter Sanctuary
            </ShepherdButton>
            <button
              onClick={() => navigate('/get-started')}
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '14px',
                color: 'rgba(196,160,144,0.5)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Sign in to your community &rarr;
            </button>
          </div>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer style={{ borderTop: '1px solid var(--color-shepherd-linen)', background: 'var(--color-shepherd-cream)', padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <svg viewBox="0 0 20 20" fill="none" style={{ width: '16px', height: '16px', color: 'var(--color-shepherd-gold)' }}>
            <path d="M10 2C6 2 4 6 4 9c0 2 1 4 3 5.5L10 17l3-2.5C15 13 16 11 16 9c0-3-2-7-6-7z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
          </svg>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 500, color: 'var(--color-shepherd-deep)' }}>Shepherd</span>
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontStyle: 'italic', color: 'var(--color-shepherd-brown)', marginTop: '8px' }}>
          Care that sees you. Community that holds you.
        </p>
        <p style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--color-shepherd-dust)', marginTop: '16px' }}>
          &copy; {new Date().getFullYear()} Shepherd. Built with love for those who show up.
        </p>
      </footer>
    </div>
  )
}
