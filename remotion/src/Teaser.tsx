import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand, copy } from "./brand";
import { fontMono, fontSans, fontSerif } from "./fonts";

function rise(frame: number, fps: number, delay = 0) {
  const t = spring({
    frame: frame - delay,
    fps,
    config: { damping: 200, stiffness: 120, mass: 0.8 },
  });
  return {
    opacity: interpolate(t, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    transform: `translateY(${interpolate(t, [0, 1], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
  };
}

function LogoMark({ size = 48 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.18),
        background: brand.accent,
        color: brand.accentOn,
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

function Super({ text }: { text: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        bottom: 56,
        fontFamily: fontSans,
        fontSize: 18,
        fontWeight: 600,
        letterSpacing: "0.04em",
        color: brand.text,
        background: "rgba(255,255,255,0.92)",
        border: `1px solid ${brand.border}`,
        borderRadius: 8,
        padding: "12px 18px",
      }}
    >
      {text}
    </div>
  );
}

function Grain() {
  return (
    <AbsoluteFill
      style={{
        opacity: 0.03,
        backgroundImage:
          'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
        pointerEvents: "none",
      }}
    />
  );
}

function SceneBrand({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 6);
  const b = rise(frame, fps, 18);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ ...a, display: "flex", alignItems: "center", gap: 20 }}>
        <LogoMark size={64} />
        <div style={{ fontFamily: fontSerif, fontSize: 92, color: brand.text, letterSpacing: "-0.03em", lineHeight: 1 }}>
          Meridian
        </div>
      </div>
      <div style={{ ...b, marginTop: 28, fontFamily: fontSans, fontSize: 20, color: brand.muted }}>
        {copy.eyebrow}
      </div>
      <Super text={copy.super1} />
    </AbsoluteFill>
  );
}

function SceneWelcome({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 4);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          ...a,
          width: 640,
          background: brand.surface,
          border: `1px solid ${brand.border}`,
          borderRadius: 12,
          padding: "40px 44px",
          boxShadow: "0 28px 56px rgba(15,23,42,0.10)",
        }}
      >
        <div style={{ fontFamily: fontSans, fontSize: 12, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: brand.accent, marginBottom: 12 }}>
          Sign in · staging
        </div>
        <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 28, color: brand.text, marginBottom: 8 }}>
          Who&apos;s investing?
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 15, color: brand.muted, marginBottom: 28, lineHeight: 1.5 }}>
          Name the firm. We match campus deal flow to the mandate.
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted2, marginBottom: 6 }}>Venture fund</div>
        <div
          style={{
            fontFamily: fontSans,
            fontWeight: 600,
            fontSize: 18,
            color: brand.text,
            border: `1px solid ${brand.borderStrong}`,
            borderRadius: 8,
            padding: "14px 16px",
            marginBottom: 14,
          }}
        >
          {copy.firm}
        </div>
        <div
          style={{
            fontFamily: fontSans,
            fontSize: 14,
            color: brand.muted,
            border: `1px solid ${brand.border}`,
            borderRadius: 8,
            padding: "14px 16px",
            marginBottom: 22,
            background: brand.surface2,
          }}
        >
          Pre-seed technical founders from university ecosystems
        </div>
        <div
          style={{
            fontFamily: fontSans,
            fontWeight: 600,
            fontSize: 15,
            color: brand.accentOn,
            background: brand.accent,
            borderRadius: 8,
            padding: "14px 18px",
            textAlign: "center",
          }}
        >
          Continue to Deal Flow
        </div>
      </div>
    </AbsoluteFill>
  );
}

const ROWS = [
  { name: "SCADABLE", founders: "Ali Rahbar", fit: 92, src: "Velocity" },
  { name: "Photon-IV", founders: "Sanal Sina Kamal", fit: 88, src: "Velocity" },
  { name: "Simantic", founders: "Hong · Shahriar", fit: 84, src: "Velocity" },
];

function SceneFlow({ frame, fps }: { frame: number; fps: number }) {
  const head = rise(frame, fps, 2);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          ...head,
          width: 1080,
          background: brand.surface,
          border: `1px solid ${brand.border}`,
          borderRadius: 12,
          boxShadow: "0 28px 56px rgba(15,23,42,0.12)",
          overflow: "hidden",
          display: "flex",
          minHeight: 520,
        }}
      >
        <div style={{ width: 56, background: brand.sidebar, padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          {["F", "B", "L", "T"].map((l, i) => (
            <div
              key={l}
              style={{
                borderRadius: 6,
                padding: "10px 0",
                textAlign: "center",
                fontFamily: fontSans,
                fontSize: 11,
                fontWeight: 600,
                color: i === 0 ? "#fff" : "rgba(255,255,255,0.35)",
                background: i === 0 ? "rgba(255,255,255,0.1)" : "transparent",
              }}
            >
              {l}
            </div>
          ))}
        </div>
        <div style={{ flex: 1, padding: 28, background: brand.bg }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
            <div>
              <div style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 18, color: brand.text }}>Deal Flow</div>
              <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted, marginTop: 4 }}>
                {copy.firm} · campus → mandate
              </div>
            </div>
            <div
              style={{
                fontFamily: fontMono,
                fontSize: 12,
                color: brand.accent,
                background: brand.accentSoft,
                border: `1px solid ${brand.accentLine}`,
                borderRadius: 6,
                padding: "6px 12px",
                height: "fit-content",
              }}
            >
              Dated · sourced
            </div>
          </div>
          {ROWS.map((row, i) => {
            const r = rise(frame, fps, 10 + i * 4);
            return (
              <div
                key={row.name}
                style={{
                  ...r,
                  background: brand.surface,
                  border: `1px solid ${brand.border}`,
                  borderRadius: 6,
                  padding: "14px 16px",
                  marginBottom: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontFamily: fontSans, fontWeight: 600, fontSize: 15, color: brand.text }}>{row.name}</span>
                    <span
                      style={{
                        fontFamily: fontSans,
                        fontSize: 11,
                        fontWeight: 600,
                        color: brand.accent,
                        background: brand.accentSoft,
                        border: `1px solid ${brand.accentLine}`,
                        borderRadius: 4,
                        padding: "2px 7px",
                      }}
                    >
                      {row.fit}
                    </span>
                  </div>
                  <div style={{ fontFamily: fontSans, fontSize: 12, color: brand.muted, marginTop: 4 }}>
                    {row.founders}
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: fontMono,
                    fontSize: 10,
                    color: brand.accent,
                    background: brand.accentSoft,
                    border: `1px solid ${brand.accentLine}`,
                    borderRadius: 4,
                    padding: "3px 8px",
                  }}
                >
                  {row.src}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <Super text={copy.super2} />
    </AbsoluteFill>
  );
}

function SceneBrief({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 4);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          ...a,
          width: 720,
          minHeight: 480,
          background: brand.surface,
          border: `1px solid ${brand.border}`,
          borderRadius: 4,
          boxShadow: "0 28px 56px rgba(15,23,42,0.12)",
          padding: "40px 48px",
        }}
      >
        <div style={{ fontFamily: fontSans, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: brand.muted2, marginBottom: 20 }}>
          Brief · {copy.firm}
        </div>
        <div style={{ fontFamily: fontSans, fontWeight: 700, fontSize: 32, color: brand.text, marginBottom: 8 }}>
          SCADABLE
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 15, color: brand.muted, marginBottom: 28 }}>
          scadable.com · Velocity cohort · dated provenance
        </div>
        <div
          style={{
            fontFamily: fontSans,
            fontSize: 14,
            lineHeight: 1.55,
            color: brand.text,
            background: brand.accentSoft,
            borderLeft: `3px solid ${brand.accent}`,
            padding: "16px 18px",
            marginBottom: 24,
          }}
        >
          Thesis band — why this company fits a campus-first pre-seed mandate, with sources you can re-run.
        </div>
        <div style={{ fontFamily: fontSans, fontSize: 13, color: brand.muted }}>
          Forwardable one-pager. Nothing we can’t date and source.
        </div>
      </div>
      <Super text={copy.super3} />
    </AbsoluteFill>
  );
}

function SceneProductClose({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 4);
  const b = rise(frame, fps, 16);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 160px" }}>
      <div style={{ ...a, fontFamily: fontSerif, fontSize: 56, color: brand.text, letterSpacing: "-0.02em", lineHeight: 1.15, maxWidth: 980, textAlign: "center" }}>
        {copy.headline}
      </div>
      <div style={{ ...b, marginTop: 28, fontFamily: fontSans, fontSize: 20, color: brand.muted, maxWidth: 720, textAlign: "center", lineHeight: 1.5 }}>
        {copy.productClose}
      </div>
    </AbsoluteFill>
  );
}

function SceneManifesto({ frame, fps }: { frame: number; fps: number }) {
  const a = rise(frame, fps, 4);
  const b = rise(frame, fps, 14);
  const c = rise(frame, fps, 26);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 140px" }}>
      <div style={{ ...a, display: "flex", alignItems: "center", gap: 14, marginBottom: 32 }}>
        <LogoMark size={40} />
        <div style={{ fontFamily: fontSerif, fontSize: 44, color: brand.text, letterSpacing: "-0.03em" }}>Meridian</div>
      </div>
      <div style={{ ...b, fontFamily: fontSans, fontSize: 13, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: brand.accent, marginBottom: 18 }}>
        Long run
      </div>
      <div style={{ ...c, fontFamily: fontSerif, fontSize: 32, color: brand.text, letterSpacing: "-0.02em", lineHeight: 1.35, maxWidth: 900, textAlign: "center" }}>
        {copy.manifesto}
      </div>
    </AbsoluteFill>
  );
}

export const Teaser: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 45s @ 30fps = 1350 frames
  // 0–150 brand · 150–360 welcome · 360–660 flow · 660–960 brief · 960–1200 product · 1200–1350 manifesto
  const scenes: { start: number; end: number; el: React.ReactNode }[] = [
    { start: 0, end: 150, el: <SceneBrand frame={frame - 0} fps={fps} /> },
    { start: 150, end: 360, el: <SceneWelcome frame={frame - 150} fps={fps} /> },
    { start: 360, end: 660, el: <SceneFlow frame={frame - 360} fps={fps} /> },
    { start: 660, end: 960, el: <SceneBrief frame={frame - 660} fps={fps} /> },
    { start: 960, end: 1200, el: <SceneProductClose frame={frame - 960} fps={fps} /> },
    { start: 1200, end: 1350, el: <SceneManifesto frame={frame - 1200} fps={fps} /> },
  ];

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #e8eaef 0%, ${brand.bg} 42%, ${brand.bg} 100%)` }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 80% 50% at 70% 0%, rgba(26, 69, 55, 0.07), transparent 55%)",
        }}
      />
      {scenes.map((s, i) => {
        const local = frame - s.start;
        const len = s.end - s.start;
        const opacity = interpolate(local, [0, 10, len - 12, len], [0, 1, 1, 0], {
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
