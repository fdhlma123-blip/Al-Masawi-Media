import {TransitionSpec, transitionFrames} from "../kit";
import type {SceneDef, SceneTiming, VideoDef} from "./types";

export const LEAD = 0.25; // ثانية صمت قبل بدء الكلام بعد انتهاء الانتقال الداخل
export const TAIL = 0.6; // ثانية بعد انتهاء الكلام قبل بدء الانتقال الخارج
export const DEFAULT_SECONDS = 4;

export type PlannedScene = {
  def: SceneDef;
  timing?: SceneTiming;
  frames: number; // الطول الكلي للمشهد داخل TransitionSeries
  tin: number; // إطارات الانتقال الداخل
  tout: number; // إطارات الانتقال الخارج
  narrationStart: number; // إطار بداية الصوت من بداية المشهد
  audioFrames: number;
  transition?: TransitionSpec;
};

export type Plan = {
  fps: number;
  width: number;
  height: number;
  scenes: PlannedScene[];
  total: number;
};

export const planVideo = (def: VideoDef): Plan => {
  const fps = def.fps ?? 30;
  const width = def.width ?? 1920;
  const height = def.height ?? 1080;
  const n = def.scenes.length;

  // الطول الأساسي لكل مشهد (بدون الانتقالات)
  const body = def.scenes.map((s) => {
    const t = def.timing.scenes[s.id];
    return t ? Math.round((LEAD + t.audioSec + TAIL) * fps) : Math.round((s.seconds ?? DEFAULT_SECONDS) * fps);
  });

  // الانتقال بعد كل مشهد (ماعدا الأخير)، مقيّد بنصف أقصر مشهدين مجاورين
  const trans: number[] = def.scenes.map((s, i) => {
    if (i >= n - 1 || !s.transition) return 0;
    const want = transitionFrames(s.transition, fps);
    return Math.max(1, Math.min(want, Math.floor(Math.min(body[i], body[i + 1]) / 2)));
  });

  const scenes: PlannedScene[] = def.scenes.map((s, i) => {
    const t = def.timing.scenes[s.id];
    const tin = i > 0 ? trans[i - 1] : 0;
    const tout = trans[i];
    return {
      def: s,
      timing: t,
      tin,
      tout,
      frames: tin + body[i] + tout,
      narrationStart: tin + Math.round(LEAD * fps),
      audioFrames: t ? Math.ceil(t.audioSec * fps) : 0,
      transition: s.transition,
    };
  });

  const total =
    scenes.reduce((sum, s) => sum + s.frames, 0) - trans.reduce((sum, x) => sum + x, 0);
  return {fps, width, height, scenes, total: Math.max(1, total)};
};
