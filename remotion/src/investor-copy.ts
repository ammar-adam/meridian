/** Exact on-screen sentences for the silent InvestorCut. */

export const FIRM = "Meridian Ventures";
export const MANDATE = "Pre-seed technical founders from early ecosystems";
export const URL = "getcanopywms.com";

export const sentences = {
  open: "Meridian finds early companies that match what your firm invests in — and proves why.",
  claim: "Claim your firm. We rank deal flow against your mandate.",
  coverage:
    "Coverage runs continuously across incubators, grants, campuses, and registries — not one channel.",
  flow: "Every row is dated, sourced, and ranked to your mandate.",
  memo:
    "Meridian builds a fund-native memo — thesis band first — that a GP can forward.",
  thesis:
    "Pursue and pass signals sharpen the thesis over time — Meridian tracks the drift.",
  graph:
    "A living graph of companies, founders, and sources — denser every day.",
  vision1: "Today Meridian is a mandate-native network of early companies and the people behind them.",
  vision2:
    "Over time, that same network connects founders and operators back into funds — including failed and former founders — for portfolio hiring, fellowships, and scout programs.",
  vision3: "Same graph. Larger ecosystem. Built after the coverage layer earns it.",
} as const;

export const JOBS = [
  "Syncing incubator cohorts",
  "Ingesting grant updates",
  "Scouting campus graphs",
  "Writing companies into deal flow",
] as const;

export const FLOW_ROWS = [
  {
    name: "Canopy",
    domain: "getcanopywms.com",
    meta: "Afraz Hemraj, Leon Xu · Velocity May 2026",
    fit: 58,
    stage: "pre-seed",
    geo: "Canada · Waterloo",
    source: "Incubator cohort",
  },
  {
    name: "Gasner HealthTech",
    domain: "gasnerht.com",
    meta: "Andrew Gasner · Velocity May 2026",
    fit: 60,
    stage: "pre-seed",
    geo: "Canada",
    source: "Incubator cohort",
  },
  {
    name: "Justmeds",
    domain: "justmeds.ca",
    meta: "Founder on file · Velocity May 2026",
    fit: 48,
    stage: "pre-seed",
    geo: "Canada · Calgary, AB",
    source: "Incubator cohort",
  },
  {
    name: "Appfi",
    domain: "appfi.io",
    meta: "Campus graph · registry cross-check",
    fit: 54,
    stage: "pre-seed",
    geo: "Canada · Waterloo",
    source: "Grant",
  },
] as const;

export const MEMO_SECTIONS = [
  {
    title: "Why Meridian Ventures should care",
    body: "Campus-native B2B infrastructure with a Waterloo cohort trail and a check size that fits a pre-seed mandate.",
  },
  {
    title: "What they do",
    body: "Warehouse management software for mid-market operators — early traction inside university-linked pilots.",
  },
  {
    title: "Team & provenance",
    body: "Afraz Hemraj, Leon Xu · Velocity May 2026 · dated incubator receipt on file.",
  },
  {
    title: "Open questions",
    body: "Confirm ARR path and whether the next round stays pre-seed or stretches into seed.",
  },
] as const;
