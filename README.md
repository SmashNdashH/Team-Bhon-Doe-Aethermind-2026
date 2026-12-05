# Sabdhan AI - Bangla/Banglish MFS Scam Shield

**Team Bhon-Doe (`AM26-0463`)** | North South University (NSU)
**Competition:** Aethermind 2026 (BRAC University Computer Club - BUCC, Powered by Pubali Bank)
**Track:** Fintech - Microfinance and Financial Inclusion

---

> ### IMPORTANT COMPLIANCE NOTICE (Aethermind 2026 Rulebook Section 5.3)
> **Round 1 Submission State (December 5, 2026):**
> Per Section 5.3 of the Aethermind 2026 Official Rulebook, prior to **December 11, 2026 at 12:00 PM**, this repository contains **ONLY the static Round 1 frontend UI mockup and documentation**.
> - **Zero backend code**, **zero database schemas/SQL**, **zero live backend API integrations**, and **zero AI/ML model implementations** exist in this repository.
> - All interactive demonstrations in the Round 1 web prototype operate solely on curated, pre-scripted static mock data (`frontend/src/data/mockScenarios.js`) and are explicitly badged in the UI as:
>   `Round 1 Interactive UI Prototype · Pre-scripted Mock Scenarios · Real AI Engine Builds Dec 11-20`

---

## 1. The Urgent Problem in Bangladesh

Mobile Financial Services (MFS) have reached **262.1 million registered accounts** (132.4M rural, 129.7M urban) and **Tk 2,135.54 billion** in monthly transaction volume (Bangladesh Bank, September 2026). Yet digital security has lagged behind adoption:

