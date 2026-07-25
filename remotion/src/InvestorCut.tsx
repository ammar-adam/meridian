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
  MEMO_SECTIONS,
  URL,
  sentences,
} from "./investor-copy";

export const INVESTOR_FPS = 30;
export const INVESTOR_WIDTH = 1920;
export const INVESTOR_HEIGHT = 1080;
/** 45 seconds — denser cut with memo + thesis + graph */
export const INVESTOR_DURATION = INVESTOR_FPS * 45;

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function rise(frame: number, fps: number, delay = 0) {
  const t = spring({
    frame: frame - delay,
    fps,
    config: { damping: 180, stiffness: 160, mass: 0.7 },
  });
  return {
    opacity: interpolate(t, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    transform: `translateY(${interpolate(t, [0, 1], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
  };
}

function typed(text: string, frame: number, start: number, charsPerFrame = 0.9) {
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
        left: 48,
        right: 48,
        bottom: 36,
        fontFamily: fontSans,
        fontSize: 30,
        fontWeight: 600,
        lineHeight: 1.4,
        color: brand.text,
        background: "rgba(255,255,255,0.96)",
        border: `1px solid ${brand.border}`,
        borderRadius: 12,
        padding: "20px 28px",
        boxShadow: "0 16px 40px rgba(15,23,42,0.12)",
        maxWidth: 1280,
        zIndex: 40,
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
  const clicking = clickAt != null && frame >= clickAt && frame < clickAt + 5;
  const scale = clicking ? 0.85 : 1;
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
    { id: "brief", label: "Brief" },
    { id: "library", label: "Library" },
    { id: "thesis", label: "Thesis" },
    { id: "coverage", label: "Coverage" },
  ];
  return (
    <div
      style={{
        width: 1520,
        height: 800,
        borderRadius: 14,
        overflow: "hidden",
        border: `1px solid ${brand.border}`,
        boxShadow: "0 28px 56px rgba(15,23,42,0.14)",
        display: "flex",
        background: brand.bg,
        marginBottom: 72,
      }}
    >
      <div
        style={{
          width: 210,
          background: brand.sidebar,
          color: brand.sidebarText,
          padding: "16px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px" }}>
          <LogoMark size={24} />
          <span style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 14, color: "#fff" }}>Meridian</span>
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
                  height: 32,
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
            height: 48,
            borderBottom: `1px solid ${brand.border}`,
            background: brand.bg,
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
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

/** Mini animated network graph */
function NetworkGraph({ frame, width = 520, height = 280 }: { frame: number; width?: number; height?: number }) {
  const nodes = [
    { id: "c1", x: 120, y: 140, label: "Canopy", kind: "co" },
    { id: "c2", x: 280, y: 80, label: "Gasner", kind: "co" },
    { id: "c3", x: 400, y: 160, label: "Appfi", kind: "co" },
    { id: "p1", x: 80, y: 60, label: "Afraz", kind: "person" },
    { id: "p2", x: 200, y: 220, label: "Leon", kind: "person" },
    { id: "s1", x: 340, y: 230, label: "Velocity", kind: "source" },
    { id: "s2", x: 460, y: 70, label: "Grant", kind: "source" },
  ];
  const edges: [number, number][] = [
    [0, 3], [0, 4], [0, 5], [1, 5], [2, 6], [1, 2], [3, 4],
  ];
  const appear = (i: number) => clamp01((frame - i * 6) / 12);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {edges.map(([a, b], i) => {
        const na = nodes[a];
        const nb = nodes[b];
        const o = Math.min(appear(a), appear(b));
        return (
          <line
            key={i}
            x1={na.x}
            y1={na.y}
            x2={nb.x}
            y2={nb.y}
            stroke={`rgba(26,69,55,${0.25 * o})`}
            strokeWidth={2}
          />
        );
      })}
      {nodes.map((n, i) => {
        const o = appear(i);
        const pulse = 1 + 0.04 * Math.sin((frame + i * 7) / 8);
        const fill = n.kind === "co" ? brand.accent : n.kind === "person" ? "#3f4a5a" : "#8b93a7";
        return (
          <g key={n.id} opacity={o} transform={`translate(${n.x},${n.y}) scale(${pulse})`}>
            <circle r={n.kind === "co" ? 16 : 12} fill={fill} />
            <text
              y={32}
              textAnchor="middle"
              fill={brand.text}
              style={{ fontFamily: fontSans, fontSize: 12, fontWeight: 500 }}
            >
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Growth bars / coverage chart */
function GrowthChart({ frame }: { frame: number }) {
  const bars = [
    { label: "Incubators", target: 86 },
    { label: "Grants", target: 62 },
    { label: "Campus", target: 74 },
    { label: "Registry", target: 48 },
  ];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 160 }}>
      {bars.map((b, i) => {
        const h = interpolate(frame, [8 + i * 6, 40 + i * 6], [0, b.target], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div key={b.label} style={{ width: 72, textAlign: "center" }}>
            <div
              style={{
                height: h,
                background: brand.accent,
                borderRadius: "6px 6px 2px 2px",
                opacity: 0.85,
              }}
            />
            <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginTop: 8 }}>{b.label}</div>
          </div>
        );
      })}
    </div>
  );
}

function SceneOpen({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 2);
  const b = rise(frame, fps, 8);
  const scale = interpolate(frame, [0, 50], [0.98, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ ...a, transform: `${a.transform} scale(${scale})`, display: "flex", alignItems: "center", gap: 18, marginBottom: 24 }}>
        <LogoMark size={56} />
        <div style={{ fontFamily: fontSerif, fontSize: 84, color: brand.text, letterSpacing: "-0.03em" }}>Meridian</div>
      </div>
      <div
        style={{
          ...b,
          fontFamily: fontSans,
          fontSize: 28,
          color: brand.muted,
          maxWidth: 900,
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

function SceneClaim({ frame, fps }: { frame: number; fps: number }) {
  const firmText = typed(FIRM, frame, 8, 1.1);
  const mandateText = typed(MANDATE, frame, 32, 1.2);
  const showBtn = frame > 70;
  const caretOn = Math.floor(frame / 6) % 2 === 0;
  const cx = interpolate(frame, [0, 12, 35, 70, 85], [900, 780, 780, 780, 860], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, 12, 35, 70, 85], [640, 400, 480, 480, 580], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          ...rise(frame, fps, 1),
          width: 640,
          background: brand.surface,
          border: `1px solid ${brand.border}`,
          borderRadius: 12,
          padding: "32px 36px",
          boxShadow: "0 28px 56px rgba(15,23,42,0.12)",
          marginBottom: 80,
        }}
      >
        <div style={{ fontFamily: fontSans, fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: brand.accent, marginBottom: 8 }}>
          Venture fund
        </div>
        <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 26, color: brand.text, marginBottom: 18 }}>Who&apos;s investing?</div>
        <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginBottom: 6 }}>Firm</div>
        <div style={{ border: `1px solid ${brand.borderStrong}`, borderRadius: 8, padding: "12px 14px", marginBottom: 12, fontFamily: fontSans, fontSize: 16, fontWeight: 600, minHeight: 44 }}>
          {firmText}
          {frame < 32 && caretOn ? <span style={{ color: brand.accent }}>|</span> : null}
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginBottom: 6 }}>Mandate</div>
        <div style={{ border: `1px solid ${brand.border}`, borderRadius: 8, padding: "12px 14px", marginBottom: 18, fontFamily: fontSans, fontSize: 14, color: brand.muted, background: brand.surface2, minHeight: 46 }}>
          {mandateText}
          {frame >= 32 && frame < 70 && caretOn ? <span style={{ color: brand.accent }}>|</span> : null}
        </div>
        <div
          style={{
            opacity: showBtn ? 1 : 0.4,
            fontFamily: fontSans,
            fontWeight: 600,
            fontSize: 15,
            color: "#fff",
            background: brand.accent,
            borderRadius: 8,
            padding: "12px 16px",
            textAlign: "center",
            transform: frame >= 85 && frame < 90 ? "scale(0.97)" : "scale(1)",
          }}
        >
          Enter workspace
        </div>
      </div>
      <Caption text={sentences.claim} frame={frame} fps={fps} delay={4} />
      <Cursor x={cx} y={cy} frame={frame} clickAt={85} />
    </AbsoluteFill>
  );
}

function SceneCoverage({ frame, fps }: { frame: number; fps: number }) {
  const chips = ["Incubator cohort", "Grant", "Campus scout", "Registry"];
  const jobIndex = Math.min(JOBS.length - 1, Math.floor(frame / 16));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="coverage" title="Coverage" subtitle="Multi-source graph">
        <div style={{ padding: 24, display: "flex", gap: 28 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {chips.map((chip, i) => {
                const on = frame > 6 + i * 6;
                return (
                  <div
                    key={chip}
                    style={{
                      opacity: on ? 1 : 0,
                      transform: `translateY(${on ? 0 : 6}px)`,
                      fontFamily: fontSans,
                      fontSize: 13,
                      fontWeight: 500,
                      color: brand.accent,
                      background: brand.accentSoft,
                      border: `1px solid ${brand.accentLine}`,
                      borderRadius: 999,
                      padding: "6px 12px",
                    }}
                  >
                    {chip}
                  </div>
                );
              })}
            </div>
            <div style={{ ...rise(frame, fps, 4), background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, padding: "16px 18px" }}>
              <div style={{ fontFamily: fontSans, fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: brand.muted2, marginBottom: 10 }}>
                Coverage running
              </div>
              {JOBS.map((job, i) => {
                const done = i < jobIndex;
                const active = i === jobIndex;
                return (
                  <div key={job} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: fontMono, fontSize: 13, color: done || active ? brand.text : brand.muted2, marginBottom: 7 }}>
                    <span style={{ color: done ? brand.accent : active ? brand.text : brand.muted2, width: 14 }}>
                      {done ? "✓" : active ? "…" : "·"}
                    </span>
                    {job}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ ...rise(frame, fps, 10), background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, padding: "18px 20px", width: 360 }}>
            <div style={{ fontFamily: fontSans, fontSize: 13, fontWeight: 600, marginBottom: 12, color: brand.text }}>Source density</div>
            <GrowthChart frame={frame} />
          </div>
        </div>
      </AppShell>
      <Caption text={sentences.coverage} frame={frame} fps={fps} delay={3} />
    </AbsoluteFill>
  );
}

function SceneFlow({ frame, fps }: { frame: number; fps: number }) {
  const filter = frame < 24 ? "all" : frame < 42 ? "community" : "all";
  const hover = frame > 50;
  const briefClick = frame >= 110 && frame < 116;
  const scrollY = interpolate(frame, [30, 70], [0, -28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = interpolate(frame, [0, 18, 35, 55, 110], [980, 620, 780, 700, 1280], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, 18, 35, 55, 110], [200, 185, 185, 300, 310], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="flow" title="Deal Flow" subtitle={`${FIRM} · 12`}>
        <div style={{ padding: "14px 20px 20px" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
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
          <div style={{ background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, overflow: "hidden" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2.2fr 0.5fr 0.7fr 1fr 1.1fr 0.8fr",
                padding: "9px 14px",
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
                const appear = rise(frame, fps, 4 + i * 3);
                const isHover = hover && i === 0;
                return (
                  <div
                    key={row.name}
                    style={{
                      ...appear,
                      display: "grid",
                      gridTemplateColumns: "2.2fr 0.5fr 0.7fr 1fr 1.1fr 0.8fr",
                      padding: "11px 14px",
                      borderBottom: `1px solid ${brand.border}`,
                      alignItems: "center",
                      background: isHover ? "#f8faf9" : brand.surface,
                      boxShadow: isHover ? `inset 3px 0 0 ${brand.accent}` : undefined,
                    }}
                  >
                    <div style={{ display: "flex", gap: 10 }}>
                      <div style={{ width: 26, height: 26, borderRadius: 6, background: "#eef2f0", color: brand.accent, fontFamily: fontSans, fontWeight: 600, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {row.name[0]}
                      </div>
                      <div>
                        <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 14 }}>{row.name}</div>
                        <div style={{ fontFamily: fontMono, fontSize: 11, color: brand.muted2 }}>{row.domain}</div>
                      </div>
                    </div>
                    <div style={{ fontFamily: fontMono, fontSize: 13, color: brand.muted }}>{row.fit}</div>
                    <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted }}>{row.stage}</div>
                    <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted }}>{row.geo}</div>
                    <div>
                      <span style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted, border: `1px solid ${brand.border}`, borderRadius: 4, padding: "2px 7px" }}>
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
      <Caption text={sentences.flow} frame={frame} fps={fps} delay={2} />
      <Cursor x={cx} y={cy} frame={frame} clickAt={110} />
    </AbsoluteFill>
  );
}

/** Memo creation — the money shot */
function SceneMemo({ frame, fps }: { frame: number; fps: number }) {
  const phase = frame < 50 ? "url" : frame < 120 ? "pipeline" : "memo";
  const urlText = typed(URL, frame, 6, 1.3);
  const progress = interpolate(frame, [50, 115], [10, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steps = [
    { label: "Scrape", at: 55 },
    { label: "Research", at: 75 },
    { label: "Generate", at: 95 },
  ];
  const sectionsVisible = Math.min(
    MEMO_SECTIONS.length,
    Math.max(0, Math.floor((frame - 125) / 28)),
  );
  const cx = interpolate(frame, [0, 15, 40], [860, 860, 860], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, 15, 40], [430, 390, 520], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="brief" title="Brief" subtitle="Building a forwardable memo">
        <div style={{ padding: 20, display: "flex", justifyContent: "center", gap: 20 }}>
          {phase !== "memo" && (
            <div
              style={{
                ...rise(frame, fps, 1),
                width: 480,
                background: brand.surface,
                border: `1px solid ${brand.border}`,
                borderRadius: 12,
                padding: "22px 24px",
              }}
            >
              <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 15, marginBottom: 10 }}>Company URL</div>
              <div style={{ border: `1px solid ${brand.borderStrong}`, borderRadius: 8, padding: "11px 12px", fontFamily: fontMono, fontSize: 14, marginBottom: 14, minHeight: 42 }}>
                {urlText}
                {frame < 40 && Math.floor(frame / 6) % 2 === 0 ? <span style={{ color: brand.accent }}>|</span> : null}
              </div>
              {phase === "url" ? (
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
                    opacity: frame > 35 ? 1 : 0.45,
                    transform: frame >= 40 && frame < 46 ? "scale(0.97)" : "scale(1)",
                  }}
                >
                  Generate brief
                </div>
              ) : (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontFamily: fontSans, fontSize: 13, fontWeight: 500 }}>Building fund-native memo</span>
                    <span style={{ fontFamily: fontMono, fontSize: 11, color: brand.muted }}>{Math.round(progress / 5)}s</span>
                  </div>
                  <div style={{ height: 5, background: brand.surface3, borderRadius: 99, overflow: "hidden", marginBottom: 14 }}>
                    <div style={{ width: `${progress}%`, height: "100%", background: brand.accent }} />
                  </div>
                  {steps.map((s) => {
                    const status = frame >= s.at + 16 ? "done" : frame >= s.at ? "active" : "pending";
                    return (
                      <div key={s.label} style={{ display: "flex", gap: 8, fontFamily: fontMono, fontSize: 13, color: status === "pending" ? brand.muted2 : brand.text, marginBottom: 7 }}>
                        <span style={{ color: status === "done" ? brand.accent : brand.text, width: 14 }}>
                          {status === "done" ? "✓" : status === "active" ? "…" : "·"}
                        </span>
                        {s.label}
                      </div>
                    );
                  })}
                  <div style={{ marginTop: 14, fontFamily: fontSans, fontSize: 12, color: brand.muted }}>
                    Drafting thesis band against {FIRM}&apos;s mandate…
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === "memo" && (
            <div
              style={{
                ...rise(frame - 120, fps, 0),
                width: 720,
                maxHeight: 620,
                background: brand.surface,
                border: `1px solid ${brand.border}`,
                borderRadius: 8,
                padding: "28px 32px",
                boxShadow: "0 20px 40px rgba(15,23,42,0.1)",
                overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontFamily: fontSans, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: brand.muted2 }}>
                  Memo · {FIRM}
                </div>
                <div style={{ fontFamily: fontMono, fontSize: 11, color: brand.accent, background: brand.accentSoft, border: `1px solid ${brand.accentLine}`, borderRadius: 4, padding: "2px 8px" }}>
                  Ready to forward
                </div>
              </div>
              <div style={{ fontFamily: fontSans, fontWeight: 700, fontSize: 28, marginBottom: 4 }}>Canopy</div>
              <div style={{ fontFamily: fontMono, fontSize: 12, color: brand.muted, marginBottom: 16 }}>
                {URL} · Velocity cohort · dated provenance
              </div>
              {MEMO_SECTIONS.map((sec, i) => {
                const show = i < sectionsVisible || (i === 0 && frame > 122);
                const local = rise(frame - 120 - i * 28, fps, 0);
                if (!show && i > 0) return null;
                const isThesis = i === 0;
                return (
                  <div
                    key={sec.title}
                    style={{
                      ...local,
                      marginBottom: 12,
                      padding: isThesis ? "12px 14px" : "0",
                      background: isThesis ? brand.accentSoft : "transparent",
                      borderLeft: isThesis ? `3px solid ${brand.accent}` : undefined,
                    }}
                  >
                    <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: isThesis ? 15 : 13, color: brand.text, marginBottom: 4 }}>
                      {sec.title}
                    </div>
                    <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted, lineHeight: 1.45 }}>
                      {sec.body}
                    </div>
                  </div>
                );
              })}
              {frame > 230 && (
                <div style={{ ...rise(frame - 230, fps, 0), display: "flex", gap: 8, marginTop: 8 }}>
                  <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 13, color: "#fff", background: brand.accent, borderRadius: 6, padding: "8px 14px" }}>
                    Pursue
                  </div>
                  <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted, border: `1px solid ${brand.border}`, borderRadius: 6, padding: "8px 14px" }}>
                    Pass
                  </div>
                  <div style={{ marginLeft: "auto", fontFamily: fontSans, fontSize: 12, color: brand.accent, fontWeight: 600, alignSelf: "center" }}>
                    Copy / share with GP →
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </AppShell>
      <Caption text={sentences.memo} frame={frame} fps={fps} delay={2} />
      {phase === "url" && <Cursor x={cx} y={cy} frame={frame} clickAt={40} />}
    </AbsoluteFill>
  );
}

/** Thesis drift / tracking */
function SceneThesis({ frame, fps }: { frame: number; fps: number }) {
  const signals = Math.min(12, Math.floor(frame / 8));
  const pursue = Math.min(7, Math.floor(frame / 14));
  const pass = Math.min(5, Math.floor((frame - 10) / 16));
  const drift = interpolate(frame, [20, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const outcomes = [
    { company: "Canopy", outcome: "pursue", note: "Campus distribution fit" },
    { company: "Gasner HealthTech", outcome: "pursue", note: "Thesis: vertical SaaS" },
    { company: "Colver", outcome: "pass", note: "Too late-stage" },
    { company: "Eventist", outcome: "pass", note: "Geo mismatch" },
    { company: "Appfi", outcome: "pursue", note: "Grant + campus trail" },
  ];

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="thesis" title="Thesis" subtitle="Learning from pursue / pass">
        <div style={{ padding: 24, display: "flex", gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              {[
                { label: "Signals logged", value: signals },
                { label: "Pursue", value: Math.max(0, pursue) },
                { label: "Pass", value: Math.max(0, pass) },
              ].map((s, i) => (
                <div key={s.label} style={{ ...rise(frame, fps, i * 3), flex: 1, background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, padding: "14px 16px" }}>
                  <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2 }}>{s.label}</div>
                  <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 28, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ ...rise(frame, fps, 8), background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, overflow: "hidden" }}>
              {outcomes.map((o, i) => {
                const show = frame > 15 + i * 12;
                return (
                  <div
                    key={o.company}
                    style={{
                      opacity: show ? 1 : 0,
                      transform: `translateX(${show ? 0 : 12}px)`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 16px",
                      borderBottom: `1px solid ${brand.border}`,
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 14 }}>{o.company}</div>
                      <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2 }}>{o.note}</div>
                    </div>
                    <span
                      style={{
                        fontFamily: fontSans,
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: "capitalize",
                        color: o.outcome === "pursue" ? brand.accent : brand.muted,
                        background: o.outcome === "pursue" ? brand.accentSoft : brand.surface2,
                        border: `1px solid ${o.outcome === "pursue" ? brand.accentLine : brand.border}`,
                        borderRadius: 4,
                        padding: "3px 8px",
                      }}
                    >
                      {o.outcome}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ ...rise(frame, fps, 12), width: 340, background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 10, padding: "18px 20px" }}>
            <div style={{ fontFamily: fontSans, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Thesis drift</div>
            <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted, marginBottom: 14, lineHeight: 1.45 }}>
              Stated mandate vs learned emphasis from your reviews.
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginBottom: 6 }}>Campus / incubator weight</div>
              <div style={{ height: 8, background: brand.surface3, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${40 + drift * 35}%`, height: "100%", background: brand.accent }} />
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: fontSans, fontSize: 11, color: brand.muted2, marginBottom: 6 }}>Late-stage filter</div>
              <div style={{ height: 8, background: brand.surface3, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${25 + drift * 45}%`, height: "100%", background: brand.accent }} />
              </div>
            </div>
            <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.accent, background: brand.accentSoft, border: `1px solid ${brand.accentLine}`, borderRadius: 8, padding: "10px 12px", lineHeight: 1.4 }}>
              Next brief will weight campus distribution and demote late-stage noise.
            </div>
          </div>
        </div>
      </AppShell>
      <Caption text={sentences.thesis} frame={frame} fps={fps} delay={2} />
    </AbsoluteFill>
  );
}

function SceneGraph({ frame, fps }: { frame: number; fps: number }) {
  const records = Math.round(interpolate(frame, [0, 100], [320, 498], { extrapolateRight: "clamp" }));
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AppShell active="coverage" title="Company graph" subtitle="People · companies · sources">
        <div style={{ padding: 24, display: "flex", gap: 24, alignItems: "center" }}>
          <div style={{ ...rise(frame, fps, 2), background: brand.surface, border: `1px solid ${brand.border}`, borderRadius: 12, padding: "16px 20px" }}>
            <NetworkGraph frame={frame} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ ...rise(frame, fps, 6), marginBottom: 14 }}>
              <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2 }}>Company records</div>
              <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 42, fontVariantNumeric: "tabular-nums" }}>{records}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                "Founders linked to companies",
                "Incubator provenance attached",
                "Index checks dated and stored",
              ].map((line, i) => {
                const on = frame > 20 + i * 14;
                return (
                  <div
                    key={line}
                    style={{
                      opacity: on ? 1 : 0,
                      transform: `translateX(${on ? 0 : 10}px)`,
                      fontFamily: fontSans,
                      fontSize: 15,
                      color: brand.text,
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    <span style={{ color: brand.accent }}>✓</span>
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AppShell>
      <Caption text={sentences.graph} frame={frame} fps={fps} delay={2} />
    </AbsoluteFill>
  );
}

function SceneVision({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 2);
  const b = rise(frame, fps, 10);
  const c = rise(frame, fps, 22);
  const d = rise(frame, fps, 34);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 140px" }}>
      <div style={{ ...a, display: "flex", alignItems: "center", gap: 14, marginBottom: 32 }}>
        <LogoMark size={44} />
        <div style={{ fontFamily: fontSerif, fontSize: 48, color: brand.text, letterSpacing: "-0.03em" }}>Meridian</div>
      </div>
      <div style={{ ...b, fontFamily: fontSans, fontSize: 26, color: brand.text, lineHeight: 1.45, maxWidth: 960, textAlign: "center", marginBottom: 16 }}>
        {sentences.vision1}
      </div>
      <div style={{ ...c, fontFamily: fontSans, fontSize: 22, color: brand.muted, lineHeight: 1.5, maxWidth: 940, textAlign: "center", marginBottom: 16 }}>
        {sentences.vision2}
      </div>
      <div style={{ ...d, fontFamily: fontSans, fontSize: 20, fontWeight: 500, color: brand.accent, lineHeight: 1.45, maxWidth: 860, textAlign: "center" }}>
        {sentences.vision3}
      </div>
    </AbsoluteFill>
  );
}

export const InvestorCut: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 45s @ 30fps = 1350
  // open 0–60 · claim 60–165 · coverage 165–300 · flow 300–450
  // memo 450–750 · thesis 750–930 · graph 930–1110 · vision 1110–1350
  const scenes: { start: number; end: number; el: React.ReactNode }[] = [
    { start: 0, end: 60, el: <SceneOpen frame={frame} fps={fps} /> },
    { start: 60, end: 165, el: <SceneClaim frame={frame - 60} fps={fps} /> },
    { start: 165, end: 300, el: <SceneCoverage frame={frame - 165} fps={fps} /> },
    { start: 300, end: 450, el: <SceneFlow frame={frame - 300} fps={fps} /> },
    { start: 450, end: 750, el: <SceneMemo frame={frame - 450} fps={fps} /> },
    { start: 750, end: 930, el: <SceneThesis frame={frame - 750} fps={fps} /> },
    { start: 930, end: 1110, el: <SceneGraph frame={frame - 930} fps={fps} /> },
    { start: 1110, end: 1350, el: <SceneVision frame={frame - 1110} fps={fps} /> },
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
        const opacity = interpolate(local, [0, 6, len - 8, len], [0, 1, 1, 0], {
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
