import React from "react";
import {Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {clamp01} from "./utils";

// ---------------- أنواع النابض (spring) ----------------
export type SpringName = "smooth" | "snappy" | "bouncy" | "gentle" | "stiff";
export const springs: Record<SpringName, {damping: number; stiffness?: number; mass?: number}> = {
  smooth: {damping: 200},
  snappy: {damping: 20, stiffness: 200},
  bouncy: {damping: 9, stiffness: 120},
  gentle: {damping: 30, stiffness: 70},
  stiff: {damping: 26, stiffness: 300},
};

export const ease = {
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  back: Easing.out(Easing.back(1.6)),
  linear: (t: number) => t,
};

// ---------------- حركات الدخول ----------------
export type AnimName =
  | "none"
  | "fade"
  | "slideUp"
  | "slideDown"
  | "slideFromRight"
  | "slideFromLeft"
  | "scale"
  | "pop"
  | "zoomOut"
  | "blur"
  | "flipX"
  | "flipY"
  | "rotate"
  | "drop"
  | "skew"
  | "wipeFromRight"
  | "wipeFromLeft"
  | "wipeUp";

type AnimFn = (p: number, d: number) => React.CSSProperties;

export const animations: Record<AnimName, AnimFn> = {
  none: () => ({}),
  fade: (p) => ({opacity: clamp01(p)}),
  slideUp: (p, d) => ({opacity: clamp01(p * 1.5), transform: `translateY(${(1 - p) * d}px)`}),
  slideDown: (p, d) => ({opacity: clamp01(p * 1.5), transform: `translateY(${-(1 - p) * d}px)`}),
  slideFromRight: (p, d) => ({opacity: clamp01(p * 1.5), transform: `translateX(${(1 - p) * d * 1.5}px)`}),
  slideFromLeft: (p, d) => ({opacity: clamp01(p * 1.5), transform: `translateX(${-(1 - p) * d * 1.5}px)`}),
  scale: (p) => ({opacity: clamp01(p * 1.5), transform: `scale(${0.85 + 0.15 * p})`}),
  pop: (p) => ({opacity: clamp01(p * 3), transform: `scale(${p})`}),
  zoomOut: (p) => ({opacity: clamp01(p), transform: `scale(${1.4 - 0.4 * p})`}),
  blur: (p) => ({opacity: clamp01(p), filter: `blur(${(1 - clamp01(p)) * 24}px)`}),
  flipX: (p) => ({opacity: clamp01(p * 2), transform: `perspective(1200px) rotateX(${(1 - p) * 80}deg)`}),
  flipY: (p) => ({opacity: clamp01(p * 2), transform: `perspective(1200px) rotateY(${(1 - p) * 80}deg)`}),
  rotate: (p) => ({opacity: clamp01(p), transform: `rotate(${(1 - p) * -20}deg) scale(${0.8 + 0.2 * p})`}),
  drop: (p, d) => ({opacity: clamp01(p * 3), transform: `translateY(${-(1 - p) * d * 2}px)`}),
  skew: (p, d) => ({opacity: clamp01(p), transform: `translateX(${(1 - p) * d * 2}px) skewX(${(1 - p) * -20}deg)`}),
  wipeFromRight: (p) => ({clipPath: `inset(0 0 0 ${(1 - clamp01(p)) * 100}%)`}),
  wipeFromLeft: (p) => ({clipPath: `inset(0 ${(1 - clamp01(p)) * 100}% 0 0)`}),
  wipeUp: (p) => ({clipPath: `inset(${(1 - clamp01(p)) * 100}% 0 0 0)`}),
};
export const animNames = Object.keys(animations) as AnimName[];

// ---------------- Reveal: إظهار عنصر بحركة ----------------
export type RevealProps = {
  children: React.ReactNode;
  anim?: AnimName;
  delay?: number; // ثوانٍ من بداية المشهد (أو من بداية <At>)
  spring?: SpringName;
  distance?: number;
  exit?: AnimName; // حركة الخروج (تُطبَّق معكوسة)
  exitAt?: number; // ثانية الخروج؛ إن لم تُحدَّد لا يخرج العنصر
  exitDuration?: number;
  inline?: boolean;
  style?: React.CSSProperties;
};

export const Reveal: React.FC<RevealProps> = ({
  children,
  anim = "slideUp",
  delay = 0,
  spring: sp = "smooth",
  distance = 80,
  exit = "fade",
  exitAt,
  exitDuration = 0.4,
  inline = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - Math.round(delay * fps), fps, config: springs[sp]});
  const display = inline ? "inline-block" : "block";
  const inner = (
    <div style={{display, ...animations[anim](p, distance), ...style}}>{children}</div>
  );
  if (exitAt === undefined) return inner;
  const pOut = interpolate(frame, [exitAt * fps, (exitAt + exitDuration) * fps], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <div style={{display, ...animations[exit](pOut, distance)}}>{inner}</div>;
};

// ---------------- Stagger: إظهار متتابع لأبناء ----------------
export const Stagger: React.FC<{
  children: React.ReactNode;
  each?: number;
  delay?: number;
  anim?: AnimName;
  spring?: SpringName;
  distance?: number;
  itemStyle?: React.CSSProperties;
}> = ({children, each = 0.12, delay = 0, anim = "slideUp", spring: sp = "smooth", distance = 80, itemStyle}) => (
  <>
    {React.Children.toArray(children).map((c, i) => (
      <Reveal key={i} delay={delay + i * each} anim={anim} spring={sp} distance={distance} style={itemStyle}>
        {c}
      </Reveal>
    ))}
  </>
);

// ---------------- At: يبدأ أبناؤه عند ثانية محددة (الإطار يُصفَّر داخله) ----------------
export const At: React.FC<{t: number; until?: number; children: React.ReactNode}> = ({t, until, children}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence
      from={Math.round(t * fps)}
      durationInFrames={until === undefined ? Infinity : Math.max(1, Math.round((until - t) * fps))}
      layout="none"
    >
      {children}
    </Sequence>
  );
};

