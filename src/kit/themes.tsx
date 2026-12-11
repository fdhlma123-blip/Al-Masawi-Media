import React, {createContext, useContext} from "react";
import {loadFont as loadCairo} from "@remotion/google-fonts/Cairo";
import {loadFont as loadTajawal} from "@remotion/google-fonts/Tajawal";
import {loadFont as loadPlex} from "@remotion/google-fonts/IBMPlexSansArabic";
import {loadFont as loadAlmarai} from "@remotion/google-fonts/Almarai";
import {loadFont as loadKufi} from "@remotion/google-fonts/NotoKufiArabic";
import {loadFont as loadChanga} from "@remotion/google-fonts/Changa";
import {loadFont as loadMessiri} from "@remotion/google-fonts/ElMessiri";
import {loadFont as loadAmiri} from "@remotion/google-fonts/Amiri";
import {loadFont as loadLalezar} from "@remotion/google-fonts/Lalezar";

// ---------------- الخطوط ----------------
// تُحمَّل عند أول استخدام فقط. Cairo يُحمَّل دائماً كخط احتياطي (يدعم اللاتينية).
const FONT_LOADERS = {
  cairo: () => loadCairo("normal", {weights: ["400", "700", "900"], subsets: ["arabic", "latin"]}).fontFamily,
  tajawal: () => loadTajawal("normal", {weights: ["400", "700", "900"], subsets: ["arabic", "latin"]}).fontFamily,
  plex: () => loadPlex("normal", {weights: ["400", "700"], subsets: ["arabic"]}).fontFamily,
  almarai: () => loadAlmarai("normal", {weights: ["400", "700"], subsets: ["arabic"]}).fontFamily,
  kufi: () => loadKufi("normal", {weights: ["400", "700"], subsets: ["arabic"]}).fontFamily,
  changa: () => loadChanga("normal", {weights: ["400", "700"], subsets: ["arabic"]}).fontFamily,
  messiri: () => loadMessiri("normal", {weights: ["400", "700"], subsets: ["arabic"]}).fontFamily,
  amiri: () => loadAmiri("normal", {weights: ["400", "700"], subsets: ["arabic"]}).fontFamily,
  lalezar: () => loadLalezar("normal", {weights: ["400"], subsets: ["arabic"]}).fontFamily,
};

export type FontName = keyof typeof FONT_LOADERS;
export const fontNames = Object.keys(FONT_LOADERS) as FontName[];

const fontCache: Partial<Record<FontName, string>> = {};
export const resolveFont = (name: FontName): string => {
  let family = fontCache[name];
  if (!family) {
    family = FONT_LOADERS[name]();
    fontCache[name] = family;
  }
  const fallback = name === "cairo" ? "" : `, ${resolveFont("cairo")}`;
  return `${family}${fallback}, sans-serif`;
};

// ---------------- الألوان ----------------
export type Palette = {
  bg: string;
  bg2: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  good: string;
  bad: string;
};

export type PaletteName =
  | "midnight"
  | "sunrise"
  | "paper"
  | "neon"
  | "forest"
  | "royal"
  | "ocean"
  | "mono";

export const palettes: Record<PaletteName, Palette> = {
  midnight: {bg: "#0B1020", bg2: "#151C33", surface: "#18203A", text: "#F4F6FF", muted: "#9AA6C7", accent: "#4DE1C1", accent2: "#7C5CFF", good: "#4ADE80", bad: "#FB7185"},
  sunrise: {bg: "#1A0F1F", bg2: "#2B1530", surface: "#34193A", text: "#FFF4EC", muted: "#D9B8C4", accent: "#FF8A4C", accent2: "#FF4D8D", good: "#7EE787", bad: "#FF6B6B"},
  paper: {bg: "#F7F4EE", bg2: "#EFEAE0", surface: "#FFFFFF", text: "#1D1B18", muted: "#6B665C", accent: "#D9480F", accent2: "#1C7ED6", good: "#2F9E44", bad: "#E03131"},
  neon: {bg: "#07070D", bg2: "#10101C", surface: "#14142A", text: "#F5F5FF", muted: "#8E8EB5", accent: "#00F0FF", accent2: "#FF2BD6", good: "#39FF88", bad: "#FF4D6D"},
  forest: {bg: "#0D1B14", bg2: "#14281D", surface: "#183024", text: "#EAF7EE", muted: "#9DBBA8", accent: "#8BE36B", accent2: "#F2C94C", good: "#8BE36B", bad: "#FF7A59"},
  royal: {bg: "#0E1530", bg2: "#16204A", surface: "#1B2756", text: "#F3F6FF", muted: "#A3B0DE", accent: "#F5C451", accent2: "#5AA9FF", good: "#5EE6A8", bad: "#FF7B8A"},
  ocean: {bg: "#06202B", bg2: "#0B3445", surface: "#0F4157", text: "#EAF9FF", muted: "#8FC1D4", accent: "#35D0FF", accent2: "#2DE2A6", good: "#2DE2A6", bad: "#FF8F7A"},
  mono: {bg: "#0A0A0A", bg2: "#161616", surface: "#1E1E1E", text: "#FAFAFA", muted: "#9A9A9A", accent: "#FFFFFF", accent2: "#BDBDBD", good: "#CFCFCF", bad: "#8A8A8A"},
};
export const paletteNames = Object.keys(palettes) as PaletteName[];

// "#RRGGBB" + شفافية 0..1
export const alpha = (hex: string, a: number): string =>
  `${hex}${Math.round(Math.min(1, Math.max(0, a)) * 255).toString(16).padStart(2, "0")}`;

// ---------------- السياق ----------------
export type Theme = {
  palette: Palette;
  paletteName: PaletteName;
  body: string;
  heading: string;
};

export const makeTheme = (
  paletteName: PaletteName = "midnight",
  font: FontName = "cairo",
  headingFont?: FontName,
  custom?: Partial<Palette>
): Theme => ({
  palette: {...palettes[paletteName], ...custom},
  paletteName,
  body: resolveFont(font),
  heading: resolveFont(headingFont ?? font),
});

const ThemeContext = createContext<Theme | null>(null);

export const ThemeProvider: React.FC<{
  palette?: PaletteName;
  font?: FontName;
  headingFont?: FontName;
  custom?: Partial<Palette>;
  children: React.ReactNode;
}> = ({palette = "midnight", font = "cairo", headingFont, custom, children}) => (
  <ThemeContext.Provider value={makeTheme(palette, font, headingFont, custom)}>
    {children}
  </ThemeContext.Provider>
);

export const useTheme = (): Theme => {
  const t = useContext(ThemeContext);
  return t ?? makeTheme();
};

export type ColorKey = "text" | "muted" | "accent" | "accent2" | "good" | "bad";
export const resolveColor = (theme: Theme, c: string): string =>
  (["text", "muted", "accent", "accent2", "good", "bad"] as string[]).includes(c)
    ? theme.palette[c as ColorKey]
    : c;
