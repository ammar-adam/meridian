import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand } from "./brand";
import { fontMono, fontSans, fontSerif } from "./fonts";
import {
  FIRM,
  FLOW_ROWS,
  JOBS,
  MANDATE,
  URL,
  sentences,
} from "./investor-copy";

export const INVESTOR_FPS = 30;
export const INVESTOR_WIDTH = 1920;
export const INVESTOR_HEIGHT = 1080;
/** ~40 seconds */
export const INVESTOR_DURATION = INVESTOR_FPS * 40;

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function rise(frame: number, fps: number, delay = 0) {
  const t = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, stiffness: 140, mass: 0.75 },
  });
  return {
    opacity: interpolate(t, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    transform: `translateY(${interpolate(t, [0, 1], [14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
  };
}

function typed(text: string, frame: number, start: number, charsPerFrame = 0.55) {
  const n = Math.floor(Math.max(0, frame - start) * charsPerFrame);
  return text.slice(0, Math.min(text.length, n));
}

function Caption({ text, frame, fps, delay = 0 }: { text: string; frame: number; fps: number; delay?: number }) {
  const style = rise(frame, fps, delay);
  return (
    <div
      style={{
        ...style,
        position: "absolute",
        left: 56,
        right: 56,
        bottom: 48,
        fontFamily: fontSans,
        fontSize: 22,
        fontWeight: 500,
        lineHeight: 1.45,
        color: brand.text,
        background: "rgba(255,255,255,0.94)",
        border: `1px solid ${brand.border}`,
        borderRadius: 10,
        padding: "16px 22px",
        boxShadow: "0 12px 32px rgba(15,23,42,0.08)",
        maxWidth: 1100,
      }}
    >
      {text}
    </div>
  );
}

function Cursor({
  x,
  y,
  clickAt,
  frame,
}: {
  x: number;
  y: number;
  clickAt?: number;
  frame: number;
}) {
  const clicking = clickAt != null && frame >= clickAt && frame < clickAt + 6;
  const scale = clicking ? 0.86 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 18,
        height: 18,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
        pointerEvents: "none",
        zIndex: 50,
        filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.35))",
      }}
    >
      <svg width="22" height="24" viewBox="0 0 22 24" fill="none">
        <path
          d="M3 2L3 18L7.5 14.2L11.2 22L14 20.6L10.2 13L16 13L3 2Z"
          fill="#0b1220"
          stroke="#fff"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.2),
        background: brand.accent,
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: fontSans,
        fontWeight: 700,
        fontSize: Math.round(size * 0.4),
      }}
    >
      M
    </div>
  );
}

function AppShell({
  active,
  children,
  title,
  subtitle,
}: {
  active: string;
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  const nav = [
    { id: "flow", label: "Deal Flow" },
    { id: "discover", label: "Discover" },
    { id: "brief", label: "Brief" },
    { id: "library", label: "Library" },
    { id: "coverage", label: "Coverage" },
  ];
  return (
    <div
      style={{
        width: 1480,
        height: 820,
        borderRadius: 14,
        overflow: "hidden",
        border: `1px solid ${brand.border}`,
        boxShadow: "0 28px 56px rgba(15,23,42,0.14)",
        display: "flex",
        background: brand.bg,
      }}
    >
      <div
        style={{
          width: 220,
          background: brand.sidebar,
          color: brand.sidebarText,
          padding: "18px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px" }}>
          <LogoMark size={26} />
          <span style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 15, color: "#fff" }}>Meridian</span>
        </div>
        <div
          style={{
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.06)",
            borderRadius: 6,
            padding: "8px 10px",
            fontFamily: fontSans,
            fontSize: 12,
            color: "#fff",
          }}
        >
          {FIRM}
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", padding: "0 6px" }}>
          Workspace
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {nav.map((item) => {
            const on = item.id === active;
            return (
              <div
                key={item.id}
                style={{
                  height: 34,
                  borderRadius: 6,
                  padding: "0 10px",
                  display: "flex",
                  alignItems: "center",
                  fontFamily: fontSans,
                  fontSize: 13,
                  fontWeight: 500,
                  color: on ? "#fff" : "rgba(255,255,255,0.55)",
                  background: on ? "rgba(255,255,255,0.1)" : "transparent",
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div
          style={{
            height: 52,
            borderBottom: `1px solid ${brand.border}`,
            background: brand.bg,
            display: "flex",
            alignItems: "center",
            padding: "0 22px",
            gap: 10,
          }}
        >
          <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 15, color: brand.text }}>{title}</div>
          {subtitle && (
            <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2 }}>{subtitle}</div>
          )}
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted, padding: "6px 10px" }}>Digest</div>
            <div
              style={{
                fontFamily: fontSans,
                fontSize: 12,
                fontWeight: 600,
                color: "#fff",
                background: brand.accent,
                borderRadius: 6,
                padding: "6px 12px",
              }}
            >
              + New brief
            </div>
          </div>
        </div>
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
      </div>
    </div>
  );
}

function Grain() {
  return (
    <AbsoluteFill
      style={{
        opacity: 0.028,
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        pointerEvents: "none",
      }}
    />
  );
}

/** 0–90 · Open */
function SceneOpen({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 4);
  const b = rise(frame, fps, 14);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ ...a, display: "flex", alignItems: "center", gap: 18, marginBottom: 28 }}>
        <LogoMark size={56} />
        <div style={{ fontFamily: fontSerif, fontSize: 84, color: brand.text, letterSpacing: "-0.03em" }}>Meridian</div>
      </div>
      <div
        style={{
          ...b,
          fontFamily: fontSans,
          fontSize: 26,
          color: brand.muted,
          maxWidth: 820,
          textAlign: "center",
          lineHeight: 1.45,
          padding: "0 40px",
        }}
      >
        {sentences.open}
      </div>
    </AbsoluteFill>
  );
}

/** 90–240 · Claim firm */
function SceneClaim({ frame, fps }: { frame: number; fps: number }) {
  const firmText = typed(FIRM, frame, 18, 0.7);
  const mandateText = typed(MANDATE, frame, 55, 0.75);
  const showBtn = frame > 110;
  const caretOn = Math.floor(frame / 8) % 2 === 0;
  const cx = interpolate(frame, [0, 20, 50, 100, 125], [900, 780, 780, 780, 860], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, 20, 50, 100, 125], [700, 420, 500, 500, 610], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          ...rise(frame, fps, 2),
          width: 640,
          background: brand.surface,
          border: `1px solid ${brand.border}`,
          borderRadius: 12,
          padding: "36px 40px",
          boxShadow: "0 28px 56px rgba(15,23,42,0.12)",
        }}
      >
        <div style={{ fontFamily: fontSans, fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: brand.accent, marginBottom: 10 }}>
          Venture fund
        </div>
        <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 26, color: brand.text, marginBottom: 6 }}>Who&apos;s investing?</div>
        <div style={{ fontFamily: fontSans, fontSize: 14, color: brand.muted, marginBottom: 22 }}>Name the firm and the mandate.</div>
        <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginBottom: 6 }}>Firm</div>
        <div
          style={{
            border: `1px solid ${brand.borderStrong}`,
            borderRadius: 8,
            padding: "12px 14px",
            marginBottom: 14,
            fontFamily: fontSans,
            fontSize: 16,
            fontWeight: 600,
            color: brand.text,
            minHeight: 46,
          }}
        >
          {firmText}
          {frame < 55 && caretOn ? <span style={{ color: brand.accent }}>|</span> : null}
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginBottom: 6 }}>Mandate</div>
        <div
          style={{
            border: `1px solid ${brand.border}`,
            borderRadius: 8,
            padding: "12px 14px",
            marginBottom: 20,
            fontFamily: fontSans,
            fontSize: 14,
            color: brand.muted,
            background: brand.surface2,
            minHeight: 48,
          }}
        >
          {mandateText}
          {frame >= 55 && frame < 110 && caretOn ? <span style={{ color: brand.accent }}>|</span> : null}
        </div>
        <div
          style={{
            opacity: showBtn ? 1 : 0.45,
            fontFamily: fontSans,
            fontWeight: 600,
            fontSize: 15,
            color: "#fff",
            background: brand.accent,
            borderRadius: 8,
            padding: "13px 16px",
            textAlign: "center",
            transform: frame >= 125 && frame < 131 ? "scale(0.98)" : "scale(1)",
          }}
        >
          Enter workspace
        </div>
      </div>
      <Caption text={sentences.claim} frame={frame} fps={fps} delay={8} />
      <Cursor x={cx} y={cy} frame={frame} clickAt={125} />
    </AbsoluteFill>
  );
}

/** 240–450 · Coverage + agent jobs */
function SceneCoverage({ frame, fps }: { frame: number; fps: number }) {
  const chips = ["Incubator cohort", "Grant", "Campus scout", "Registry"];
  const jobIndex = Math.min(JOBS.length - 1, Math.floor(frame / 28));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="coverage" title="Coverage" subtitle="Multi-source graph">
        <div style={{ padding: 28 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
            {chips.map((chip, i) => {
              const on = frame > 12 + i * 10;
              return (
                <div
                  key={chip}
                  style={{
                    opacity: on ? 1 : 0,
                    transform: `translateY(${on ? 0 : 8}px)`,
                    fontFamily: fontSans,
                    fontSize: 13,
                    fontWeight: 500,
                    color: brand.accent,
                    background: brand.accentSoft,
                    border: `1px solid ${brand.accentLine}`,
                    borderRadius: 999,
                    padding: "7px 14px",
                  }}
                >
                  {chip}
                </div>
              );
            })}
          </div>
          <div
            style={{
              ...rise(frame, fps, 8),
              background: brand.surface,
              border: `1px solid ${brand.border}`,
              borderRadius: 10,
              padding: "18px 20px",
              width: 560,
            }}
          >
            <div style={{ fontFamily: fontSans, fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: brand.muted2, marginBottom: 12 }}>
              Coverage running
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {JOBS.map((job, i) => {
                const done = i < jobIndex;
                const active = i === jobIndex;
                return (
                  <div
                    key={job}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontFamily: fontMono,
                      fontSize: 13,
                      color: done || active ? brand.text : brand.muted2,
                    }}
                  >
                    <span style={{ color: done ? brand.accent : active ? brand.text : brand.muted2, width: 14 }}>
                      {done ? "✓" : active ? "…" : "·"}
                    </span>
                    {job}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
            {[
              { label: "Company records", value: 498 },
              { label: "Index checked", value: 78 },
              { label: "Sources registered", value: 187 },
            ].map((stat, i) => {
              const t = clamp01((frame - 40 - i * 8) / 40);
              const value = Math.round(stat.value * t);
              return (
                <div
                  key={stat.label}
                  style={{
                    ...rise(frame, fps, 20 + i * 4),
                    background: brand.surface,
                    border: `1px solid ${brand.border}`,
                    borderRadius: 10,
                    padding: "16px 18px",
                    minWidth: 160,
                  }}
                >
                  <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2 }}>{stat.label}</div>
                  <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 28, color: brand.text, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
                    {value}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AppShell>
      <Caption text={sentences.coverage} frame={frame} fps={fps} delay={6} />
    </AbsoluteFill>
  );
}

/** 450–720 · Deal Flow */
function SceneFlow({ frame, fps }: { frame: number; fps: number }) {
  const filter = frame < 40 ? "all" : frame < 70 ? "community" : "all";
  const hover = frame > 90;
  const briefClick = frame >= 200 && frame < 206;
  const scrollY = interpolate(frame, [50, 120], [0, -36], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = interpolate(frame, [0, 30, 55, 90, 200], [980, 620, 780, 700, 1280], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, 30, 55, 90, 200], [220, 200, 200, 320, 330], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="flow" title="Deal Flow" subtitle={`${FIRM} · 12`}>
        <div style={{ padding: "16px 22px 22px" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            {["All sources", "Community only"].map((label) => {
              const on =
                (label.startsWith("All") && filter === "all") ||
                (label.startsWith("Community") && filter === "community");
              return (
                <div
                  key={label}
                  style={{
                    fontFamily: fontSans,
                    fontSize: 12,
                    fontWeight: 500,
                    padding: "6px 12px",
                    borderRadius: 6,
                    background: on ? brand.surface3 : brand.surface,
                    border: `1px solid ${on ? brand.borderStrong : brand.border}`,
                    color: brand.text,
                  }}
                >
                  {label}
                </div>
              );
            })}
            <div style={{ marginLeft: "auto", fontFamily: fontSans, fontSize: 12, color: brand.muted }}>Export CSV</div>
          </div>
          <div
            style={{
              background: brand.surface,
              border: `1px solid ${brand.border}`,
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2.2fr 0.5fr 0.7fr 1fr 1.1fr 0.8fr",
                padding: "10px 16px",
                borderBottom: `1px solid ${brand.border}`,
                background: brand.surface2,
                fontFamily: fontSans,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: brand.muted2,
              }}
            >
              <span>Company</span>
              <span>Fit</span>
              <span>Stage</span>
              <span>Geo</span>
              <span>Source</span>
              <span style={{ textAlign: "right" }}>Actions</span>
            </div>
            <div style={{ transform: `translateY(${scrollY}px)` }}>
              {FLOW_ROWS.map((row, i) => {
                const appear = rise(frame, fps, 8 + i * 5);
                const isHover = hover && i === 0;
                return (
                  <div
                    key={row.name}
                    style={{
                      ...appear,
                      display: "grid",
                      gridTemplateColumns: "2.2fr 0.5fr 0.7fr 1fr 1.1fr 0.8fr",
                      padding: "12px 16px",
                      borderBottom: `1px solid ${brand.border}`,
                      alignItems: "center",
                      background: isHover ? "#f8faf9" : brand.surface,
                      boxShadow: isHover ? `inset 3px 0 0 ${brand.accent}` : undefined,
                    }}
                  >
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: "#eef2f0",
                          color: brand.accent,
                          fontFamily: fontSans,
                          fontWeight: 600,
                          fontSize: 12,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginTop: 2,
                        }}
                      >
                        {row.name[0]}
                      </div>
                      <div>
                        <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 14, color: brand.text }}>{row.name}</div>
                        <div style={{ fontFamily: fontMono, fontSize: 11, color: brand.muted2 }}>{row.domain}</div>
                        <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginTop: 2 }}>{row.meta}</div>
                      </div>
                    </div>
                    <div style={{ fontFamily: fontMono, fontSize: 13, color: brand.muted }}>{row.fit}</div>
                    <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted }}>{row.stage}</div>
                    <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted }}>{row.geo}</div>
                    <div>
                      <span
                        style={{
                          fontFamily: fontSans,
                          fontSize: 11,
                          color: brand.muted,
                          border: `1px solid ${brand.border}`,
                          borderRadius: 4,
                          padding: "2px 7px",
                        }}
                      >
                        {row.source}
                      </span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span
                        style={{
                          display: "inline-block",
                          fontFamily: fontSans,
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#fff",
                          background: brand.accent,
                          borderRadius: 6,
                          padding: "5px 10px",
                          transform: briefClick && i === 0 ? "scale(0.96)" : "scale(1)",
                        }}
                      >
                        Brief
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AppShell>
      <Caption text={sentences.flow} frame={frame} fps={fps} delay={4} />
      <Cursor x={cx} y={cy} frame={frame} clickAt={200} />
    </AbsoluteFill>
  );
}

/** 720–960 · Brief → memo */
function SceneBrief({ frame, fps }: { frame: number; fps: number }) {
  const urlText = typed(URL, frame, 10, 0.8);
  const generating = frame > 55;
  const done = frame > 130;
  const steps = [
    { id: "scrape", label: "Scrape", at: 60 },
    { id: "research", label: "Research", at: 85 },
    { id: "generate", label: "Generate", at: 115 },
  ];
  const progress = interpolate(frame, [55, 130], [8, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = interpolate(frame, [0, 20, 50], [860, 860, 860], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, 20, 50], [480, 420, 560], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active={done ? "library" : "brief"} title={done ? "Brief" : "Brief"} subtitle="Company → fund-native memo">
        <div style={{ padding: 28, display: "flex", justifyContent: "center" }}>
          {!done ? (
            <div
              style={{
                ...rise(frame, fps, 2),
                width: 520,
                background: brand.surface,
                border: `1px solid ${brand.border}`,
                borderRadius: 12,
                padding: "24px 26px",
                boxShadow: "0 12px 28px rgba(15,23,42,0.06)",
              }}
            >
              <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 15, color: brand.text, marginBottom: 4 }}>Company URL</div>
              <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted, marginBottom: 14 }}>
                Paste a domain — Meridian builds a fund-native brief against your mandate.
              </div>
              <div
                style={{
                  border: `1px solid ${brand.borderStrong}`,
                  borderRadius: 8,
                  padding: "11px 12px",
                  fontFamily: fontMono,
                  fontSize: 14,
                  color: brand.text,
                  marginBottom: 14,
                  minHeight: 42,
                }}
              >
                {urlText}
                {frame < 45 && Math.floor(frame / 8) % 2 === 0 ? <span style={{ color: brand.accent }}>|</span> : null}
              </div>
              {!generating ? (
                <div
                  style={{
                    fontFamily: fontSans,
                    fontWeight: 600,
                    fontSize: 14,
                    color: "#fff",
                    background: brand.accent,
                    borderRadius: 8,
                    padding: "12px 14px",
                    textAlign: "center",
                    opacity: frame > 48 ? 1 : 0.5,
                    transform: frame >= 50 && frame < 56 ? "scale(0.98)" : "scale(1)",
                  }}
                >
                  Generate brief
                </div>
              ) : (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontFamily: fontSans, fontSize: 13, fontWeight: 500 }}>Building fund-native brief</span>
                    <span style={{ fontFamily: fontMono, fontSize: 11, color: brand.muted }}>{Math.round(progress / 4)}s</span>
                  </div>
                  <div style={{ height: 4, background: brand.surface3, borderRadius: 99, overflow: "hidden", marginBottom: 14 }}>
                    <div style={{ width: `${progress}%`, height: "100%", background: brand.accent }} />
                  </div>
                  {steps.map((s) => {
                    const status = frame >= s.at + 20 ? "done" : frame >= s.at ? "active" : "pending";
                    return (
                      <div key={s.id} style={{ display: "flex", gap: 8, fontFamily: fontMono, fontSize: 12, color: status === "pending" ? brand.muted2 : brand.text, marginBottom: 6 }}>
                        <span style={{ color: status === "done" ? brand.accent : brand.text, width: 12 }}>
                          {status === "done" ? "✓" : status === "active" ? "…" : "·"}
                        </span>
                        {s.label}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                ...rise(frame - 130, fps, 0),
                width: 640,
                background: brand.surface,
                border: `1px solid ${brand.border}`,
                borderRadius: 8,
                padding: "32px 36px",
                boxShadow: "0 20px 40px rgba(15,23,42,0.1)",
              }}
            >
              <div style={{ fontFamily: fontSans, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: brand.muted2, marginBottom: 14 }}>
                Brief · {FIRM}
              </div>
              <div style={{ fontFamily: fontSans, fontWeight: 700, fontSize: 30, color: brand.text, marginBottom: 6 }}>Canopy</div>
              <div style={{ fontFamily: fontMono, fontSize: 13, color: brand.muted, marginBottom: 20 }}>{URL} · Velocity cohort · dated provenance</div>
              <div
                style={{
                  fontFamily: fontSans,
                  fontSize: 15,
                  lineHeight: 1.5,
                  color: brand.text,
                  background: brand.accentSoft,
                  borderLeft: `3px solid ${brand.accent}`,
                  padding: "14px 16px",
                  marginBottom: 18,
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 6 }}>Why Meridian Ventures should care</div>
                Campus-native B2B infrastructure with a Waterloo cohort trail and a check size that fits a pre-seed mandate.
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 13, color: "#fff", background: brand.accent, borderRadius: 6, padding: "8px 14px" }}>
                  Pursue
                </div>
                <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted, border: `1px solid ${brand.border}`, borderRadius: 6, padding: "8px 14px" }}>
                  Pass
                </div>
              </div>
            </div>
          )}
        </div>
      </AppShell>
      <Caption text={sentences.brief} frame={frame} fps={fps} delay={4} />
      {!done && <Cursor x={cx} y={cy} frame={frame} clickAt={50} />}
    </AbsoluteFill>
  );
}

/** 960–1080 · Stack flash */
function SceneStack({ frame, fps }: { frame: number; fps: number }) {
  const panel = frame < 40 ? 0 : frame < 80 ? 1 : 2;
  const titles = ["Library", "Coverage", "Deal Flow"] as const;
  const activeIds = ["library", "coverage", "flow"] as const;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active={activeIds[panel]} title={titles[panel]} subtitle={FIRM}>
        <div style={{ padding: 28 }}>
          {panel === 0 && (
            <div style={{ ...rise(frame, fps, 2), background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, overflow: "hidden" }}>
              {["Canopy", "Gasner HealthTech", "Justmeds"].map((name, i) => (
                <div key={name} style={{ display: "flex", justifyContent: "space-between", padding: "14px 18px", borderBottom: `1px solid ${brand.border}` }}>
                  <span style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 14 }}>{name}</span>
                  <span style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted, border: `1px solid ${brand.border}`, borderRadius: 4, padding: "2px 8px" }}>
                    {i === 0 ? "Review" : "Pursue"}
                  </span>
                </div>
              ))}
            </div>
          )}
          {panel === 1 && (
            <div style={{ display: "flex", gap: 14 }}>
              {[
                { label: "Company records", value: "498" },
                { label: "Index checked", value: "78" },
                { label: "Verified misses", value: "50" },
              ].map((s, i) => (
                <div key={s.label} style={{ ...rise(frame - 40, fps, i * 3), flex: 1, background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, padding: 20 }}>
                  <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2 }}>{s.label}</div>
                  <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 32, marginTop: 6 }}>{s.value}</div>
                </div>
              ))}
            </div>
          )}
          {panel === 2 && (
            <div style={{ ...rise(frame - 80, fps, 2), width: 280, background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, padding: 14, boxShadow: "0 16px 32px rgba(15,23,42,0.1)" }}>
              <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 14, marginBottom: 4 }}>12 to review</div>
              <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted, marginBottom: 12 }}>Digest · {FIRM}</div>
              <div style={{ fontFamily: fontSans, fontSize: 13, padding: "8px 10px", borderRadius: 6, background: brand.surface2, marginBottom: 6 }}>Copy digest</div>
              <div style={{ fontFamily: fontSans, fontSize: 13, padding: "8px 10px", borderRadius: 6 }}>Email digest</div>
              <div style={{ marginTop: 12, fontFamily: fontSans, fontSize: 12, color: brand.accent, fontWeight: 600 }}>Export CSV</div>
            </div>
          )}
        </div>
      </AppShell>
      <Caption text={sentences.stack} frame={frame} fps={fps} delay={2} />
    </AbsoluteFill>
  );
}

/** 1080–1200 · Vision endcard */
function SceneVision({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 4);
  const b = rise(frame, fps, 16);
  const c = rise(frame, fps, 32);
  const d = rise(frame, fps, 48);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 160px" }}>
      <div style={{ ...a, display: "flex", alignItems: "center", gap: 14, marginBottom: 36 }}>
        <LogoMark size={44} />
        <div style={{ fontFamily: fontSerif, fontSize: 48, color: brand.text, letterSpacing: "-0.03em" }}>Meridian</div>
      </div>
      <div style={{ ...b, fontFamily: fontSans, fontSize: 24, color: brand.text, lineHeight: 1.5, maxWidth: 920, textAlign: "center", marginBottom: 18 }}>
        {sentences.vision1}
      </div>
      <div style={{ ...c, fontFamily: fontSans, fontSize: 20, color: brand.muted, lineHeight: 1.55, maxWidth: 900, textAlign: "center", marginBottom: 18 }}>
        {sentences.vision2}
      </div>
      <div style={{ ...d, fontFamily: fontSans, fontSize: 18, fontWeight: 500, color: brand.accent, lineHeight: 1.5, maxWidth: 820, textAlign: "center" }}>
        {sentences.vision3}
      </div>
    </AbsoluteFill>
  );
}

export const InvestorCut: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 40s @ 30fps = 1200
  // 0–90 open · 90–240 claim · 240–450 coverage · 450–720 flow · 720–960 brief · 960–1080 stack · 1080–1200 vision
  const scenes: { start: number; end: number; el: React.ReactNode }[] = [
    { start: 0, end: 90, el: <SceneOpen frame={frame} fps={fps} /> },
    { start: 90, end: 240, el: <SceneClaim frame={frame - 90} fps={fps} /> },
    { start: 240, end: 450, el: <SceneCoverage frame={frame - 240} fps={fps} /> },
    { start: 450, end: 720, el: <SceneFlow frame={frame - 450} fps={fps} /> },
    { start: 720, end: 960, el: <SceneBrief frame={frame - 720} fps={fps} /> },
    { start: 960, end: 1080, el: <SceneStack frame={frame - 960} fps={fps} /> },
    { start: 1080, end: 1200, el: <SceneVision frame={frame - 1080} fps={fps} /> },
  ];

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #e8eaef 0%, ${brand.bg} 40%, ${brand.bg} 100%)` }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 70% 45% at 72% 0%, rgba(26, 69, 55, 0.07), transparent 55%)",
        }}
      />
      {scenes.map((s, i) => {
        const local = frame - s.start;
        const len = s.end - s.start;
        const opacity = interpolate(local, [0, 8, len - 10, len], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (frame < s.start - 2 || frame > s.end + 2) return null;
        return (
          <AbsoluteFill key={i} style={{ opacity }}>
            {s.el}
          </AbsoluteFill>
        );
      })}
      <Grain />
    </AbsoluteFill>
  );
};
