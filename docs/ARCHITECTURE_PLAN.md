# Sabdhan AI - System Architecture & 10-Day Round 3 Sprint Plan (Dec 11 - 20, 2026)

> **STRICT SECTION 5.3 COMPLIANCE NOTICE:** This document is a Round 1 architectural blueprint only. Per Aethermind 2026 Official Rulebook Section 5.3, **zero backend code, zero database schema/SQL files, zero live API integrations, and zero AI/ML model implementations** exist in this repository before **December 11, 2026 at 12:00 PM**. All Round 1 interactive flows run strictly on pre-scripted static mock data.

---

## 1. Plain-English Architecture Overview ("Whiteboard Ownership" Design)

Per Section 6.3 and Section 7.2 of the rulebook, Sabdhan AI is engineered **not** as a fragile third-party prompt wrapper, but as a fast, deterministic-plus-ML **3-Stage Hybrid Fraud Shield** tailored specifically for Bangla and phonetic Banglish social engineering on Bangladesh's MFS rails (bKash, Nagad, Rocket, Upay) and interoperable banking apps (such as Pubali Bank PI).

**How it works in 20 seconds:**
1. **Stage 1 - Deterministic Bangla/Banglish Pre-Filter & Allowlist (< 5 ms):** Normalizes messy Unicode Bangla, invisible zero-width joiners, and phonetic Banglish spellings (`"bKash"` / `"bksh"` / `"বিকাশ"`), checks official MFS masked shortcodes (`bKash`, `NAGAD`, `16247`, `16167`), and extracts URLs, phone numbers, and fake `TrxID` patterns.
2. **Stage 2 - Custom Bilingual Scam Classifier (< 25 ms CPU):** Combines an explainable **TF-IDF (character + word n-grams) + Calibrated Linear Baseline** with a fine-tuned **compact quantized BanglaBERT / Distil-mBERT (INT8 ONNX)** model trained on curated Bangla/Banglish scam vs. legitimate MFS notice datasets across 7 classes (including **Legitimate Official Notice** to keep false alarms below 2%). Every verdict outputs phrase-level token attributions so users see *why* a message was flagged.
3. **Stage 3 - Behavioral Policy & Family Guardian Engine (< 20 ms):** Applies deterministic safety guardrails (e.g., never trust a message asking for PIN/OTP or upfront lottery fee, enforce 30-second cooldown alerts, trigger **Family Guardian** escalation to a linked relative, and serve a **sub-50 ms p95 B2B Pre-Transaction Risk Webhook** for MFS wallets and commercial banks).

```mermaid
flowchart LR
    U["SMS / Phishing Link / MFS Txn Intent"] --> S1["Stage 1: Bangla/Banglish Normalizer + Shortcode Allowlist (<5 ms)"]
    S1 -->|"Verified Official Mask + No Phishing URL"| SAFE["Safe Notice Badge (Zero False Alarm)"]
    S1 -->|"Unverified Sender / Suspicious Tokens"| S2["Stage 2: Custom TF-IDF + INT8 BanglaBERT ONNX Classifier (<25 ms)"]
    S2 --> S3["Stage 3: Deterministic Policy + Velocity & Mule Rules (<20 ms)"]
    S3 -->|"High Risk (Score >= 70)"| ACT1["Red Shield Overlay + Bangla TTS Voice Alert + 1-Tap Helpline"]
    S3 -->|"Family Mode Enabled"| ACT2["Family Guardian Push/SMS Alert (<=15s)"]
    S3 -->|"B2B Bank/MFS API"| ACT3["Pre-Transaction Risk Score (ALLOW / STEP_UP / HOLD)"]
```

---

## 2. Why This Beats a Basic AI Prompt Wrapper (Section 7.2)

| Dimension | Naive External LLM Wrapper | Sabdhan AI 3-Stage Hybrid Architecture |
| :--- | :--- | :--- |
| **Inference Latency** | 800 ms - 3,000 ms (too slow for pre-txn payment rails) | **< 50 ms p95** on CPU via deterministic filter + INT8 ONNX |
| **Offline / Low-Bandwidth Resilience** | Fails completely on 2G/3G or data drop | Stage 1 + lightweight TF-IDF/heuristic core runs locally on-device |
| **False-Positive Control** | Prompt drift misclassifies real bKash/Nagad alerts | Official shortcode allowlist + calibrated threshold keeps FP **< 2%** |
| **Privacy & Compliance** | Sends raw citizen SMS & phone numbers to foreign LLM APIs | PIN/OTP patterns redacted before logging; hashed wallet/phone identifiers |
| **Unit Economics** | High USD per-token API cost breaks ৳49/mo pricing | **~৳1.50/user/mo** CPU inference cost supports **~86.7% gross margin** |

