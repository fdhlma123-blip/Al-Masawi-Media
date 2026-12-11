import React from "react";
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from "remotion";
import {alpha, resolveColor, useTheme} from "./themes";

export const BgSolid: React.FC<{color?: string}> = ({color = "bg"}) => {
  const theme = useTheme();
  return <AbsoluteFill style={{background: resolveColor(theme, color)}} />;
};

// بقع لونية متحركة بنعومة
export const BgGradient: React.FC<{colorA?: string; colorB?: string; speed?: number; strength?: number}> = ({
  colorA = "accent2",
  colorB = "accent",
  speed = 1,
  strength = 0.22,
}) => {
  const frame = useCurrentFrame() * speed;
  const theme = useTheme();
  const a = resolveColor(theme, colorA);
  const b = resolveColor(theme, colorB);
  const x1 = 25 + Math.sin(frame / 90) * 12;
  const y1 = 30 + Math.cos(frame / 110) * 12;
  const x2 = 75 + Math.cos(frame / 100) * 12;
  const y2 = 70 + Math.sin(frame / 80) * 12;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x1}% ${y1}%, ${alpha(a, strength + 0.08)}, transparent 45%), radial-gradient(circle at ${x2}% ${y2}%, ${alpha(b, strength)}, transparent 45%), ${theme.palette.bg}`,
      }}
    />
  );
};

// شبكة خطوط تتحرك ببطء
export const BgGrid: React.FC<{size?: number; color?: string; opacity?: number; drift?: number; fade?: boolean}> = ({
  size = 90,
  color = "text",
  opacity = 0.07,
  drift = 0.4,
  fade = true,
}) => {
  const frame = useCurrentFrame();
  const theme = useTheme();
  const c = alpha(resolveColor(theme, color), opacity);
  const mask = "radial-gradient(circle at 50% 50%, black 25%, transparent 80%)";
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${c} 2px, transparent 2px), linear-gradient(90deg, ${c} 2px, transparent 2px)`,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${frame * drift}px ${frame * drift}px`,
        maskImage: fade ? mask : undefined,
        WebkitMaskImage: fade ? mask : undefined,
      }}
    />
  );
};

// جسيمات عائمة (عشوائية ثابتة بين الإطارات)
export const BgParticles: React.FC<{count?: number; color?: string; speed?: number; size?: number; opacity?: number}> = ({
  count = 45,
  color = "accent",
  speed = 0.4,
  size = 6,
  opacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const theme = useTheme();
  const c = resolveColor(theme, color);
  return (
    <AbsoluteFill>
      {Array.from({length: count}).map((_, i) => {
        const x0 = random(`px${i}`) * width;
        const y0 = random(`py${i}`) * height;
        const s = size * (0.4 + random(`ps${i}`) * 1.2);
        const v = speed * (0.5 + random(`pv${i}`));
        const y = (((y0 - frame * v * 3) % height) + height) % height;
        const x = x0 + Math.sin(frame / 60 + i) * 20;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: c,
              opacity: opacity * (0.4 + random(`po${i}`) * 0.6),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// شفق: ألوان كبيرة ضبابية
export const BgAurora: React.FC<{colorA?: string; colorB?: string; colorC?: string; opacity?: number}> = ({
  colorA = "accent",
  colorB = "accent2",
  colorC = "good",
  opacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const theme = useTheme();
  const cols = [colorA, colorB, colorC].map((c) => resolveColor(theme, c));
  return (
    <AbsoluteFill style={{overflow: "hidden", background: theme.palette.bg}}>
      {cols.map((c, i) => {
        const w = width * 0.7;
        const x = width * (0.1 + i * 0.3) + Math.sin(frame / (80 + i * 25) + i) * 140;
        const y = height * (0.2 + i * 0.2) + Math.cos(frame / (95 + i * 20) + i) * 90;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - w / 2,
              top: y - w / 4,
              width: w,
              height: w / 2,
              borderRadius: "50%",
              background: c,
              opacity: opacity * 0.6,
              filter: "blur(120px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// تعتيم الحواف (ضعه فوق الخلفية)
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,${strength}))`}} />
);
