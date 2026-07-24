export const brand = {
  bg: "#f4f5f7",
  bgSubtle: "#e8eaee",
  surface: "#ffffff",
  surface2: "#f7f8fa",
  surface3: "#eceef2",
  border: "rgba(15, 23, 42, 0.10)",
  borderStrong: "rgba(15, 23, 42, 0.20)",
  text: "#0b1220",
  muted: "#3f4a5a",
  muted2: "#5c677a",
  accent: "#1a4537",
  accentSoft: "rgba(26, 69, 55, 0.10)",
  accentLine: "rgba(26, 69, 55, 0.32)",
  accentOn: "#ffffff",
  sidebar: "#0c1118",
  sidebarText: "#c5ccd8",
} as const;

/** Honest ballpark — do not invent; omit from film if unused. */
export const stats = {
  companyRecords: 475,
  verifiedMisses: 70,
  entitiesChecked: 78,
} as const;

export const copy = {
  eyebrow: "School ecosystems → fund mandates",
  headline: "Deal velocity, with receipts.",
  firm: "Meridian Ventures",
  super1: "School ecosystems → fund mandates",
  super2: "Deal velocity · with receipts",
  super3: "Dated. Sourced. Brief-ready.",
  productClose:
    "More of the right campus companies per week. Matched to the mandate. Nothing we can’t date and source.",
  manifesto:
    "Long run: failed and former founders feed back into VC talent programs — portfolio hiring, fellowships — on the same graph. Later chapter.",
  threeLiner: [
    "We connect school ecosystems to fund mandates — early campus companies matched to what a firm actually invests in.",
    "We only claim what we can date and source — coverage expands over time; geography is sequencing, not the brand.",
    "The product is deal velocity with receipts — a mandate-native network of companies and people that compounds, not another agent chat.",
  ],
} as const;

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
/** 45s primary cut */
export const DURATION_FRAMES = FPS * 45;
