# Mentor send package

**Live demo (hold until ready):** https://meridian-stg.vercel.app  

**Send now:** one-pager manifesto + 45s teaser MP4. Add the live link in a follow-up once you’ve walked the product.

Same deploy aliases: https://meridian-eight-sandy.vercel.app · https://meridian-mentor.vercel.app  

**Demo firm (film / manifesto):** **Meridian Ventures** (fictional)  
**Manifesto:** [/manifesto.html](../public/manifesto.html) (also `/manifesto` on deploy)  
**Teaser:** `remotion/out/meridian-teaser.mp4`  
**Vision:** [meridian-vision.md](./meridian-vision.md) · **Film plan:** [hype-video-plan.md](./hype-video-plan.md)

---

## Clerk / login / links — blockers (honest)

| Item | Status | Mentor impact |
|------|--------|----------------|
| **Clerk cloud auth** | **Off** on staging (`auth: false`) | No Clerk modal. **Sign in** = staging identity at `/welcome` (firm type + name). |
| **Staging Sign in** | **Works** | Venture fund / FO / angel / company → claim firm → Flow. No Panache default. |
| **Share links** | **On** | Team share links available when DB + feature flag are live; not required for this send. |
| **Live URL in first email** | **Optional** | You can send manifesto + MP4 first; add staging link when you’re happy with the walk. |

No blocker for sending the **one-pager + video** now. Blocker for “click Sign in and use Clerk” — use `/welcome` instead until Clerk keys are live on production.

---

## Email (copy-paste) — send without live link

**Subject:** Meridian — manifesto + 45s

Hi [Name] —

Quick package for feedback (live walk-through link coming once I’ve tightened the product):

**Meridian connects school ecosystems to fund mandates.** Early campus companies matched to what a firm actually invests in — founders, provenance, dated proof. Deal velocity, with receipts. A mandate-native network of companies and people that compounds. We only claim what we can source.

- **One-pager manifesto:** [attach PDF from Print → manifesto.html]
- **45s teaser:** [attach meridian-teaser.mp4]

Would love 10 minutes of pushback on whether this school↔mandate wedge is something a fund would pay for — and whether the long-run talent recirculation thesis is interesting or noise.

— Ammar

---

## Three sentences (standalone — locked)

1. We connect school ecosystems to fund mandates — early campus companies matched to what a firm actually invests in.  
2. We only claim what we can date and source — coverage expands over time; geography is sequencing, not the brand.  
3. The product is deal velocity with receipts — a mandate-native network of companies and people that compounds, not another agent chat.

---

## Follow-up email (when live is ready)

**Subject:** Meridian — live staging

Live: https://meridian-stg.vercel.app  

Sign in → claim **Meridian Ventures** (or your firm) → Deal Flow.  
Don’t expect Clerk cloud login yet — staging identity form is intentional.

---

## Hard don’ts

- Panache as hero · Tier-1 as the slogan · “AI agent platform” · talent placement as shipped · inventing `/pilot` numbers
