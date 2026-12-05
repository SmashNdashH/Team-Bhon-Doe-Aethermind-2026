import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Sparkles,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react'
import { SCAM_SCENARIOS, VERIFIED_HELPLINES } from '../data/mockScenarios'

function renderHighlightedSms(text, highlights) {
  if (!highlights || highlights.length === 0) return text

  const matches = []
  highlights.forEach((h) => {
    const idx = text.indexOf(h.phrase)
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + h.phrase.length, ...h })
    }
  })
  matches.sort((a, b) => a.start - b.start)

  const segments = []
  let cursor = 0
  matches.forEach((m, i) => {
    if (m.start > cursor) {
      segments.push(
        <span key={`plain-${i}`}>{text.slice(cursor, m.start)}</span>
      )
    }
    const isSafe = m.type === 'safe'
    segments.push(
      <mark
        key={`hl-${i}`}
        className={`rounded px-1 py-0.5 font-semibold underline decoration-2 underline-offset-2 ${
          isSafe
            ? 'bg-emerald-500/20 text-emerald-200 decoration-emerald-400'
            : 'bg-red-500/25 text-red-100 decoration-mfs-magenta'
        }`}
      >
        {text.slice(m.start, m.end)}
      </mark>
    )
    cursor = m.end
  })
  if (cursor < text.length) {
    segments.push(<span key="tail">{text.slice(cursor)}</span>)
  }
  return segments
}

function RiskGauge({ score, level }) {
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, score))
  const offset = circumference - (clamped / 100) * circumference

  const strokeColor =
    level === 'SAFE'
      ? '#10B981'
      : level === 'HIGH'
        ? '#F59E0B'
        : '#EF4444'

  return (
    <div className="relative flex items-center justify-center w-28 h-28 shrink-0">
      <svg
        role="img"
        aria-label={`Risk score ${score} out of 100 (${level})`}
        viewBox="0 0 108 108"
        className="w-28 h-28 -rotate-90"
      >
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
        />
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms ease, stroke 300ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-2xl font-bold text-white leading-none">
          {score}
        </span>
        <span className="font-mono text-[10px] tracking-wider text-emerald-200/70 mt-1">
          / 100
        </span>
      </div>
    </div>
  )
}

