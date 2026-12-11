import React from "react";
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {AnimName, Reveal, SpringName, ease} from "./animation";
import {Theme, alpha, resolveColor, useTheme} from "./themes";
import {normalizeText} from "./utils";

// ملاحظة للعربية: لا تحرّك الحروف منفردة ولا تستخدم letterSpacing؛ فهذا يقطع اتصال الحروف.
// استخدم الكلمات (WordReveal) أو الأسطر أو القناع (WipeText).

const SIZES = {xs: 34, sm: 44, md: 56, lg: 76, xl: 108, xxl: 150} as const;
export type TextSize = keyof typeof SIZES | number;

export type TextStyleProps = {
  size?: TextSize;
  weight?: number;
  color?: string; // text | muted | accent | accent2 | good | bad | أي لون
  align?: "start" | "center" | "end";
  heading?: boolean; // استخدم خط العناوين
};

const textCss = (theme: Theme, p: TextStyleProps): React.CSSProperties => {
  const size = p.size ?? "md";
  const isHeading = p.heading ?? (typeof size === "string" && ["lg", "xl", "xxl"].includes(size));
  return {
    fontFamily: isHeading ? theme.heading : theme.body,
    fontSize: typeof size === "number" ? size : SIZES[size],
    fontWeight: p.weight ?? 700,
    color: resolveColor(theme, p.color ?? "text"),
    textAlign: p.align,
    lineHeight: 1.4,
  };
};

export const Text: React.FC<TextStyleProps & {children: React.ReactNode; style?: React.CSSProperties}> = ({
  children,
  style,
  ...p
}) => {
  const theme = useTheme();
  return <div style={{...textCss(theme, p), ...style}}>{children}</div>;
};

// ---------------- WordReveal: كلمات تظهر تتابعياً ----------------
export const WordReveal: React.FC<
  TextStyleProps & {
    text: string;
    each?: number;
    delay?: number;
    anim?: AnimName;
    spring?: SpringName;
    distance?: number;
    gap?: number;
    highlight?: string[]; // كلمات تُلوَّن
    highlightColor?: string;
    style?: React.CSSProperties;
  }
> = ({
  text,
  each = 0.08,
  delay = 0,
  anim = "slideUp",
  spring: sp = "smooth",
  distance = 50,
  gap = 22,
  highlight = [],
  highlightColor = "accent",
  style,
  ...p
}) => {
  const theme = useTheme();
  const hl = new Set(highlight.map(normalizeText));
  const hlColor = resolveColor(theme, highlightColor);
  const words = text.split(/\s+/).filter(Boolean);
  const justify = p.align === "center" ? "center" : p.align === "end" ? "flex-end" : "flex-start";
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        columnGap: gap,
        justifyContent: justify,
        ...textCss(theme, p),
        ...style,
      }}
    >
      {words.map((w, i) => (
        <Reveal key={i} inline delay={delay + i * each} anim={anim} spring={sp} distance={distance}>
          <span style={{color: hl.has(normalizeText(w)) ? hlColor : undefined}}>{w}</span>
        </Reveal>
      ))}
    </div>
  );
};

// ---------------- WipeText: كشف النص بقناع (آمن للعربية) ----------------
export const WipeText: React.FC<
  TextStyleProps & {
    children: React.ReactNode;
    delay?: number;
    duration?: number;
    from?: "right" | "left" | "top" | "bottom";
    style?: React.CSSProperties;
  }
> = ({children, delay = 0, duration = 0.8, from = "right", style, ...p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rest = (1 - t) * 100;
  const clip =
    from === "right"
      ? `inset(0 0 0 ${rest}%)`
      : from === "left"
      ? `inset(0 ${rest}% 0 0)`
      : from === "top"
      ? `inset(0 0 ${rest}% 0)`
      : `inset(${rest}% 0 0 0)`;
  return (
    <Text {...p} style={{width: "fit-content", maxWidth: "100%", clipPath: clip, ...style}}>
      {children}
    </Text>
  );
};

// ---------------- Marker: تظليل/تسطير يمتد خلف النص ----------------
export const Marker: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  color?: string;
  opacity?: number;
  mode?: "highlight" | "underline";
  from?: "right" | "left";
}> = ({children, delay = 0.3, duration = 0.6, color = "accent", opacity = 0.35, mode = "highlight", from = "right"}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.out,
  });
  const c = resolveColor(theme, color);
  return (
    <span style={{position: "relative", display: "inline-block"}}>
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: mode === "underline" ? "0.02em" : "0.08em",
          height: mode === "underline" ? "0.14em" : "0.6em",
          background: mode === "underline" ? c : alpha(c.length === 7 ? c : "#FFFFFF", opacity),
          transform: `scaleX(${t})`,
          transformOrigin: from === "right" ? "right center" : "left center",
          borderRadius: "0.1em",
        }}
      />
      <span style={{position: "relative"}}>{children}</span>
    </span>
  );
};

// ---------------- CountUp: عدّاد رقمي ----------------
export const CountUp: React.FC<
  TextStyleProps & {
    to: number;
    from?: number;
    delay?: number;
    duration?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    locale?: "ar" | "en"; // ar = أرقام هندية ٠١٢
    style?: React.CSSProperties;
  }
> = ({to, from = 0, delay = 0, duration = 1.4, decimals = 0, prefix = "", suffix = "", locale = "en", style, ...p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.out,
  });
  const v = from + (to - from) * t;
  const fmt = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (
    <span style={{...textCss(theme, p), unicodeBidi: "isolate", ...style}}>
      {prefix}
      {fmt.format(v)}
      {suffix}
    </span>
  );
};

// ---------------- GradientText ----------------
export const GradientText: React.FC<
  TextStyleProps & {children: React.ReactNode; from?: string; to?: string; angle?: number; style?: React.CSSProperties}
> = ({children, from = "accent", to = "accent2", angle = 90, style, ...p}) => {
  const theme = useTheme();
  return (
    <div
      style={{
        ...textCss(theme, p),
        width: "fit-content",
        backgroundImage: `linear-gradient(${angle}deg, ${resolveColor(theme, from)}, ${resolveColor(theme, to)})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