---

## 3. Planned Round 3 Technology Stack (To Be Built Dec 11 - 20)

- **Frontend (Static Mockup Ready in Round 1, Connected in Round 3):** React 18, Vite 6, Tailwind CSS 3, Leaflet 1.9, Lucide Icons, Web Speech API (Bangla `bn-BD` voice alerts with pre-recorded audio fallback).
- **Backend API & Policy Engine (Dec 11+):** Python 3.11 + FastAPI, Pydantic v2 strict validation, deterministic URL/shortcode/PIN-redaction rules, Redis sliding-window velocity counters.
- **Custom AI/ML Pipeline (Dec 11+):** `scikit-learn` TF-IDF + calibrated logistic/linear baseline (for fast ablation comparison) + Hugging Face `csebuetnlp/banglabert` / Distil-mBERT fine-tuned on synthetic + curated Bangla/Banglish MFS scam corpora, exported to **ONNX Runtime (INT8)** for fast CPU serving.
- **Storage & Privacy Layer (Dec 11+):** PostgreSQL (hashed device/wallet risk telemetry, Family Guardian links, anonymized 64-district scam hotspot aggregates) + Redis (rate limits & sub-10ms velocity rules). *Note: Zero `.sql` schemas or DB code exist in Round 1.*
- **Deployment & Observability:** Docker Compose (backend + PostgreSQL + Redis + ONNX worker), Vercel (frontend), `/health` and `/metrics` endpoints, GitHub Actions CI.

---

## 4. Conceptual Data Flow & Privacy-by-Design (Designed for BFIU Workflows)

1. **Zero Contact-Book Harvesting:** Unlike caller-ID apps that upload personal phonebooks, Sabdhan AI inspects only the specific incoming message or target wallet check requested by the user.
2. **Automatic Sensitive Credential Redaction:** Before any telemetry leaves the device for optional cloud verification or B2B scoring, regex guards strip 4-to-6 digit OTPs, MFS PINs, and personal NID numbers.
3. **Keyed Hashed Identifiers:** Phone numbers and MFS wallet IDs are replaced with HMAC-SHA-256 digests under a server-held secret key (a pepper kept in an environment variable or KMS and versioned by key ID for rotation) before hotspot or mule-velocity aggregation. A plain or globally salted SHA-256 of the ~10⁹-value phone space can be brute-forced, so it is not used.
4. **B2B Bank/MFS Integration Contract (Conceptual):** A commercial bank mobile app (e.g., Pubali Bank PI) or MFS wallet triggers `POST /v1/risk/pre-transaction` before finalizing an outbound wallet transfer, receiving `{ risk_score, risk_tier, action: "ALLOW" | "STEP_UP_VOICE_CONFIRM" | "HOLD_REVIEW", reason_codes }` in under 50 ms.

---

## 5. 10-Day Round 3 Engineering Sprint Blueprint (Dec 11 - Dec 20, 2026)

Per **Section 5.1 & 5.2**, Round 3 runs from **December 11, 2026 (12:00 PM)** to **December 20, 2026 (11:59 PM)**, requiring commits on **at least 8 of 10 build days** from **every registered team member** using their own GitHub account. Every member plans a commit on all 10 days, leaving one day of slack against the ≥8/10 rule. Each member commits from their own GitHub account, with `git config user.email` set to that account's verified or noreply address:
- **Abrar Mohammed Tanzim Alam (NSU):** ML Pipeline, Bangla/Banglish Dataset Curation, ONNX Quantization, B2B Risk API & DevOps.
- **Anindya Saha Ani (NSU):** FastAPI Backend, PostgreSQL/Redis Velocity & Family Guardian Engine, Integration Tests.
- **Sayed Ashraful Islam Opin (NSU):** Live Frontend API Wiring, Bangla Voice/TTS Polish, 64-District Telemetry Map & Demo Rehearsal.