- **81,423 reported fraud incidents** across MFS, cards, and cheques caused **Tk 926.01 million (Tk 92.60 crore)** in losses, with **Tk 827.21 million** unrecovered (**10.7% overall recovery**) per the Bangladesh Bank Payment Systems Report.
- **MFS accounts for >88% of unrecovered fraud losses:** Tk 813.3 million stolen via MFS with Tk 742.6 million unrecovered (**~8.7% MFS recovery rate**) and **27,000 to 28,000 MFS fraud incidents per quarter**.
- **Organized syndicates & literacy divide:** CID and DMP Detective Branch (DB) investigations uncovered hubs (such as Faridpur's Madhukhali upazila) using stolen agent logbooks and fake-NID SIMs, while BFIU froze nearly **1.75 lakh (175,000) suspicious MFS accounts**. Meanwhile, **rural literacy (65% to 71.5%)** lags urban centers (80% to 81%+), leaving elderly and rural users vulnerable to Bangla/Banglish social engineering before they ever reach a post-theft hotline (`16247`, `16167`, `16236`, `999`).

Full cited evidence is documented in [docs/MARKET_RESEARCH.md](docs/MARKET_RESEARCH.md).

> Illustrative mock data; no affiliation with or endorsement by the named institutions.

---

## 2. Solution Overview: "Dhaka Guard" Tactile Fintech Shield

Sabdhan AI shifts defense from **post-theft reporting (8.7% recovery)** to **pre-transaction Bangla/Banglish prevention**:

0. **Live Shield Hero (landing view):** An animated isometric MFS network behind the headline. Emerald packets (safe bKash/Nagad payments) flow along circuit traces into the Sabdhan core, while red packets (scams) are stopped at the shield ring. A "Simulate scam wave" button shows the block on demand; the pointer energizes nearby district towers. Labeled in the UI as an illustrative animation on mock data. Two variants are included for team review: a lightweight Canvas 2D scene (default) and a Three.js "Silicon City" 3D scene (open the prototype with `?hero=3d`, code-split so three.js only loads then).
1. **Phone Scam-Shield Simulator:** Interactive Bangladeshi Android handset mockup featuring 6 curated Bangla/Banglish scenarios (Fake bKash Cash-In Trick, Nagad PIN/OTP Social Engineering, Fake 5-Lakh Lottery, Parcel Phishing Link, Legitimate bKash Security Notice illustrating the zero-false-alarm design, and Elderly Parent SMS) with animated red-flag phrase highlighting, 0-100 risk gauge, bilingual EN/BN breakdown, and playable Bangla audio warning via browser Web Speech API.
2. **Interactive Bangladesh District MFS Scam Hotspot Map (8 mocked clusters; 64-district coverage planned):** Dark-tile zoomable Leaflet map of Bangladesh showing mocked regional fraud cluster telemetry (Dhaka, Faridpur, Bogura, Chattogram, Sylhet, Khulna, Rajshahi, Cumilla) and click-to-inspect scam tactic cards.
3. **Family Guardian Mode:** Split parent-and-guardian view showing an elderly or rural parent's phone blocking a high-risk scam SMS while escalating a 1-tap safe-callback alert to their family guardian.
4. **B2B MFS / Bank Risk Console & 10-Day Round 3 Roadmap:** Interactive preview of the sub-50ms pre-transaction fraud shield for MFS wallets and commercial bank apps (e.g., Pubali Bank PI, bKash, Nagad context) alongside our Day 1 to Day 10 Round 3 engineering plan (Dec 11 - Dec 20).

---

## 3. Business Model & Realistic BDT Unit Economics

| Revenue Stream | Pricing (BDT) | Target Segment | Key Economics |
| :--- | :--- | :--- | :--- |
| **Freemium Consumer Shield** | **৳0 / month** | Mass Android MFS users | Local scam alerts + Bangla voice + 1-tap verified helplines |
| **Family Guardian Plan** | **৳49 / month** *(or ৳499/yr)* | Urban earners protecting up to 5 relatives | **~86.7% gross margin** (৳42.50/mo), CAC ৳140-৳180, LTV ৳595 (**3.3x-4.25x LTV:CAC**) |
| **B2B Pre-Transaction Risk API** | **৳1.5L-৳5L / mo** SaaS + **৳0.05-৳0.15 / call** | MFS operators & commercial banks | **~৳42 lakh steady-state ACV**, **~82% gross margin**, <50ms p95 scoring |
| **Telco VAS Micro-Bundle** | **৳15 / month** *(60/40 share = ৳9 net)* | Rural & semi-urban mobile users | Zero-rated carrier billing across 64 districts |

---

## 4. UN Sustainable Development Goals (SDG) Alignment

| SDG Goal & Target | Alignment & Measurable Impact Indicators |
| :--- | :--- |
| **Primary: SDG Target 8.10** *(Strengthen domestic financial institutions to expand access to banking, insurance, and financial services for all)* | Protects trust in Bangladesh's MFS and retail banking rails by blocking Bangla/Banglish social engineering before PIN/OTP loss. **Target metrics:** >94% scam recall, <2% false positives on official notices, <50ms B2B API latency, 25,000+ shielded devices in Year 1. |
| **Secondary: SDG Target 1.4** *(Equal access to economic resources and basic financial services for the poor and vulnerable)* | Shields low-income, rural, and elderly users (132.4M rural MFS accounts) via Bangla voice warnings and Family Guardian alerts. **Target metrics:** 100% Bangla audio alert coverage, <=15s guardian alert delivery, preserved household BDT savings. |
| **Supporting: SDG Target 16.4** *(Reduce illicit financial flows and combat organized financial crime)* | Disrupts organized scam-to-hundi and mule-agent syndicates through anonymized threat telemetry supporting BFIU compliance workflows. |

---

## 5. Planned 10-Day Round 3 Architecture (Dec 11 - 20, 2026)

Our planned Round 3 implementation (zero code present before Dec 11 at 12:00 PM) uses a **3-Stage Hybrid Detection Pipeline** (not a basic LLM prompt wrapper):
1. **Stage 1:** Deterministic Bangla/Banglish normalizer + official shortcode allowlist + URL/TrxID extractor (<5 ms).
2. **Stage 2:** Custom TF-IDF + Calibrated Linear baseline + fine-tuned INT8 ONNX BanglaBERT/Distil-mBERT classifier with phrase-level attribution (<25 ms CPU).
3. **Stage 3:** Behavioral velocity rules + Family Guardian escalation + B2B Pre-Transaction Risk API (<20 ms).

Full day-by-day sprint breakdown and team commit schedule are in [docs/ARCHITECTURE_PLAN.md](docs/ARCHITECTURE_PLAN.md).

---

## 6. Mandatory AI Tools, APIs & Open-Source Disclosure (Section 7.2)

Per **Section 7.2** of the Aethermind 2026 Official Rulebook, Team Bhon-Doe explicitly discloses all AI assistance tools, external/browser APIs, and open-source libraries used in preparing and building this repository:

### 6.1 AI Assistance Tools Used (Round 1 UI Mockup & Documentation)
- **Google Antigravity (Gemini):** Assisted with verified web research synthesis, `docs/MARKET_RESEARCH.md`, `docs/ARCHITECTURE_PLAN.md`, Vite/React/Tailwind repository scaffolding, compliance verification, and Vercel deployment checks.
- **Anthropic Claude Code:** Assisted with static React frontend UI craftsmanship (`frontend/src/App.jsx`, `frontend/src/index.css`, `frontend/src/data/mockScenarios.js`, `frontend/src/components/**`), including the Live Shield Hero scenes (`ShieldGridScene.jsx`, `SiliconShieldScene.jsx`) and their updates to this README, `docs/pitch_deck.html`, and local pitch script notes.
  - Also assisted with review-driven fixes to prototype copy, mock data, accessibility, the pitch deck, the pitch script, market-research numbers and the Round 3 plan.
- **OpenAI Codex:** Assisted with Lean Canvas pitch deck layout (`docs/pitch_deck.html`) and local 3-minute pitch script drafting.
- *Note:* Zero generative AI APIs or trained ML models are executed inside the Round 1 web application. Any AI-assisted visual or video assets used in the pitch are clearly labeled per Section 7.2.

### 6.2 Browser & Public Web APIs Used in Round 1
- **Web Speech API (`window.speechSynthesis`):** Native browser client-side text-to-speech used exclusively to voice pre-scripted Bangla (`bn-BD`) scam warnings in the static UI prototype.
- **Esri ArcGIS Dark Gray Canvas Public Map Tiles:** Free public dark basemap and label tiles (zero API keys) rendered inside Leaflet for the interactive Bangladesh district hotspot mockup.
- **Google Fonts:** Webfont loading for `Anek Bangla`, `Space Grotesk`, and `JetBrains Mono`.
- **Canvas 2D API & WebGL:** Native browser rendering for the Live Shield Hero animation (Canvas 2D by default; WebGL through three.js for the optional `?hero=3d` variant). Purely decorative, client-side, and driven by mock data.

### 6.3 Open-Source Libraries & Planned Round 3 Stack
- **Round 1 Frontend Dependencies (MIT / BSD-2-Clause / ISC):** `react` (`^18.3.1`), `react-dom` (`^18.3.1`), `vite` (`^6.0.7`), `@vitejs/plugin-react` (`^4.3.4`), `tailwindcss` (`^3.4.17`), `postcss` (`^8.4.49`), `autoprefixer` (`^10.4.20`), `leaflet` (`^1.9.4`), `lucide-react` (`^0.468.0`), `three` (`^0.170.0`, MIT, used only by the optional 3D hero variant).
- **Planned Round 3 Open-Source Stack (To Be Built Dec 11 - 20):** Python, FastAPI, Pydantic, `scikit-learn`, Hugging Face Transformers (`csebuetnlp/banglabert` / Distil-mBERT), ONNX Runtime, PostgreSQL, Redis, Docker Compose.

---

## 7. Repository Structure & Quick Start

Per **Section 5.3**, no `backend/` directory, database schema, or AI/ML code exists prior to **December 11, 2026 at 12:00 PM**:

```text
Team-Bhon-Doe-Aethermind-2026/
|-- .gitignore                                # Excludes secrets, .eml, local notes/audio, node_modules, dist
|-- .nvmrc                                    # Pins Node.js 22 for local dev and Vercel builds
|-- LICENSE                                   # MIT Open-Source License (Team Bhon-Doe 2026)
|-- README.md                                 # Project overview, SDG impact, and Section 7.2 AI/API disclosure
|-- vercel.json                               # Runs npm --prefix frontend ci + build and serves frontend/dist
|-- docs/
|   |-- ARCHITECTURE_PLAN.md                  # 3-Stage Hybrid Blueprint & Day 1-10 Round 3 Sprint (Dec 11-20)
|   |-- MARKET_RESEARCH.md                    # Cited Bangladesh Bank, BFIU, CID, BBS, GSMA & BDT Unit Economics
|   |-- Sabdhan_AI_Lean_Canvas_Pitch_Deck.pdf # Exact 7-slide 16:9 Lean Canvas & Pitch Deck (0 overflow)
|   `-- pitch_deck.html                       # Reproducible HTML/SVG source for the 7-slide PDF deck
`-- frontend/                                 # Static Round 1 UI prototype ONLY (zero backend/AI calls)
    |-- index.html                            # Dark color-scheme metadata, Google Fonts, SVG shield favicon
    |-- package.json                          # React 18, Vite 6, Tailwind CSS 3, Leaflet 1.9, lucide-react, three.js
    |-- package-lock.json                     # Deterministic frontend dependency lockfile
    |-- postcss.config.js                     # PostCSS + Tailwind pipeline config
    |-- tailwind.config.js                    # Dhaka Guard obsidian-emerald, MFS magenta & Bangla font tokens
    |-- vite.config.js                        # Vite React build configuration
    |-- src/
    |   |-- main.jsx                          # React entry point + Leaflet stylesheet import
    |   |-- index.css                         # Dhaka Guard theme, accessible focus/scrollbars, radar animations
    |   |-- App.jsx                           # Accessible 4-view shell, Live Shield Hero, Round 1 badge, EN/Bangla toggle
    |   |-- lib/
    |   |   `-- bnDigits.js                   # Bangla numeral formatting utility
    |   |-- data/
    |   |   `-- mockScenarios.js              # Curated static Bangla/Banglish presets, districts, B2B & sprint mocks
    |   `-- components/
    |       |-- ShieldGridScene.jsx           # Default hero: Canvas 2D isometric MFS network, scams stopped at shield
    |       |-- SiliconShieldScene.jsx        # Optional 3D hero (?hero=3d): Three.js Silicon City port, code-split
    |       |-- ScamSimulatorView.jsx         # Hero Android phone shield, token highlights, 0-100 gauge, Bangla TTS
    |       |-- HotspotMapView.jsx            # Interactive Leaflet dark Bangladesh map with 8 pulsing clusters
    |       |-- FamilyGuardianView.jsx        # 4-step dual-phone rural parent to urban guardian escalation flow
    |       `-- B2BConsoleRoadmapView.jsx     # Pre-transaction Bank/MFS Risk API console & Dec 11-20 build plan
    `-- tests/                                # Automated Node test suite (27 checks across copy, math, deck & config)
        |-- business-numbers.test.js          # Reconciles SOM, BDT margins & ACV across docs, deck and UI
        |-- deck.test.js                      # Verifies 7-slide limit and accurate deck claims
        |-- helpers.js                        # Shared file-reading and word-count helpers
        |-- mock-data.test.js                 # Verifies masked numbers, defanged URLs & highlight integrity
        |-- pitch-script.test.js              # Validates local-only pitch script timing (skips on clean clone)
        |-- repo-config.test.js               # Verifies Vercel npm ci, Node 22 pin & Section 7.2 disclosures
        |-- sprint-plan.test.js               # Verifies daily commit coverage across all 3 NSU members
        `-- ui-copy.test.js                   # Verifies non-affiliation notice, responsive wrapping & map z-index
```

### Run Round 1 Static Prototype Locally

```bash
npm --prefix frontend ci
npm --prefix frontend run dev
```

Open `http://localhost:5173/` for the default Canvas 2D hero, or `http://localhost:5173/?hero=3d` for the Three.js variant.

Run automated checks and production build (also used by root `vercel.json`):

```bash
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend run preview
```

---

## 8. Round 1 Required Public Deliverables (Section 3.2)

| Deliverable | Live Public Link / Status |
| :--- | :--- |
| **01 Lean Canvas / Pitch Deck (Max 7 Slides, Google Drive PDF)** | https://drive.google.com/file/d/1c99PZS31u4qzbIbDnH9wK7RACWxUERJ4/view *(Public 7-Slide PDF · Repo copy: [docs/Sabdhan_AI_Lean_Canvas_Pitch_Deck.pdf](https://github.com/SmashNdashH/Team-Bhon-Doe-Aethermind-2026/blob/main/docs/Sabdhan_AI_Lean_Canvas_Pitch_Deck.pdf))* |
| **02 3-Minute YouTube Video Pitch (Section 3.3 Timestamps)** | https://youtu.be/SQX9SAvh6LU *(3-Minute Pitch · Section 3.3 Timestamps)* |
| **03 Public GitHub Repository (Created >= Nov 25, 2026)** | https://github.com/SmashNdashH/Team-Bhon-Doe-Aethermind-2026 *(Public MIT · Created Dec 5, 2026 · Static Round 1 UI + Docs Only)* |
| **04 Deployed Frontend Prototype (Vercel)** | https://sabdhan-ai.vercel.app *(Live Vercel Deployment · Auto-builds `frontend/` via `vercel.json`)* |

---

## 9. Team Bhon-Doe (`AM26-0463`) - North South University (NSU)

- **Abrar Mohammed Tanzim Alam** - North South University (NSU)
- **Anindya Saha Ani** - North South University (NSU)
- **Sayed Ashraful Islam Opin** - North South University (NSU)

---

## 10. License

This project is open source under the **MIT License** - see [LICENSE](LICENSE) for full details.
