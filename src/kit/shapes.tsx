import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {AnimName, Reveal, SpringName, ease} from "./animation";
import {alpha, resolveColor, useTheme} from "./themes";
import {clamp01} from "./utils";

// ---------------- Card ----------------
export const Card: React.FC<{
  children: React.ReactNode;
  variant?: "solid" | "glass" | "outline" | "accent";
  padding?: number;
  radius?: number;
  style?: React.CSSProperties;
}> = ({children, variant = "solid", padding = 40, radius = 32, style}) => {
  const {palette: c} = useTheme();
  const base: React.CSSProperties = {padding, borderRadius: radius, boxSizing: "border-box"};
  const v: React.CSSProperties =
    variant === "solid"
      ? {background: c.surface}
      : variant === "glass"
      ? {background: alpha(c.text, 0.07), border: `2px solid ${alpha(c.text, 0.14)}`, backdropFilter: "blur(18px)"}
      : variant === "outline"
      ? {border: `4px solid ${c.accent}`}
      : {background: `linear-gradient(135deg, ${c.accent}, ${c.accent2})`, color: c.bg};
  return <div style={{...base, ...v, ...style}}>{children}</div>;
};

// ---------------- Badge ----------------
export const Badge: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({
  children,
  color = "accent",
  size = 40,
}) => {
  const theme = useTheme();
  const c = resolveColor(theme, color);
  return (
    <div
      style={{
        display: "inline-block",
        width: "fit-content",
        padding: `${size * 0.25}px ${size * 0.7}px`,
        borderRadius: 999,
        background: alpha(c, 0.18),
        color: c,
        fontFamily: theme.body,
        fontSize: size,
        fontWeight: 700,
      }}
    >
      {children}
    </div>
  );
};

// ---------------- Shape ----------------
export const Shape: React.FC<{
  kind?: "circle" | "square" | "ring" | "blob" | "triangle" | "pill";
  size?: number;
  color?: string;
  opacity?: number;
  anim?: AnimName;
  delay?: number;
  spring?: SpringName;
  style?: React.CSSProperties; // مرّر position/top/left... هنا
}> = ({kind = "circle", size = 200, color = "accent", opacity = 1, anim = "scale", delay = 0, spring: sp = "smooth", style}) => {
  const theme = useTheme();
  const c = resolveColor(theme, color);
  const css: React.CSSProperties = {width: size, height: size, opacity};
  if (kind === "circle") Object.assign(css, {background: c, borderRadius: "50%"});
  if (kind === "square") Object.assign(css, {background: c, borderRadius: size * 0.12});
  if (kind === "ring") Object.assign(css, {border: `${size * 0.08}px solid ${c}`, borderRadius: "50%", boxSizing: "border-box"});
  if (kind === "blob") Object.assign(css, {background: c, borderRadius: "62% 38% 55% 45% / 48% 58% 42% 52%"});
  if (kind === "triangle") Object.assign(css, {background: c, clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)"});
  if (kind === "pill") Object.assign(css, {background: c, width: size * 2, height: size, borderRadius: size});
  return (
    <div style={{position: "absolute", ...style}}>
      <Reveal anim={anim} delay={delay} spring={sp}>
        <div style={css} />
      </Reveal>
    </div>
  );
};

// ---------------- Rule: خط يمتد ----------------
export const Rule: React.FC<{
  width?: number;
  height?: number;
  color?: string;
  delay?: number;
  duration?: number;
  from?: "right" | "left";
}> = ({width = 220, height = 12, color = "accent", delay = 0, duration = 0.6, from = "right"}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.out,
  });
  return (
    <div
      style={{
        width,
        height,
        borderRadius: height / 2,
        background: resolveColor(theme, color),
        transform: `scaleX(${t})`,
        transformOrigin: from === "right" ? "right center" : "left center",
      }}
    />
  );
};

// ---------------- DrawPath: رسم مسار SVG تدريجياً ----------------
export const DrawPath: React.FC<{
  d: string;
  viewBox?: string;
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  delay?: number;
  duration?: number;
  fill?: string; // يظهر بعد اكتمال الرسم
  style?: React.CSSProperties;
}> = ({d, viewBox = "0 0 1000 600", width = 1000, height = 600, color = "accent", strokeWidth = 8, delay = 0, duration = 1.2, fill, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOut,
  });
  return (
    <svg viewBox={viewBox} width={width} height={height} style={style}>
      <path
        d={d}
        pathLength={1}
        fill={fill ? resolveColor(theme, fill) : "none"}
        fillOpacity={fill ? clamp01((t - 0.7) / 0.3) : 0}
        stroke={resolveColor(theme, color)}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - t}
      />
    </svg>
  );
};