export default function ScamSimulatorView({ lang, onJumpToGuardian }) {
  const [selectedId, setSelectedId] = useState(SCAM_SCENARIOS[0].id)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const fallbackTimerRef = useRef(null)

  const scenario =
    SCAM_SCENARIOS.find((item) => item.id === selectedId) || SCAM_SCENARIOS[0]
  const isBn = lang === 'bn'
  const isSafe = scenario.riskLevel === 'SAFE'

  const stopSpeech = () => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current)
      fallbackTimerRef.current = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
  }

  useEffect(() => {
    stopSpeech()
    return () => stopSpeech()
  }, [selectedId])

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech()
      return
    }

    setIsSpeaking(true)
    let usedNativeSpeech = false

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(scenario.voiceScriptBn)
        const voices = window.speechSynthesis.getVoices() || []
        const banglaVoice = voices.find(
          (v) =>
            v.lang?.toLowerCase().startsWith('bn') ||
            v.name?.toLowerCase().includes('bangla') ||
            v.name?.toLowerCase().includes('bengali')
        )
        if (banglaVoice) {
          utterance.voice = banglaVoice
          utterance.lang = banglaVoice.lang
        } else {
          utterance.lang = 'bn-BD'
        }
        utterance.rate = 0.95
        utterance.onend = () => {
          if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current)
          setIsSpeaking(false)
        }
        utterance.onerror = () => {
          setIsSpeaking(false)
        }
        window.speechSynthesis.speak(utterance)
        usedNativeSpeech = true
      } catch {
        usedNativeSpeech = false
      }
    }

    // Safety timer so waveform always resolves cleanly even if OS lacks bn-BD TTS voices
    fallbackTimerRef.current = setTimeout(
      () => {
        setIsSpeaking(false)
      },
      usedNativeSpeech ? 9500 : 5200
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Tactile Bangladeshi Android Phone Mockup */}
      <div className="lg:col-span-5 flex flex-col items-center min-w-0">
        <div className="w-full max-w-[390px] rounded-[2.2rem] border-2 border-emerald-400/35 bg-[#050C0A] p-3 guard-bevel relative overflow-hidden">
          {/* Phone speaker notch + sensor */}
          <div className="mx-auto mb-2.5 flex items-center justify-center gap-2">
            <span className="h-1.5 w-14 rounded-full bg-emerald-950 border border-emerald-500/20" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/40" />
          </div>

          {/* Inner Screen */}
          <div className="rounded-[1.6rem] border border-emerald-500/20 bg-gradient-to-b from-[#0C1915] to-[#060E0C] overflow-hidden relative">
            {/* Status Bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-black/40 border-b border-white/5 text-[11px] font-mono text-emerald-100/80">
              <span>{scenario.timestamp}</span>
              <span className="text-emerald-300 font-semibold">GP 4G · Dhaka</span>
              <div className="flex items-center gap-1.5">
                <Signal className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <Wifi className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              </div>
            </div>

            {/* Sender Banner */}
            <div className="px-4 py-3 border-b border-white/10 bg-[#0F211B]/90 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-emerald-200/70">
                  {scenario.provider} SMS Thread
                </p>
                <p className="font-mono text-sm font-bold text-white truncate">
                  {scenario.sender}
                </p>
              </div>
              <span
                className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-mono font-bold border ${
                  scenario.senderVerified
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                    : 'bg-red-500/15 text-red-300 border-red-400/40'
                }`}
              >
                {scenario.senderVerified ? (
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                )}
                {isBn ? scenario.senderLabelBn : scenario.senderLabel}
              </span>
            </div>

            {/* SMS Message Bubble with Animated Red-Flag Highlights */}
            <div className="p-4 space-y-3 relative">
              {!isSafe && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-mfs-magenta/15 to-transparent shield-scanline"
                />
              )}
              <div
                className={`rounded-2xl rounded-tl-sm p-3.5 border text-sm leading-relaxed break-words ${
                  isSafe
                    ? 'bg-emerald-950/50 border-emerald-500/35 text-emerald-50'
                    : 'bg-[#161015] border-mfs-magenta/40 text-slate-100'
                }`}
                lang={scenario.smsLang}
              >
                {renderHighlightedSms(scenario.smsText, scenario.highlights)}
              </div>

              {/* Token Tag Legend */}
              <div className="flex flex-wrap gap-1.5">
                {scenario.highlights.map((hl, idx) => (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-mono border ${
                      hl.type === 'safe'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-mfs-magenta/15 border-mfs-magenta/40 text-pink-200'
                    }`}
                  >
                    <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[230px]">
                      {hl.phrase}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* Sabdhan Shield Overlay */}
            <div
              className={`mx-3 mb-3 rounded-2xl border p-3.5 ${
                isSafe
                  ? 'bg-emerald-950/70 border-emerald-400/50'
                  : 'bg-gradient-to-br from-[#2B0B16] via-[#1C0C12] to-[#0D1C17] border-red-500/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {isSafe ? (
                    <CheckCircle2 className="w-5 h-5 text-shield-emerald shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-danger-crimson shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <p className="text-xs font-mono font-bold text-white">
                      {isSafe
                        ? isBn
                          ? 'যাচাইকৃত নিরাপদ বার্তা'
                          : 'VERIFIED SAFE NOTICE'
                        : isBn
                          ? `উচ্চ ঝুঁকি: ${scenario.riskScore}/১০০`
                          : `SCAM SHIELD TRIGGERED · ${scenario.riskScore}/100`}
                    </p>
                    <p className="text-[11px] text-emerald-100/75 font-bangla">
                      {isBn ? scenario.categoryBn : scenario.category}
                    </p>
                  </div>
                </div>
                {scenario.triggersGuardian && (
                  <button
                    type="button"
                    onClick={onJumpToGuardian}
                    className="rounded-lg bg-signal-amber/20 border border-signal-amber/50 px-2 py-1 text-[10px] font-mono font-bold text-amber-200 hover:bg-signal-amber/30 transition cursor-pointer"
                  >
                    {isBn ? 'গার্ডিয়ান এলার্ট' : 'Guardian Alert'}
                  </button>
                )}
              </div>

              {/* Bangla Voice Warning Button */}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  aria-pressed={isSpeaking}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                    isSpeaking
                      ? 'bg-mfs-magenta text-white shadow-lg shadow-mfs-magenta/30'
                      : isSafe
                        ? 'bg-shield-emerald text-obsidian hover:bg-emerald-400'
                        : 'bg-white text-obsidian hover:bg-emerald-100'
                  }`}
                >
                  {isSpeaking ? (
                    <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="font-bangla">
                    {isSpeaking
                      ? isBn
                        ? 'সতর্কতা থামান'
                        : 'Stop Bangla Audio'
                      : isBn
                        ? 'বাংলা ভয়েস সতর্কতা শুনুন'
                        : 'Play Bangla Audio Warning'}
                  </span>
                </button>
              </div>

              {isSpeaking && (
                <div className="mt-2.5 rounded-xl bg-black/50 border border-mfs-magenta/35 p-2.5">
                  <div className="flex items-center gap-1.5 mb-1.5" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                      <span
                        key={bar}
                        className="w-1 h-3.5 rounded-full bg-mfs-magenta voice-bar"
                        style={{ animationDelay: `${bar * 90}ms` }}
                      />
                    ))}
                    <span className="ml-1 text-[10px] font-mono text-pink-200">
                      Web Speech API (bn-BD)
                    </span>
                  </div>
                  <p className="text-xs font-bangla text-emerald-50 leading-snug" lang="bn">
                    {scenario.voiceScriptBn}
                  </p>
                </div>
              )}

              {/* Quick Official Helplines */}
              <div className="mt-3 pt-2.5 border-t border-white/10">
                <p className="text-[10px] font-mono text-emerald-200/70 mb-1.5">
                  {isBn ? 'অফিসিয়াল জরুরি হেল্পলাইন:' : '1-Tap Verified Official Helplines:'}
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {VERIFIED_HELPLINES.map((help) => (
                    <a
                      key={help.id}
                      href={`tel:${help.number}`}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-black/40 border border-emerald-500/25 px-1.5 py-1.5 text-[11px] font-mono font-bold text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/15 transition"
                      title={`${help.name}: ${help.number}`}
                    >
                      <PhoneCall className="w-3 h-3 text-shield-emerald shrink-0" aria-hidden="true" />
                      <span>{help.number}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: 6 Curated Scenarios + Live Assessment Breakdown */}
      <div className="lg:col-span-7 space-y-5 min-w-0">
        {/* Scenario Picker Grid */}
        <div className="guard-panel rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base sm:text-lg font-display font-bold text-white">
                {isBn
                  ? '৬টি বাস্তব বাংলাদেশি এমএফএস প্রতারণা পরিস্থিতি বেছে নিন'
                  : 'Select a Curated Bangladesh MFS Scenario (Static Mock)'}
              </h2>
              <p className="text-xs text-emerald-100/70">
                {isBn
                  ? 'যেকোনো কার্ডে ক্লিক করে পরিকল্পিত বাংলা/বাংলিশ শনাক্তকরণের প্রিভিউ দেখুন: সন্দেহজনক শব্দ হাইলাইট ও ভুল এলার্ট এড়ানো (পূর্বনির্ধারিত)'
                  : 'Click any preset to preview the planned Bangla/Banglish detection flow, phrase highlighting and false-alarm handling (pre-scripted)'}
              </p>
            </div>
            <span className="rounded-md bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-mono text-emerald-300">
              6 Pre-Scripted Scenarios
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {SCAM_SCENARIOS.map((item) => {
              const active = item.id === scenario.id
              const itemSafe = item.riskLevel === 'SAFE'
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={active}
                  className={`text-left rounded-xl p-3 border transition cursor-pointer ${
                    active
                      ? itemSafe
                        ? 'bg-emerald-500/15 border-shield-emerald shadow-lg shadow-emerald-500/10'
                        : 'bg-mfs-magenta/15 border-mfs-magenta shadow-lg shadow-mfs-magenta/15'
                      : 'bg-black/30 border-emerald-500/15 hover:border-emerald-400/40 hover:bg-emerald-950/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono font-semibold text-emerald-200/80">
                      {item.provider}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                        itemSafe
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.riskLevel === 'HIGH'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {item.riskScore}/100
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white font-bangla leading-snug">
                    {isBn ? item.shortTitleBn : item.shortTitle}
                  </p>
                  <p className="text-[11px] text-emerald-100/65 mt-0.5 truncate font-bangla">
                    {isBn ? item.categoryBn : item.category}
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Live Verdict & 3-Stage Hybrid Breakdown */}
        <div
          className="guard-panel rounded-2xl p-4 sm:p-5 space-y-4"
          aria-live="polite"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-emerald-500/15">
            <RiskGauge score={scenario.riskScore} level={scenario.riskLevel} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-bold border ${
                    isSafe
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                      : 'bg-red-500/15 border-red-400/40 text-red-200'
                  }`}
                >
                  {isSafe ? 'SAFE · ALLOW' : `${scenario.riskLevel} RISK · BLOCK`}
                </span>
                <span className="text-xs font-mono text-emerald-200/70">
                  {scenario.provider} · {scenario.sender}
                </span>
              </div>
              <h3
                className="text-lg font-display font-bold text-white font-bangla"
                lang={isBn ? 'bn' : 'en'}
              >
                {isBn ? scenario.shortTitleBn : scenario.shortTitle}
              </h3>
              <p
                className="mt-1 text-sm text-emerald-50/85 leading-relaxed font-bangla"
                lang={isBn ? 'bn' : 'en'}
              >
                {isBn ? scenario.explanationBn : scenario.explanationEn}
              </p>
            </div>
          </div>

          {/* 3-Stage Planned Hybrid Pipeline Trace */}
          <div>
            <p className="text-xs font-mono font-semibold text-emerald-300 mb-2">
              {isBn
                ? 'পরিকল্পিত ৩-ধাপের হাইব্রিড শিল্ড বিশ্লেষণ (ডিসেম্বর ১১-২০ বিল্ড)'
                : '3-Stage Hybrid Shield Trace (Mocked Preview of Dec 11-20 Engine)'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {scenario.pipelineStages.map((st, idx) => {
                const ok = st.status === 'PASS' || st.status === 'SAFE' || st.status === 'ALLOW'
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-500/20 bg-black/35 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-mono text-emerald-200/75">
                        {st.stage}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-bold ${
                          ok
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-mfs-magenta/20 text-pink-200'
                        }`}
                      >
                        {st.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white font-bangla">
                      {isBn ? st.labelBn : st.labelEn}
                    </p>
                    <p className="text-[11px] text-emerald-100/70 mt-1 leading-snug font-bangla">
                      {isBn ? st.detailBn : st.detailEn}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Red-Flag Token Reasons + Safe Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl bg-black/30 border border-emerald-500/15 p-3.5">
              <p className="text-xs font-mono font-bold text-pink-300 mb-2">
                {isBn ? 'শনাক্তকৃত মূল সংকেত' : 'Why This Score Was Triggered'}
              </p>
              <ul className="space-y-2 text-xs text-emerald-50/85 font-bangla">
                {scenario.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                        h.type === 'safe' ? 'bg-shield-emerald' : 'bg-mfs-magenta'
                      }`}
                    />
                    <span>
                      <strong className="text-white font-mono">{h.phrase}:</strong>{' '}
                      {isBn ? h.reasonBn : h.reasonEn}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-black/30 border border-emerald-500/15 p-3.5">
              <p className="text-xs font-mono font-bold text-shield-emerald mb-2">
                {isBn ? 'ব্যবহারকারীর করণীয়' : 'Recommended Safe Actions'}
              </p>
              <ol className="space-y-2 text-xs text-emerald-50/85 list-decimal list-inside font-bangla">
                {(isBn ? scenario.actionsBn : scenario.actionsEn).map((act, i) => (
                  <li key={i} className="leading-snug">
                    {act}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
