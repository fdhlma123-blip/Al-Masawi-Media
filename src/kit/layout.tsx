import React from "react";
import {AbsoluteFill} from "remotion";
import {FontName, Palette, PaletteName, ThemeProvider, useTheme} from "./themes";

// ---------------- Stage: جذر الفيديو (ألوان + خط + اتجاه RTL + خلفية) ----------------
const StageInner: React.FC<{background?: React.ReactNode; children: React.ReactNode}> = ({background, children}) => {
  const t = useTheme();
  return (
    <AbsoluteFill style={{backgroundColor: t.palette.bg, color: t.palette.text, direction: "rtl", fontFamily: t.body}}>
      {background}
      {children}
    </AbsoluteFill>
  );
};

export const Stage: React.FC<{
  palette?: PaletteName;
  font?: FontName;
  headingFont?: FontName;
  customPalette?: Partial<Palette>;
  background?: React.ReactNode;
  children: React.ReactNode;
}> = ({palette, font, headingFont, customPalette, background, children}) => (
  <ThemeProvider palette={palette} font={font} headingFont={headingFont} custom={customPalette}>
    <StageInner background={background}>{children}</StageInner>
  </ThemeProvider>
);

// ---------------- Safe: هوامش آمنة (يترك مساحة للترجمة بالأسفل) ----------------
export const Safe: React.FC<{
  children: React.ReactNode;
  x?: number;
  top?: number;
  bottom?: number;
  style?: React.CSSProperties;
}> = ({children, x = 140, top = 90, bottom = 220, style}) => (
  <AbsoluteFill style={{padding: `${top}px ${x}px ${bottom}px`, boxSizing: "border-box", ...style}}>{children}</AbsoluteFill>
);

type FlexProps = {
  children?: React.ReactNode;
  gap?: number;
  align?: React.CSSProperties["alignItems"];
  justify?: React.CSSProperties["justifyContent"];
  wrap?: boolean;
  style?: React.CSSProperties;
};

export const Stack: React.FC<FlexProps> = ({children, gap = 24, align, justify, wrap, style}) => (
  <div style={{display: "flex", flexDirection: "column", gap, alignItems: align, justifyContent: justify, flexWrap: wrap ? "wrap" : undefined, ...style}}>
    {children}
  </div>
);

// في RTL أول عنصر في Row يظهر على اليمين
export const Row: React.FC<FlexProps> = ({children, gap = 24, align, justify, wrap, style}) => (
  <div style={{display: "flex", flexDirection: "row", gap, alignItems: align, justifyContent: justify, flexWrap: wrap ? "wrap" : undefined, ...style}}>
    {children}
  </div>
);

export const Center: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={{display: "flex", alignItems: "center", justifyContent: "center", ...style}}>{children}</AbsoluteFill>
);

export const Grid: React.FC<{
  children: React.ReactNode;
  cols?: number;
  gap?: number;
  style?: React.CSSProperties;
}> = ({children, cols = 2, gap = 32, style}) => (
  <div style={{display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, ...style}}>{children}</div>
);

export const Spacer: React.FC<{size?: number}> = ({size = 40}) => <div style={{height: size, width: size, flexShrink: 0}} />;
