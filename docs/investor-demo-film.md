# Investor demo film — Meridian

**Runtime:** ~5 minutes (product walkthrough) or **45s** mentor cut — see [hype-video-plan.md](./hype-video-plan.md)  
**Claim:** Meridian connects school ecosystems to fund mandates — early campus companies with founders, provenance, and dated proof, matched to what the firm invests in. Deal velocity, with receipts.

**Staging:** https://meridian-stg.vercel.app  
**Demo firm (locked):** **Meridian Ventures** (fictional)  
**Preflight:** `/demo` or `./scripts/demo-preflight.sh`

---

## Before you hit record (10 min)

1. Paste env vars from `.env.demo` on Vercel → **Redeploy**.
2. Run `./scripts/demo-preflight.sh` — core stack green, corpus ≥ 150.
3. Open `/demo` → confirm **Meridian Ventures mandate active** → **Warm corpus** (optional but helps row count).
4. **Deal Flow** → **Watch this mandate** if not already watching.
5. Confirm Community filter shows rows with **Founders:** lines.
6. Click one row — **Proof PDF** downloads (~2s).
7. Do **not** open Team or claim EverTrace / PitchBook / national registry coverage.
8. Do **not** use Panache as the hero firm on camera.

**No pre-cache required** — Flow loads from live corpus; talk over refresh if needed.

---

## Beats (longer walkthrough)

### 1. Claim the firm (~40s)

> Meridian connects school ecosystems to fund mandates. First you name the firm.

Sign in → `/welcome` → claim **Meridian Ventures** (or use `/demo` kit). Show firm type + mandate.

### 2. Deal Flow open (~45s)

> Early deal flow isn’t in one index. It lives on campus incubators and cohort pages — fragmented. Meridian structures it with founders, domains, and provenance — matched to your mandate.

Show **Meridian Ventures** in the chrome. **Watching mandate**. Filter **Community**. Point at incubator badges + Founders lines.

### 3. Proof packet (~40s)

Pick one strong row (founders + domain + community source).

> Every row can export a proof packet — dated index checks where we have them, cohort provenance, mandate fit. That’s the receipt funds pay for — not another name search.

**Download proof PDF** or **Copy proof**. Mention falsifiable checks; do not say “we replace PitchBook.”

### 4. CRM handoff (~30s)

Same row or table header.

> Ops teams live in Affinity. Export CSV with proof columns — or copy one company — without retyping from a cohort page.

**Export CSV** or **CRM** copy on one row.

### 5. Brief close (~60s)

Click **Brief** on a domain-ready row. Memo opens after scrape (~2s) and Instant generate (~5–15s). Talk over “Drafting the thesis band.”

Point at fund thesis band → **Pursue**.

> The memo is the delivery vehicle. The moat is provenance-first campus coverage matched to the mandate.

Hold product ~10s: “Deal velocity, with receipts.”

### 6. Long-run manifesto (~5s VO only)

> Long run: failed and former founders feed back into VC talent programs — portfolio hiring, fellowships — same graph, later chapter.

No fake talent UI. No fourth super.

### 7. Coverage proof (~30s) — optional but strong

Open **Coverage proof** (`/pilot`). Cite numbers **on screen** only.

---

## Hard don’ts

- Panache (or any real fund) as the claimed firm
- Tier-1 / CA-US-UK as the opening hook
- Dead silence on Brief — talk over thesis-band drafting
- “We replace PitchBook / Harmonic” / “AI agent platform”
- Selling talent programs as shipped product
- Round corpus numbers — say what `/demo` or Pilot shows

---

## Fallback if something breaks on camera

| Issue | On-camera move |
|-------|----------------|
| Flow empty | Activate Meridian Ventures, click Watch mandate, Refresh |
| Brief slow | Keep talking — “Instant research + thesis band” |
| PDF fails | Copy proof to clipboard instead |
| Low row count | “Live corpus — we pump daily” + show Pilot stats |
