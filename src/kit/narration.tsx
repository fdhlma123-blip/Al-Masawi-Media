import React, {createContext, useContext} from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {useTheme} from "./themes";
import {normalizeText} from "./utils";

export type Word = {text: string; start: number; end: number};

// معلومات المشهد الحالي: توقيت الكلمات المنطوقة (بالثواني من بداية الصوت)
export type SceneInfo = {
  words: Word[];
  narrationStart: number; // ثانية بداية الصوت من بداية المشهد
  audioSec: number;
  hasAudio: boolean;
  durationSec: number;
};

export const SceneContext = createContext<SceneInfo>({
  words: [],
  narrationStart: 0,
  audioSec: 0,
  hasAudio: false,
  durationSec: 0,
});
export const useScene = (): SceneInfo => useContext(SceneContext);

const same = (w: string, t: string) => w === t || (t.length >= 3 && w.includes(t));

// يعيد ثانية نطق كلمة/عبارة (نسبةً لبداية المشهد) أو null
export const findCue = (info: SceneInfo, query: string, occurrence = 0): number | null => {
  const tokens = query.split(/\s+/).map(normalizeText).filter(Boolean);
  if (!tokens.length || !info.words.length) return null;
  let seen = 0;
  for (let i = 0; i <= info.words.length - tokens.length; i++) {
    let ok = true;
    for (let j = 0; j < tokens.length; j++) {
      if (!same(normalizeText(info.words[i + j].text), tokens[j])) {
        ok = false;
        break;
      }
    }
    if (ok) {
      if (seen === occurrence) return info.narrationStart + info.words[i].start;
      seen++;
    }
  }
  return null;
};

// الاستخدام: const t = useCue("مجاناً", 2);  ثم  <Reveal delay={t}>
// fallback = الثانية التي تُستخدم إن لم يوجد صوت أو لم تُوجد الكلمة.
export const useCue = (query: string, fallback = 0, occurrence = 0): number => {
  const info = useScene();
  return findCue(info, query, occurrence) ?? fallback;
};

// ---------------- Captions ----------------
export const Captions: React.FC<{
  style?: "pill" | "karaoke" | "minimal";
  size?: number;
  position?: "bottom" | "top" | "center";
  chunk?: number;
}> = ({style = "pill", size = 48, position = "bottom", chunk = 5}) => {
  const info = useScene();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const words = info.words;
  if (!words.length) return null;

  const t = frame / fps - info.narrationStart;
  const chunks: Word[][] = [];
  for (let i = 0; i < words.length; i += chunk) chunks.push(words.slice(i, i + chunk));
  let idx = 0;
  chunks.forEach((c, i) => {
    if (t >= c[0].start - 0.05) idx = i;
  });
  if (t < chunks[0][0].start - 0.3 || t > words[words.length - 1].end + 0.7) return null;

  const active = chunks[idx];
  const pos: React.CSSProperties =
    position === "bottom" ? {bottom: 70} : position === "top" ? {top: 70} : {top: "50%", transform: "translateY(-50%)"};
  const box: React.CSSProperties =
    style === "pill"
      ? {background: "rgba(0,0,0,0.62)", padding: "16px 38px", borderRadius: 26, fontWeight: 700, fontSize: size}
      : style === "karaoke"
      ? {fontWeight: 900, fontSize: size * 1.2, textShadow: "0 4px 26px rgba(0,0,0,0.75)"}
      : {fontWeight: 400, fontSize: size * 0.9, textShadow: "0 2px 14px rgba(0,0,0,0.8)"};
  const base = style === "pill" ? "#FFFFFF" : "#FFFFFF";

  return (
    <div style={{position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", direction: "rtl", ...pos}}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 14,
          maxWidth: 1500,
          fontFamily: theme.body,
          lineHeight: 1.45,
          ...box,
        }}
      >
        {active.map((w, i) => {
          const on = t >= w.start && t < w.end;
          return (
            <span
              key={i}
              style={{
                color: on ? theme.palette.accent : base,
                display: "inline-block",
                transform: style === "karaoke" && on ? "scale(1.08)" : undefined,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
