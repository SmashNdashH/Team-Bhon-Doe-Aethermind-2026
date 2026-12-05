import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  FAMILY_GUARDIAN_STEPS,
  GUARDIAN_SCENARIO_ID,
  SCAM_SCENARIOS,
} from '../data/mockScenarios'
import { toBanglaDigits } from '../lib/bnDigits'

const guardianScenario = SCAM_SCENARIOS.find((s) => s.id === GUARDIAN_SCENARIO_ID)

export default function FamilyGuardianView({ lang }) {
  const [stepIndex, setStepIndex] = useState(1)
  const [speaking, setSpeaking] = useState(false)
  const isBn = lang === 'bn'

  const activeStep = FAMILY_GUARDIAN_STEPS[stepIndex] || FAMILY_GUARDIAN_STEPS[0]

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const handleSpeakGuardian = () => {
    if (speaking) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    const script = guardianScenario.voiceReassuranceBn
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(script)
        u.lang = 'bn-BD'
        u.rate = 0.94
        u.onend = () => setSpeaking(false)
        u.onerror = () => setSpeaking(false)
        window.speechSynthesis.speak(u)
      } catch {
        setTimeout(() => setSpeaking(false), 4500)
      }
    } else {
      setTimeout(() => setSpeaking(false), 4500)
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Banner + Step Controls */}
      <div className="guard-panel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-signal-amber/15 border border-signal-amber/40 px-3 py-1 text-xs font-mono text-amber-200 mb-2">
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            <span>SDG Target 1.4 &amp; 8.10 · ৳49/mo Family Guardian Mode (Up to 5 Relatives)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-white font-bangla">
            {isBn
              ? 'গ্রাম বা শহরের বয়স্ক মা-বাবার ফোনকে দূর থেকেই সুরক্ষিত রাখুন'
              : 'Shield Elderly & Rural Parents Remotely Before Money Leaves Their Wallet'}
          </h2>
          <p className="text-xs text-emerald-100/75 mt-1 font-bangla">
            {isBn
              ? 'মা-বাবার ফোনে উচ্চ-ঝুঁকির প্রতারণা ধরা পড়লেই বাংলায় ভয়েস সতর্কতা বাজবে এবং ঢাকায় থাকা সন্তানের ফোনে তাৎক্ষণিক এলার্ট যাবে।'
              : '132.4M MFS accounts are rural. Click the 4 steps below to simulate how a parent device blocks a scam and alerts their guardian in <= 15 seconds.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
          {FAMILY_GUARDIAN_STEPS.map((st, idx) => {
            const active = idx === stepIndex
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-pressed={active}
                className={`rounded-xl px-3 py-2 text-xs font-semibold border transition cursor-pointer font-bangla ${
                  active
                    ? 'bg-shield-emerald text-obsidian border-shield-emerald font-bold shadow-lg shadow-shield-emerald/20'
                    : 'bg-black/35 border-emerald-500/25 text-emerald-100 hover:border-emerald-400/50'
                }`}
              >
                {isBn ? st.labelBn : st.labelEn}
              </button>
            )
          })}
        </div>
      </div>

      {/* Dual Phone Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
        {/* Left Phone: Parent Device (Cumilla) */}
        <div className="lg:col-span-5 guard-panel rounded-2xl p-4 sm:p-5 border-2 border-mfs-magenta/35">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-mfs-magenta" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-white font-bangla">
                  {isBn ? 'মায়ের ফোন (কুমিল্লা)' : "Parent's Phone (Cumilla Rural)"}
                </p>
                <p className="text-[11px] font-mono text-emerald-200/70">
                  Protected Member · Large Bangla UI
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
              Shield ON
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-xl bg-black/45 border border-white/10 p-3.5 text-sm font-bangla text-emerald-50 leading-relaxed" lang="bn">
              “{guardianScenario.smsText}”
            </div>

            <div
              className={`rounded-xl p-4 border ${
                stepIndex === 3
                  ? 'bg-emerald-500/15 border-shield-emerald'
                  : stepIndex >= 1
                    ? 'bg-red-500/15 border-danger-crimson'
                    : 'bg-black/35 border-emerald-500/25'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {stepIndex === 3 ? (
                  <CheckCircle2 className="w-5 h-5 text-shield-emerald shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-danger-crimson shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <p className="text-xs font-mono font-bold text-white">
                    {isBn ? activeStep.parentStatusBn : activeStep.parentStatusEn}
                  </p>
                  <p className="text-xs text-emerald-100/80 mt-1 font-bangla">
                    {isBn
                      ? `প্রতারক নম্বর: ${guardianScenario.sender} · ঝুঁকি স্কোর: ${toBanglaDigits(guardianScenario.riskScore)}/১০০`
                      : `Flagged Sender: ${guardianScenario.sender} · Risk Score: ${guardianScenario.riskScore}/100`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSpeakGuardian}
                aria-pressed={speaking}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-obsidian px-3 py-2 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer"
              >
                {speaking ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span className="font-bangla">
                  {speaking
                    ? isBn
                      ? 'বাংলা ভয়েস থামান'
                      : 'Stop Bangla Reassurance'
                    : isBn
                      ? 'মা-বাবার জন্য বাংলা ভয়েস শুনুন'
                      : 'Play Parent Bangla Audio Alert'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Escalation Bridge */}
        <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-2 py-2">
          <div className="rounded-xl bg-obsidian-surface border border-signal-amber/45 px-3 py-2 text-center shadow-lg">
            <BellRing className="w-5 h-5 text-signal-amber mx-auto mb-1" aria-hidden="true" />
            <p className="text-[10px] font-mono font-bold text-amber-200 leading-tight">
              {isBn ? activeStep.relayStatusBn : activeStep.relayStatusEn}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-shield-emerald hidden lg:block" aria-hidden="true" />
        </div>

        {/* Right Phone: Guardian Device (Dhaka) */}
        <div className="lg:col-span-5 guard-panel rounded-2xl p-4 sm:p-5 border-2 border-shield-emerald/40">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-shield-emerald" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-white font-bangla">
                  {isBn ? 'সন্তান / গার্ডিয়ানের ফোন (ঢাকা)' : "Guardian's Phone (Dhaka)"}
                </p>
                <p className="text-[11px] font-mono text-emerald-200/70">
                  Family Guardian Plan · ৳49/mo
                </p>
              </div>
            </div>
            <span className="rounded-full bg-mfs-magenta/20 border border-mfs-magenta/40 px-2.5 py-0.5 text-[10px] font-mono text-pink-200">
              Linked (3/5)
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div
              className={`rounded-xl p-4 border ${
                stepIndex >= 2
                  ? 'bg-signal-amber/15 border-signal-amber/50'
                  : 'bg-black/40 border-emerald-500/20'
              }`}
            >
              <p className="text-xs font-mono font-bold text-amber-200">
                {isBn ? 'ফ্যামিলি এলার্ট প্রিভিউ (মক)' : 'GUARDIAN ALERT PREVIEW (MOCK)'}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5 font-bangla">
                {isBn ? activeStep.guardianStatusBn : activeStep.guardianStatusEn}
              </p>
              <p className="text-xs text-emerald-100/75 mt-1 font-bangla">
                {isBn
                  ? `অবস্থান: কুমিল্লা · আক্রান্ত প্রেরক: ${guardianScenario.sender} · অ্যাকশন: পিন ও *২৪৭# ব্লক করা হয়েছে`
                  : 'Device: Mom (Cumilla) · Trigger: Fake Remittance PIN Trap · Action: Blocked & Logged'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStepIndex(3)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-shield-emerald text-obsidian px-3 py-2.5 text-xs font-bold hover:bg-emerald-400 transition cursor-pointer"
              >
                <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-bangla">
                  {isBn ? 'মা-কে নিরাপদ কল দিন' : '1-Tap Call Mom Safely'}
                </span>
              </button>
              <a
                href="tel:16247"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-mfs-magenta/20 border border-mfs-magenta/50 text-pink-100 px-3 py-2.5 text-xs font-bold hover:bg-mfs-magenta/30 transition"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Report to 16247</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
