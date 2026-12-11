import React from "react";
import {Img, OffthreadVideo, staticFile} from "remotion";

// صورة من public/ (مثال: src="images/logo.png")
export const Pic: React.FC<{
  src: string;
  width?: number | string;
  height?: number | string;
  fit?: "cover" | "contain";
  radius?: number;
  style?: React.CSSProperties;
}> = ({src, width, height, fit = "cover", radius = 0, style}) => (
  <Img src={staticFile(src)} style={{width, height, objectFit: fit, borderRadius: radius, ...style}} />
);

// مقطع فيديو من public/ (مثال: src="clips/demo.mp4")
export const Clip: React.FC<{
  src: string;
  width?: number | string;
  height?: number | string;
  fit?: "cover" | "contain";
  radius?: number;
  muted?: boolean;
  volume?: number;
  style?: React.CSSProperties;
}> = ({src, width, height, fit = "cover", radius = 0, muted = true, volume = 1, style}) => (
  <OffthreadVideo
    src={staticFile(src)}
    muted={muted}
    volume={volume}
    style={{width, height, objectFit: fit, borderRadius: radius, ...style}}
  />
);
