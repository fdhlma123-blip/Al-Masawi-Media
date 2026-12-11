import React from "react";
import {Audio, Sequence, staticFile, useVideoConfig} from "remotion";

// مؤثر صوتي عند ثانية محددة من المشهد. الملف داخل public/ (مثال: "sfx/whoosh.mp3")
export const Sfx: React.FC<{src: string; at?: number; volume?: number}> = ({src, at = 0, volume = 0.6}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(src)} volume={volume} />
    </Sequence>
  );
};