| Sprint Day | Date | Milestone & Core Deliverables | Abrar | Anindya | Sayed |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Day 1** | Dec 11 (from 12:00 PM) | Initialize `backend/` FastAPI skeleton, `/health`, Pydantic contracts, PostgreSQL + Redis Docker Compose, and curated Bangla/Banglish MFS dataset schema (synthetic + anonymized public scam patterns). | Dataset schema + 50 seed labelled SMS | FastAPI skeleton, `/health`, Docker Compose | Frontend API client stub + env config |
| **Day 2** | Dec 12 | Build Stage 1 Deterministic Normalizer (Unicode + phonetic Banglish normalizer, official shortcode allowlist, phishing URL & TrxID extractor) + unit test suite. | Stage 1 normalizer + shortcode allowlist | Normalizer unit tests | Label 100 Banglish SMS for the corpus |
| **Day 3** | Dec 13 | Train & evaluate Stage 2 Baseline Model (TF-IDF char/word n-grams + Calibrated Linear Classifier) with confusion matrix & <2% false-positive gate on genuine bKash/Nagad SMS. | TF-IDF baseline + <2% FP gate | Pydantic contracts for `/v1/analyze-sms` | Simulator renders API-shaped verdicts from fixtures |
| **Day 4** | Dec 14 | Fine-tune compact BanglaBERT / Distil-mBERT classifier, add phrase-level risk token attribution, and export quantized INT8 ONNX model for <25ms CPU inference. | BanglaBERT fine-tune + INT8 ONNX export | ONNX inference wrapper + latency test | 50-case adversarial Banglish test set |
| **Day 5** | Dec 15 | Implement Stage 3 Policy Engine + Redis velocity checks + `/v1/analyze-sms` and `/v1/risk/pre-transaction` endpoints + OpenAPI docs. | Model card + evaluation report | Stage 3 policy, Redis velocity, both endpoints | Typed fetch client + loading/error states |
| **Day 6** | Dec 16 | Build Family Guardian escalation API (linked parent-guardian pairing, critical alert triggers, safe-callback action log) + PostgreSQL migrations. | Pre-transaction reason codes | Family Guardian API + migrations | Guardian view wired to the API |
| **Day 7** | Dec 17 | Wire React frontend (Simulator, District Hotspot Map, Family Guardian, B2B Console) to live FastAPI endpoints with graceful offline fallback. | HMAC-SHA-256 identifier module + key-rotation test | Integration tests | All 4 views on the live API with offline fallback |
| **Day 8** | Dec 18 | Add Bangla audio pre-recorded/TTS fallback, 64-district anonymized cluster aggregation endpoint, and live ablation toggle (Rules-Only vs. Full Hybrid AI) for judge proof. | Rules-vs-hybrid ablation endpoint | District aggregation endpoint | Live map data + Bangla audio fallback polish |
| **Day 9** | Dec 19 | Adversarial Banglish typo stress tests, load testing (<50ms p95 latency target), GitHub Actions CI verification, staging deployment, and bug bash. | Load test (<50 ms p95) | Backend CI jobs + bug bash | Adversarial UI QA + accessibility pass |
| **Day 10** | Dec 20 (until 11:59 PM) | Core product freeze, end-to-end rehearsal of Demo Day 20-minute panel script (8m demo + 5m business + 5m Q&A), backup 1080p demo recording. | Demo ML segment + freeze checks | Backup demo recording | Panel rehearsal + final UI polish |
| **Demo Day** | Dec 21 | **10:00 AM - 12:30 PM:** Onsite setup, final integration & UI polish at BRAC University Multipurpose Hall. **02:00 PM:** Final Submission & Strict Code Freeze. | Onsite | Onsite | Onsite |

---

## 6. Verification & Evaluation Targets (Round 3 Quality Gates)

1. **Detection Accuracy & False-Positive Gate:** Macro F1 >= 0.92 across 7 Bangla/Banglish scam + legitimate categories, with **false-positive rate < 2.0%** on legitimate bKash, Nagad, Rocket, and Pubali Bank notices.
2. **Latency Gate:** Sub-50 ms p95 response time for `POST /v1/risk/pre-transaction` under 200 concurrent requests on standard CPU hardware.
3. **Adversarial Robustness:** Tested against deliberate Banglish character substitutions (`"bk@sh"`, `"p1n"`, zero-width joiner obfuscation, shortened phishing domains).
4. **Whiteboard Ablation Proof:** One-click toggle in Round 3 Demo Mode comparing *Deterministic Rules Only* vs. *Hybrid Rules + BanglaBERT ONNX + Velocity Layer* so judges directly observe why the AI layer matters.
