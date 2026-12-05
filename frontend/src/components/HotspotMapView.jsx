import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { AlertOctagon, MapPin, Radio, ShieldCheck, Users } from 'lucide-react'
import { DISTRICT_HOTSPOTS } from '../data/mockScenarios'

function getSeverityColor(severity) {
  if (severity === 'CRITICAL') return '#EF4444'
  if (severity === 'HIGH') return '#E2136E'
  return '#F59E0B'
}

export default function HotspotMapView({ lang }) {
  const [selectedId, setSelectedId] = useState(DISTRICT_HOTSPOTS[0].id)
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef({})
  const isBn = lang === 'bn'

  const activeDistrict =
    DISTRICT_HOTSPOTS.find((d) => d.id === selectedId) || DISTRICT_HOTSPOTS[0]

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return

    const map = L.map(container, {
      center: [23.75, 90.35],
      zoom: 7,
      minZoom: 6,
      maxZoom: 12,
      zoomControl: true,
    })

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 16,
      }
    ).addTo(map)

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Labels &copy; Esri',
        maxZoom: 16,
      }
    ).addTo(map)

    // Subtle Bangladesh focus perimeter so geography stays crisp even on slow networks
    const bdOutline = [
      [26.63, 88.4], [26.35, 89.2], [25.85, 89.85], [25.2, 90.0],
      [25.15, 91.4], [25.18, 92.45], [24.45, 92.35], [23.7, 91.35],
      [22.9, 91.55], [22.0, 92.55], [20.75, 92.32], [21.45, 91.95],
      [22.3, 91.75], [22.5, 90.95], [21.95, 90.2], [21.65, 89.1],
      [22.9, 88.9], [24.25, 88.6], [24.7, 88.15], [25.75, 88.1],
    ]
    L.polygon(bdOutline, {
      color: '#10B981',
      weight: 1.5,
      opacity: 0.55,
      fillColor: '#10B981',
      fillOpacity: 0.06,
      dashArray: '4 4',
    }).addTo(map)

    DISTRICT_HOTSPOTS.forEach((district) => {
      const color = getSeverityColor(district.severity)
      const icon = L.divIcon({
        className: 'sabdhan-pulse-marker',
        html: `
          <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
            <span class="radar-ring" style="position:absolute;inset:0;border-radius:9999px;background:${color};opacity:0.45;"></span>
            <span style="position:relative;width:13px;height:13px;border-radius:9999px;background:${color};border:2px solid #ffffff;box-shadow:0 0 12px ${color};"></span>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      })

      const marker = L.marker(district.coords, { icon }).addTo(map)
      marker.bindPopup(
        `<div style="min-width:170px;">
          <div style="font-weight:700;font-size:13px;color:#fff;">${district.name}</div>
          <div style="font-size:11px;color:#6ee7b7;margin-top:2px;">Mock Alerts: ${district.mockMonthlyAlerts.toLocaleString()}/mo</div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">${district.topTacticEn}</div>
        </div>`
      )
      marker.on('click', () => {
        setSelectedId(district.id)
      })
      markersRef.current[district.id] = marker
    })

    mapInstanceRef.current = map
    const timer = setTimeout(() => {
      map.invalidateSize()
    }, 150)

    return () => {
      clearTimeout(timer)
      markersRef.current = {}
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  const handleSelectDistrict = (district) => {
    setSelectedId(district.id)
    const map = mapInstanceRef.current
    if (map) {
      map.flyTo(district.coords, 8, { duration: 0.65 })
      const marker = markersRef.current[district.id]
      if (marker) {
        marker.openPopup()
      }
    }
  }

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="guard-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-mfs-magenta shrink-0" aria-hidden="true" />
            <span className="font-bangla">
              {isBn
                ? 'বাংলাদেশ জেলাভিত্তিক এমএফএস প্রতারণা হটস্পট ম্যাপ (৮টি মক ক্লাস্টার; ৬৪ জেলা পরিকল্পিত)'
                : 'Bangladesh District MFS Scam Hotspot Map (8 mocked clusters; 64-district coverage planned)'}
            </span>
          </h2>
          <p className="text-xs text-emerald-100/75 mt-0.5 font-bangla">
            {isBn
              ? 'সিআইডি ও ডিএমপি ডিবি তথ্যের আলোকে তৈরি রাউন্ড ১ ইন্টারেক্টিভ মক ক্লাস্টার। পিনে ক্লিক করে বিস্তারিত দেখুন।'
              : 'Illustrative Round 1 Mock Telemetry grounded in CID & DMP DB regional reports. Click any pulsing pin or district chip.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 text-red-300">
            <span className="w-2.5 h-2.5 rounded-full bg-danger-crimson" />
            Critical
          </span>
          <span className="inline-flex items-center gap-1.5 text-pink-300">
            <span className="w-2.5 h-2.5 rounded-full bg-mfs-magenta" />
            High
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-2.5 rounded-full bg-signal-amber" />
            Elevated
          </span>
        </div>
      </div>

      {/* Map + Intelligence Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 guard-panel rounded-2xl p-2.5 min-w-0">
          <div
            ref={mapContainerRef}
            className="isolate w-full h-[380px] sm:h-[440px] rounded-xl overflow-hidden border border-emerald-500/25"
            aria-label="Interactive Bangladesh MFS scam hotspot map"
          />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
          {/* Quick District Pills */}
          <div className="guard-panel rounded-2xl p-4">
            <p className="text-xs font-mono text-emerald-300 mb-2.5">
              {isBn ? 'হটস্পট জেলা নির্বাচন করুন:' : 'Inspect Regional Fraud Cluster:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {DISTRICT_HOTSPOTS.map((d) => {
                const active = d.id === activeDistrict.id
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleSelectDistrict(d)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-mfs-magenta/20 border-mfs-magenta text-white'
                        : 'bg-black/35 border-emerald-500/20 text-emerald-100/80 hover:border-emerald-400/45'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-shield-emerald" aria-hidden="true" />
                    <span className="font-bangla">{isBn ? d.nameBn : d.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Active District Card */}
          <div className="guard-panel rounded-2xl p-5 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-emerald-300/80">
                    {activeDistrict.division}
                  </span>
                  <h3 className="text-xl font-display font-bold text-white font-bangla mt-0.5">
                    {isBn ? activeDistrict.nameBn : activeDistrict.name}
                  </h3>
                </div>
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-mono font-bold border"
                  style={{
                    color: '#fff',
                    borderColor: getSeverityColor(activeDistrict.severity),
                    backgroundColor: `${getSeverityColor(activeDistrict.severity)}33`,
                  }}
                >
                  {activeDistrict.severity}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="rounded-xl bg-black/35 border border-emerald-500/20 p-3">
                  <p className="text-[11px] font-mono text-emerald-200/70">
                    {isBn ? 'মাসিক মক সতর্কতা' : 'Mock Monthly Alerts'}
                  </p>
                  <p className="text-xl font-mono font-bold text-white mt-0.5">
                    {activeDistrict.mockMonthlyAlerts.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-black/35 border border-emerald-500/20 p-3">
                  <p className="text-[11px] font-mono text-emerald-200/70 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-signal-amber" aria-hidden="true" />
                    <span>{isBn ? 'গ্রামীণ/উপজেলা ঝুঁকি' : 'Rural Exposure'}</span>
                  </p>
                  <p className="text-xl font-mono font-bold text-signal-amber mt-0.5">
                    {activeDistrict.ruralSharePct}%
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-mfs-magenta/10 border border-mfs-magenta/35 p-3">
                  <p className="text-[11px] font-mono font-bold text-pink-300 flex items-center gap-1.5">
                    <AlertOctagon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isBn ? 'প্রধান প্রতারণার ধরন' : 'Dominant Local Scam Tactic'}</span>
                  </p>
                  <p className="text-sm font-semibold text-white mt-1 font-bangla">
                    {isBn ? activeDistrict.topTacticBn : activeDistrict.topTacticEn}
                  </p>
                </div>

                <p className="text-xs text-emerald-50/85 leading-relaxed font-bangla">
                  {isBn ? activeDistrict.intelNoteBn : activeDistrict.intelNoteEn}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 p-3 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-shield-emerald shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-emerald-100 font-bangla">
                <strong className="text-shield-emerald">
                  {isBn ? 'পরিকল্পিত সাবধান প্রতিরক্ষা:' : 'Planned Sabdhan Shield:'}
                </strong>{' '}
                {isBn ? activeDistrict.shieldActionBn : activeDistrict.shieldActionEn}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
