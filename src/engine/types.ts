import type React from "react";
import type {FontName, Palette, PaletteName, TransitionSpec, Word} from "../kit";

export type SceneTiming = {audio: string; audioSec: number; words?: Word[]; hash?: string};
export type Timing = {scenes: Record<string, SceneTiming>};

export type SceneDef = {
  id: string; // يطابق id في script.json
  Component: React.FC;
  seconds?: number; // مدة المشهد إن لم يكن له صوت (الافتراضي 4)
  transition?: TransitionSpec; // الانتقال من هذا المشهد إلى التالي (بدون قيمة = قطع مباشر)
  background?: React.ReactNode; // خلفية خاصة بهذا المشهد فوق الخلفية العامة
};

export type CaptionOptions = {
  style?: "pill" | "karaoke" | "minimal";
  size?: number;
  position?: "bottom" | "top" | "center";
  chunk?: number;
};

export type VideoDef = {
  id: string; // يطابق اسم المجلد داخل src/videos
  width?: number; // الافتراضي 1920
  height?: number; // الافتراضي 1080 (للشورتس: 1080x1920)
  fps?: number; // الافتراضي 30
  palette?: PaletteName;
  customPalette?: Partial<Palette>;
  font?: FontName;
  headingFont?: FontName;
  background?: React.ReactNode; // خلفية عامة تحت كل المشاهد
  captions?: CaptionOptions | false;
  music?: {src: string; volume?: number; fadeIn?: number; fadeOut?: number};
  timing: Timing;
  scenes: SceneDef[];
};
