import { useState } from 'react'
import {
  Activity,
  Building2,
  CalendarClock,
  CheckCircle2,
  Code2,
  Cpu,
  Lock,
  TrendingUp,
} from 'lucide-react'
import { B2B_TRANSACTIONS, ROUND3_SPRINT_DAYS } from '../data/mockScenarios'

export default function B2BConsoleRoadmapView({ lang }) {
  const [selectedTxnId, setSelectedTxnId] = useState(B2B_TRANSACTIONS[0].id)
  const [phaseFilter, setPhaseFilter] = useState('all')
  const isBn = lang === 'bn'

  const activeTxn =
    B2B_TRANSACTIONS.find((t) => t.id === selectedTxnId) || B2B_TRANSACTIONS[0]

  const filteredSprint =
    phaseFilter === 'all'
      ? ROUND3_SPRINT_DAYS
      : ROUND3_SPRINT_DAYS.filter((d) => d.phase === phaseFilter)

  const simulatedResponse = {
    request_id: activeTxn.id,
    rail: activeTxn.rail,
    hashed_recipient: activeTxn.hashedWallet,
    amount_bdt: activeTxn.amountBdt,
    risk_score: activeTxn.riskScore,
    recommended_action: activeTxn.action,
    inference_latency_ms: activeTxn.latencyMs,
    reason_codes: activeTxn.reasonCodes,
    mode: 'ROUND_1_STATIC_MOCK_PREVIEW',
  }

  return (
    <div className="space-y-6">
      {/* Top Section: B2B MFS & Commercial Bank Pre-Transaction Risk Console */}
      <div className="guard-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-emerald-500/15">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-mfs-magenta/15 border border-mfs-magenta/40 px-3 py-1 text-xs font-mono text-pink-200 mb-1.5">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>B2B Pre-Transaction Risk API · Pubali Bank PI / bKash / Nagad Rail Context</span>
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-white font-bangla">
              {isBn
                ? 'ব্যাংক ও এমএফএস লেনদেন সম্পন্ন হওয়ার আগেই মিউল ও প্রতারণা স্কোরিং'
                : 'Pre-Transaction Fraud Risk Console (<50ms p95 Target)'}
            </h2>
          </div>

          {/* BDT Business & Unit Economics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center shrink-0">
            <div className="rounded-xl bg-black/40 border border-emerald-500/20 px-3 py-2">
              <p className="text-[10px] font-mono text-emerald-200/70">Family Tier</p>
              <p className="text-sm font-mono font-bold text-shield-emerald">৳49 / mo</p>
            </div>
            <div className="rounded-xl bg-black/40 border border-emerald-500/20 px-3 py-2">
              <p className="text-[10px] font-mono text-emerald-200/70">B2C Gross Margin</p>
              <p className="text-sm font-mono font-bold text-white">86.7%</p>
            </div>
            <div className="rounded-xl bg-black/40 border border-emerald-500/20 px-3 py-2">
              <p className="text-[10px] font-mono text-emerald-200/70">B2B Steady-State ACV</p>
              <p className="text-sm font-mono font-bold text-signal-amber">৳42L / yr</p>
            </div>
            <div className="rounded-xl bg-black/40 border border-emerald-500/20 px-3 py-2">
              <p className="text-[10px] font-mono text-emerald-200/70">API Call Pricing</p>
              <p className="text-sm font-mono font-bold text-pink-300">৳0.05-0.15</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Mock Transaction Queue */}
          <div className="lg:col-span-7 space-y-2 min-w-0">
            <p className="text-xs font-mono text-emerald-300 flex items-center gap-1.5 mb-2">
              <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isBn
                  ? 'যেকোনো লেনদেনে ক্লিক করে মকড API রেসপন্স দেখুন:'
                  : 'Click a Pre-Transaction Event to Inspect Risk Payload:'}
              </span>
            </p>
            {B2B_TRANSACTIONS.map((txn) => {
              const active = txn.id === activeTxn.id
              const isAllow = txn.action === 'ALLOW'
              const isHold = txn.action === 'HOLD_REVIEW'
              return (
                <button
                  key={txn.id}
                  type="button"
                  onClick={() => setSelectedTxnId(txn.id)}
                  aria-pressed={active}
                  className={`w-full text-left rounded-xl p-3 border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    active
                      ? 'bg-emerald-500/15 border-shield-emerald'
                      : 'bg-black/35 border-emerald-500/15 hover:border-emerald-400/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">
                        {txn.id}
                      </span>
                      <span className="text-xs font-semibold text-emerald-200">
                        {txn.rail}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-200/65">
                        · {txn.district}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-100/75 mt-0.5 truncate">
                      {txn.velocityFlag}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs font-bold text-white">
                      ৳{txn.amountBdt.toLocaleString()}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-bold border ${
                        isAllow
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : isHold
                            ? 'bg-red-500/15 border-red-500/40 text-red-200'
                            : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                      }`}
                    >
                      {txn.action} ({txn.riskScore})
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* JSON Payload & Privacy Notice */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-black/50 border border-emerald-500/25 p-4 min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-300">
                  <Code2 className="w-4 h-4" aria-hidden="true" />
                  <span>POST /v1/risk/pre-transaction (Static Mock)</span>
                </span>
                <span className="text-[11px] font-mono text-signal-amber">
                  {activeTxn.latencyMs} ms
                </span>
              </div>
              <pre className="rounded-xl bg-[#050C0A] border border-white/10 p-3 text-[11px] font-mono text-emerald-200 overflow-x-auto leading-relaxed">
                {JSON.stringify(simulatedResponse, null, 2)}
              </pre>
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 flex items-start gap-2 text-xs text-emerald-100/80">
              <Lock className="w-4 h-4 text-shield-emerald shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-bangla">
                {isBn
                  ? 'গোপনীয়তা সুরক্ষা (পরিকল্পিত): কোনো কন্টাক্ট বুক আপলোড নয়; ফোন নম্বর ও ওয়ালেট আইডি সার্ভারে রাখা গোপন কী দিয়ে HMAC-SHA-256 হ্যাশ করা হবে, সাথে পিন-মুক্ত টেলিমেট্রি।'
                  : 'Privacy by design (planned): keyed HMAC-SHA-256 wallet IDs, automatic PIN/OTP redaction and zero phonebook harvesting, designed for BFIU reporting workflows.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: 10-Day Round 3 Sprint Roadmap (Dec 11 - 20) */}
      <div className="guard-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-shield-emerald shrink-0" aria-hidden="true" />
              <span className="font-bangla">
                {isBn
                  ? 'রাউন্ড ৩: ১০-দিনের ইঞ্জিনিয়ারিং রোডম্যাপ (ডিসেম্বর ১১ - ২০)'
                  : '10-Day Round 3 Sprint Blueprint (Dec 11 12:00 PM - Dec 20 11:59 PM)'}
              </span>
            </h2>
            <p className="text-xs text-emerald-100/75 mt-0.5">
              Section 5.2 &amp; 5.3 Compliant: All backend, PostgreSQL/Redis, and custom BanglaBERT ONNX code begins Dec 11 at 12:00 PM across all 3 NSU team GitHub accounts (&gt;= 8/10 commit days).
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 xl:shrink-0">
            {[
              { id: 'all', label: `All (${ROUND3_SPRINT_DAYS.length})` },
              { id: 'ai', label: 'Days 1-4: AI & Rules' },
              { id: 'api', label: 'Days 5-7: API & UI' },
              { id: 'polish', label: 'Days 8-10 & Demo Day' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPhaseFilter(tab.id)}
                aria-pressed={phaseFilter === tab.id}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold border transition cursor-pointer ${
                  phaseFilter === tab.id
                    ? 'bg-mfs-magenta text-white border-mfs-magenta'
                    : 'bg-black/35 border-emerald-500/20 text-emerald-100/80 hover:border-emerald-400/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredSprint.map((item) => (
            <div
              key={item.day}
              className="rounded-xl border border-emerald-500/20 bg-black/35 p-3.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="rounded-md bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[11px] font-mono font-bold text-emerald-300">
                    {item.day} · {item.date}
                  </span>
                  <Cpu className="w-3.5 h-3.5 text-mfs-magenta shrink-0" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-emerald-100/75 mt-1 leading-relaxed">
                  {item.detail}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/10 text-[11px] font-mono text-emerald-200/80">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-shield-emerald" aria-hidden="true" />
                    Lead: {item.lead}
                  </span>
                  <TrendingUp className="w-3 h-3 text-signal-amber" aria-hidden="true" />
                </div>
                {Object.keys(item.commits).length > 0 && (
                  <ul className="mt-1 space-y-0.5">
                    {Object.entries(item.commits).map(([name, task]) => (
                      <li key={name}>{`${name}: ${task}`}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