// ---------------- Arrow: سهم يُرسم بين نقطتين (إحداثيات الشاشة) ----------------
export const Arrow: React.FC<{
  from: [number, number];
  to: [number, number];
  curve?: number; // انحناء بالبكسل (موجب/سالب)
  color?: string;
  strokeWidth?: number;
  head?: number;
  delay?: number;
  duration?: number;
}> = ({from, to, curve = 0, color = "accent", strokeWidth = 8, head = 34, delay = 0, duration = 0.9}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const theme = useTheme();
  const c = resolveColor(theme, color);
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOut,
  });
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * curve;
  const cy = my + (dx / len) * curve;
  const angle = Math.atan2(to[1] - cy, to[0] - cx);
  const hx1 = to[0] - head * Math.cos(angle - 0.45);
  const hy1 = to[1] - head * Math.sin(angle - 0.45);
  const hx2 = to[0] - head * Math.cos(angle + 0.45);
  const hy2 = to[1] - head * Math.sin(angle + 0.45);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      style={{position: "absolute", left: 0, top: 0, pointerEvents: "none"}}
    >
      <path
        d={`M${from[0]} ${from[1]} Q${cx} ${cy} ${to[0]} ${to[1]}`}
        pathLength={1}
        fill="none"
        stroke={c}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - t}
      />
      <path
        d={`M${hx1} ${hy1} L${to[0]} ${to[1]} L${hx2} ${hy2}`}
        fill="none"
        stroke={c}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={clamp01((t - 0.85) / 0.15)}
      />
    </svg>
  );
};

// ---------------- Icon ----------------
const ICONS = {
  check: ["M5 13l4 4L19 7"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  plus: ["M12 5v14", "M5 12h14"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  arrowLeft: ["M19 12H5", "M11 6l-6 6 6 6"],
  arrowRight: ["M5 12h14", "M13 6l6 6-6 6"],
  arrowUp: ["M12 19V5", "M6 11l6-6 6 6"],
  arrowDown: ["M12 5v14", "M6 13l6 6 6-6"],
  play: ["M8 5v14l11-7z"],
  star: ["M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.6 6.6 19.6l1.2-6.1L3.3 9.3l6.1-.7z"],
  bolt: ["M13 2L4 14h7l-1 8 9-12h-7z"],
  heart: ["M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"],
  clock: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 7v5l3 2"],
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "M20 20l-4-4"],
  globe: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M3 12h18", "M12 3c3 3 3 15 0 18", "M12 3c-3 3-3 15 0 18"],
  code: ["M8 8l-4 4 4 4", "M16 8l4 4-4 4", "M14 5l-4 14"],
  user: ["M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M4 21a8 8 0 0 1 16 0"],
  shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"],
  bulb: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z"],
  trendUp: ["M3 17l6-6 4 4 8-8", "M15 7h6v6"],
  chat: ["M4 5h16v11H9l-5 4z"],
  download: ["M12 4v12", "M6 12l6 6 6-6", "M4 20h16"],
  sparkle: ["M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z"],
  lock: ["M6 11h12v9H6z", "M8 11V8a4 4 0 0 1 8 0v3"],
  eye: ["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
  mic: ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "M5 11a7 7 0 0 0 14 0", "M12 18v3"],
  video: ["M3 6h12v12H3z", "M15 10l6-3v10l-6-3"],
  cpu: ["M7 7h10v10H7z", "M10 10h4v4h-4z", "M9 3v4", "M15 3v4", "M9 17v4", "M15 17v4", "M3 9h4", "M3 15h4", "M17 9h4", "M17 15h4"],
  money: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    "M14.5 9.2a2.6 2.2 0 0 0-2.5-1.4c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2a2.6 2.2 0 0 1-2.5-1.4",
    "M12 6.5v1.3",
    "M12 16.2v1.3",
  ],
};
export type IconName = keyof typeof ICONS;
export const iconNames = Object.keys(ICONS) as IconName[];

export const Icon: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  draw?: boolean; // يُرسم تدريجياً
  filled?: boolean; // يمتلئ بعد الرسم
  delay?: number;
  duration?: number;
  style?: React.CSSProperties;
}> = ({name, size = 96, color = "accent", strokeWidth = 1.8, draw = false, filled = false, delay = 0, duration = 0.9, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const c = resolveColor(theme, color);
  const t = draw
    ? interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: ease.inOut,
      })
    : 1;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={style} fill="none">
      {(ICONS[name] ?? ICONS.sparkle).map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          stroke={c}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={draw ? "1 1" : undefined}
          strokeDashoffset={draw ? 1 - t : undefined}
          fill={filled ? c : "none"}
          fillOpacity={filled ? clamp01((t - 0.7) / 0.3) : 0}
        />
      ))}
    </svg>
  );
};
