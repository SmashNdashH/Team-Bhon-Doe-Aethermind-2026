import { useRef, useState } from 'react'
import {
  Building2,
  Globe,
  HeartHandshake,
  Map as MapIcon,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { ROUND_1_BADGE } from './data/mockScenarios'
import ScamSimulatorView from './components/ScamSimulatorView'
import HotspotMapView from './components/HotspotMapView'
import FamilyGuardianView from './components/FamilyGuardianView'
import B2BConsoleRoadmapView from './components/B2BConsoleRoadmapView'

const NON_AFFILIATION_EN =
  'Illustrative mock data; no affiliation with or endorsement by the named institutions.'
const NON_AFFILIATION_BN =
  'উদাহরণমূলক মক ডেটা; উল্লিখিত প্রতিষ্ঠানগুলোর সাথে কোনো সম্পৃক্ততা বা অনুমোদন নেই।'

const TABS = [
  {
    id: 'simulator',
    labelEn: 'Scam Simulator',
    labelBn: 'স্ক্যাম সিমুলেটর',
    icon: Smartphone,
  },
  {
    id: 'map',
    labelEn: 'District Hotspot Map',
    labelBn: 'জেলা হটস্পট ম্যাপ',
    icon: MapIcon,
  },
  {
    id: 'guardian',
    labelEn: 'Family Guardian',
    labelBn: 'ফ্যামিলি গার্ডিয়ান',
    icon: HeartHandshake,
  },
  {
    id: 'b2b',
    labelEn: 'B2B API & Roadmap',
    labelBn: 'বিটুবি ও রোডম্যাপ',
    icon: Building2,
  },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('simulator')
  const [lang, setLang] = useState('en')
  const tabRefs = useRef([])
  const isBn = lang === 'bn'

  const handleTabKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      const next = (index + 1) % TABS.length
      setActiveTab(TABS[next].id)
      tabRefs.current[next]?.focus()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      const prev = (index - 1 + TABS.length) % TABS.length
      setActiveTab(TABS[prev].id)
      tabRefs.current[prev]?.focus()
    }
  }

  return (
    <div className="min-h-screen bg-obsidian text-emerald-50 dhaka-grid-bg flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Sticky Top Command Header */}
      <header className="sticky top-0 z-40 border-b border-emerald-500/20 bg-obsidian/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col gap-2.5">
          {/* Row 1: Brand + Mandatory Round 1 Badge + EN/BN Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-shield-emerald/25 to-mfs-magenta/30 border border-shield-emerald/50 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-shield-emerald" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-lg tracking-tight text-white">
                    Sabdhan AI
                  </span>
                  <span className="rounded bg-mfs-magenta/20 border border-mfs-magenta/45 px-1.5 py-0.5 text-[10px] font-mono font-bold text-pink-200">
                    Dhaka Guard
                  </span>
                </div>
                <p className="text-[11px] text-emerald-200/75 font-bangla">
                  {isBn
                    ? 'বিকাশ · নগদ · রকেট · উপায় ও ব্যাংকিং সুরক্ষা'
                    : 'Bangla / Banglish MFS Scam Shield · Team Bhon-Doe (NSU)'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
              <div className="inline-flex items-start gap-1.5 rounded-2xl border border-signal-amber/45 bg-signal-amber/10 px-3 py-1 text-[11px] font-mono text-amber-200 max-w-full">
                <ShieldAlert className="w-3.5 h-3.5 text-signal-amber shrink-0 mt-0.5" aria-hidden="true" />
                <span className="whitespace-normal break-words">{ROUND_1_BADGE}</span>
              </div>

              <button
                type="button"
                onClick={() => setLang(isBn ? 'en' : 'bn')}
                aria-pressed={isBn}
                aria-label="Toggle interface language between English and Bangla"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-obsidian-surface px-3 py-1.5 text-xs font-bold text-emerald-100 hover:border-shield-emerald transition cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-shield-emerald" aria-hidden="true" />
                <span>{isBn ? 'EN' : 'বাংলা'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Accessible Primary 4-View Tab Switcher + Verified BB Stats */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <nav aria-label="Primary">
              <div role="tablist" className="flex flex-wrap gap-1.5">
                {TABS.map((tab, idx) => {
                  const Icon = tab.icon
                  const selected = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el
                      }}
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={selected}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                        selected
                          ? 'bg-shield-emerald text-obsidian border-shield-emerald shadow-md shadow-shield-emerald/20'
                          : 'bg-obsidian-surface/80 text-emerald-100/85 border-emerald-500/20 hover:border-emerald-400/45'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="font-bangla">
                        {isBn ? tab.labelBn : tab.labelEn}
                      </span>
                    </button>
                  )
                })}
              </div>
            </nav>

            <div className="hidden xl:flex items-center gap-2 text-[11px] font-mono">
              <span className="rounded-lg bg-obsidian-surface border border-emerald-500/20 px-2.5 py-1 text-emerald-200">
                262.1M MFS Accounts (BB)
              </span>
              <span className="rounded-lg bg-obsidian-surface border border-mfs-magenta/35 px-2.5 py-1 text-pink-200">
                81,423 Fraud Cases
              </span>
              <span className="rounded-lg bg-obsidian-surface border border-red-500/35 px-2.5 py-1 text-red-200">
                8.7% MFS Recovery
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4"
      >
        {/* Compact Hero Context Strip */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-1">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white font-bangla">
              {isBn
                ? 'পিন বা ওটিপি হারানোর আগেই বাংলা ও বাংলিশ প্রতারণা থামান'
                : 'Stop Bangla & Banglish MFS Scams Before the PIN Leaves the Phone'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-3xl font-bangla">
              {isBn
                ? 'বাংলাদেশ ব্যাংকের তথ্যমতে এমএফএস প্রতারণায় মাত্র ৮.৭% টাকা উদ্ধার হয়। সাবধান এআই তাৎক্ষণিক অডিও সতর্কতা ও ফ্যামিলি গার্ডিয়ানের মাধ্যমে প্রতারণা রোধ করার জন্য তৈরি হচ্ছে।'
                : 'When MFS fraud hits, only 8.7% of stolen funds are recovered (Bangladesh Bank). Sabdhan AI is designed to intercept social engineering in real time with Bangla voice alerts and Family Guardian protection.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono shrink-0">
            <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-emerald-300">
              SDG Target 8.10 · 1.4 · 16.4
            </span>
            <span className="rounded-lg bg-mfs-magenta/10 border border-mfs-magenta/35 px-2.5 py-1 text-pink-200">
              AM26-0463 · Aethermind 2026
            </span>
          </div>
        </section>

        {/* Active TabPanel */}
        <section
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'simulator' && (
            <ScamSimulatorView
              lang={lang}
              onJumpToGuardian={() => setActiveTab('guardian')}
            />
          )}
          {activeTab === 'map' && <HotspotMapView lang={lang} />}
          {activeTab === 'guardian' && <FamilyGuardianView lang={lang} />}
          {activeTab === 'b2b' && <B2BConsoleRoadmapView lang={lang} />}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-emerald-500/15 bg-black/40 py-3 px-4 sm:px-6 text-xs text-emerald-100/70">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-mono">
            Sabdhan AI · Team Bhon-Doe (AM26-0463) · North South University · Aethermind 2026 Fintech Track
          </p>
          <p className="font-mono text-emerald-300/80">
            MIT License · Static Round 1 UI Mockup Only (Section 5.3 Compliant)
          </p>
          <p className="font-mono text-emerald-200/70">
            {isBn ? NON_AFFILIATION_BN : NON_AFFILIATION_EN}
          </p>
        </div>
      </footer>
    </div>
  )
}
