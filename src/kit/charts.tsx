import React from "react";
import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {ease, springs} from "./animation";
import {alpha, resolveColor, useTheme} from "./themes";
import {clamp01} from "./utils";

export type Datum = {label: string; value: number; color?: string};

const useSeriesColors = () => {
  const {palette: c} = useTheme();
  return [c.accent, c.accent2, c.good, c.bad, c.muted];
};

// ---------------- BarChart ----------------
export const BarChart: React.FC<{
  data: Datum[];
  width?: number;
  height?: number;
  horizontal?: boolean;
  delay?: number;
  each?: number;
  max?: number;
  showValues?: boolean;
  format?: (v: number) => string;
  radius?: number;
  labelSize?: number;
  valueSize?: number;
  gap?: number;
}> = ({
  data,
  width = 1200,
  height = 600,
  horizontal = false,
  delay = 0,
  each = 0.15,
  max,
  showValues = true,
  format = (v) => String(Math.round(v)),
  radius = 18,
  labelSize = 36,
  valueSize = 40,
  gap = 36,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const colors = useSeriesColors();
  const m = max ?? Math.max(...data.map((d) => d.value), 1);
  const prog = (i: number) =>
    spring({frame: frame - Math.round((delay + i * each) * fps), fps, config: springs.smooth});

  if (!horizontal) {
    const labelSpace = labelSize * 1.8 + (showValues ? valueSize * 1.8 : 0);
    const plot = height - labelSpace;
    return (
      <div style={{width, height, display: "flex", alignItems: "flex-end", gap}}>
        {data.map((d, i) => {
          const p = prog(i);
          const color = resolveColor(theme, d.color ?? colors[i % colors.length]);
          return (
            <div
              key={i}
              style={{flex: 1, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end"}}
            >
              {showValues ? (
                <div
                  style={{
                    fontFamily: theme.body,
                    fontSize: valueSize,
                    fontWeight: 700,
                    color: theme.palette.text,
                    marginBottom: 12,
                    opacity: clamp01(p),
                  }}
                >
                  {format(d.value * clamp01(p))}
                </div>
              ) : null}
              <div
                style={{
                  width: "70%",
                  height: Math.max(0, (d.value / m) * plot * 0.92 * clamp01(p)),
                  background: color,
                  borderRadius: `${radius}px ${radius}px 0 0`,
                }}
              />
              <div
                style={{
                  fontFamily: theme.body,
                  fontSize: labelSize,
                  color: theme.palette.muted,
                  marginTop: 16,
                  textAlign: "center",
                }}
              >
                {d.label}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const barH = Math.min(70, (height / data.length) * 0.5);
  return (
    <div style={{width, height, display: "flex", flexDirection: "column", justifyContent: "space-around"}}>
      {data.map((d, i) => {
        const p = clamp01(prog(i));
        const color = resolveColor(theme, d.color ?? colors[i % colors.length]);
        return (
          <div key={i} style={{display: "flex", alignItems: "center", gap: 28}}>
            <div style={{width: width * 0.22, fontFamily: theme.body, fontSize: labelSize, color: theme.palette.muted}}>
              {d.label}
            </div>
            <div style={{flex: 1, height: barH, background: alpha(theme.palette.text, 0.07), borderRadius: barH / 2}}>
              <div
                style={{
                  width: `${(d.value / m) * 100 * p}%`,
                  height: "100%",
                  background: color,
                  borderRadius: barH / 2,
                }}
              />
            </div>
            {showValues ? (
              <div
                style={{
                  width: width * 0.12,
                  fontFamily: theme.body,
                  fontSize: valueSize,
                  fontWeight: 700,
                  color: theme.palette.text,
                  unicodeBidi: "isolate",
                }}
              >
                {format(d.value * p)}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------------- LineChart ----------------
export const LineChart: React.FC<{
  values: number[];
  labels?: string[];
  width?: number;
  height?: number;
  color?: string;
  delay?: number;
  duration?: number;
  rtl?: boolean; // الزمن من اليمين لليسار (الافتراضي)
  area?: boolean;
  dots?: boolean;
  strokeWidth?: number;
  labelSize?: number;
}> = ({
  values,
  labels,
  width = 1100,
  height = 520,
  color = "accent",
  delay = 0,
  duration = 1.6,
  rtl = true,
  area = true,
  dots = true,
  strokeWidth = 8,
  labelSize = 32,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const c = resolveColor(theme, color);
  const p = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOut,
  });
  const n = values.length;
  const padX = 60;
  const padTop = 40;
  const padBottom = labels ? labelSize * 2 : 40;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const f = n === 1 ? 0.5 : i / (n - 1);
    const x = padX + (rtl ? 1 - f : f) * (width - 2 * padX);
    const y = padTop + (1 - (v - min) / span) * (height - padTop - padBottom);
    return [x, y] as const;
  });
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const base = height - padBottom;
  const areaD = `${d} L${pts[n - 1][0].toFixed(1)} ${base} L${pts[0][0].toFixed(1)} ${base} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      {[0, 0.5, 1].map((f, i) => (
        <line
          key={i}
          x1={padX}
          x2={width - padX}
          y1={padTop + f * (height - padTop - padBottom)}
          y2={padTop + f * (height - padTop - padBottom)}
          stroke={alpha(theme.palette.text, 0.1)}
          strokeWidth={2}
        />
      ))}
      {area ? <path d={areaD} fill={c} fillOpacity={0.18 * p} /> : null}
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={c}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      />
      {dots
        ? pts.map(([x, y], i) => {
            const at = n === 1 ? 0 : i / (n - 1);
            const s = clamp01((p - at) / 0.08 + 0.001);
            return <circle key={i} cx={x} cy={y} r={strokeWidth * 1.3 * s} fill={theme.palette.bg} stroke={c} strokeWidth={strokeWidth * 0.6} />;
          })
        : null}
      {labels
        ? labels.map((l, i) => (
            <text
              key={i}
              x={pts[i][0]}
              y={height - labelSize * 0.5}
              textAnchor="middle"
              fontFamily={theme.body}
              fontSize={labelSize}
              fill={theme.palette.muted}
            >
              {l}
            </text>
          ))
        : null}
    </svg>
  );
};

// ---------------- DonutChart ----------------
export const DonutChart: React.FC<{
  data: Datum[];
  size?: number;
  thickness?: number;
  delay?: number;
  duration?: number;
  children?: React.ReactNode; // محتوى في المنتصف
}> = ({data, size = 520, thickness = 70, delay = 0, duration = 1.4, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const colors = useSeriesColors();
  const P =
    interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease.inOut,
    }) * 100;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  let cum = 0;
  return (
    <div style={{position: "relative", width: size, height: size}}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={alpha(theme.palette.text, 0.07)} strokeWidth={thickness} />
        {data.map((d, i) => {
          const share = (d.value / total) * 100;
          const len = Math.max(0, Math.min(share, P - cum));
          const start = cum;
          cum += share;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={resolveColor(theme, d.color ?? colors[i % colors.length])}
              strokeWidth={thickness}
              pathLength={100}
              strokeDasharray={`${len} ${100 - len}`}
              strokeDashoffset={-start}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
        })}
      </svg>
      <div style={{position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center"}}>
        {children}
      </div>
    </div>
  );
};

// ---------------- ProgressRing ----------------
export const ProgressRing: React.FC<{
  value: number; // 0..100
  size?: number;
  thickness?: number;
  color?: string;
  delay?: number;
  duration?: number;
  children?: React.ReactNode;
}> = ({value, size = 420, thickness = 40, color = "accent", delay = 0, duration = 1.4, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const t = interpolate(frame, [delay * fps, (delay + duration) * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.out,
  });
  const r = (size - thickness) / 2;
  const len = clamp01(value / 100) * 100 * t;
  return (
    <div style={{position: "relative", width: size, height: size}}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={alpha(theme.palette.text, 0.08)} strokeWidth={thickness} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={resolveColor(theme, color)}
          strokeWidth={thickness}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${len} ${100 - len}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div style={{position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center"}}>
        {children}
      </div>
    </div>
  );
};