// ---------------- Loop: حركة مستمرة ----------------
export const Loop: React.FC<{
  kind?: "float" | "pulse" | "spin" | "sway";
  speed?: number; // دورات في الثانية
  amount?: number; // float: بكسل، pulse: نسبة مئوية، sway: درجات
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({kind = "float", speed = 0.4, amount, children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const wave = Math.sin(t * Math.PI * 2 * speed);
  let transform = "";
  if (kind === "float") transform = `translateY(${wave * (amount ?? 14)}px)`;
  if (kind === "pulse") transform = `scale(${1 + (wave * (amount ?? 4)) / 100})`;
  if (kind === "spin") transform = `rotate(${t * 360 * speed}deg)`;
  if (kind === "sway") transform = `rotate(${wave * (amount ?? 4)}deg)`;
  return <div style={{transform, ...style}}>{children}</div>;
};

// ---------------- Camera: تحريك/تكبير للمشهد كله ----------------
type Pose = {scale?: number; x?: number; y?: number; rotate?: number};

export const Camera: React.FC<{
  children: React.ReactNode;
  from?: Pose;
  to?: Pose;
  start?: number;
  end?: number;
  easing?: "out" | "inOut" | "linear";
  style?: React.CSSProperties;
}> = ({children, from = {}, to = {}, start = 0, end, easing = "inOut", style}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const s = Math.round(start * fps);
  const e = end === undefined ? durationInFrames : Math.round(end * fps);
  const p = interpolate(frame, [s, Math.max(s + 1, e)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease[easing],
  });
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const sc = lerp(from.scale ?? 1, to.scale ?? 1);
  const x = lerp(from.x ?? 0, to.x ?? 0);
  const y = lerp(from.y ?? 0, to.y ?? 0);
  const r = lerp(from.rotate ?? 0, to.rotate ?? 0);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${x}px, ${y}px) scale(${sc}) rotate(${r}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
