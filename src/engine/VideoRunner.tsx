import React from "react";
import {Audio, Sequence, interpolate, staticFile, useVideoConfig} from "remotion";
import {TransitionSeries} from "@remotion/transitions";
import {Captions, SceneContext, SceneInfo, Stage, makePresentation, makeTiming} from "../kit";
import {PlannedScene, planVideo} from "./plan";
import type {CaptionOptions, VideoDef} from "./types";

const SceneShell: React.FC<{planned: PlannedScene; captions?: CaptionOptions | false}> = ({planned, captions}) => {
  const {fps} = useVideoConfig();
  const t = planned.timing;
  const info: SceneInfo = {
    words: t?.words ?? [],
    narrationStart: planned.narrationStart / fps,
    audioSec: t?.audioSec ?? 0,
    hasAudio: Boolean(t),
    durationSec: planned.frames / fps,
  };
  const Scene = planned.def.Component;
  return (
    <SceneContext.Provider value={info}>
      {planned.def.background}
      <Scene />
      {t ? (
        <Sequence from={planned.narrationStart} layout="none">
          <Audio src={staticFile(t.audio)} />
        </Sequence>
      ) : null}
      {captions !== false && t?.words?.length ? <Captions {...(captions ?? {})} /> : null}
    </SceneContext.Provider>
  );
};

export const VideoRunner: React.FC<{def: VideoDef}> = ({def}) => {
  const {width, height} = useVideoConfig();
  const plan = planVideo(def);

  const items: React.ReactElement[] = [];
  plan.scenes.forEach((s, i) => {
    items.push(
      <TransitionSeries.Sequence key={`scene-${s.def.id}`} durationInFrames={s.frames}>
        <SceneShell planned={s} captions={def.captions} />
      </TransitionSeries.Sequence>
    );
    if (s.transition && s.tout > 0 && i < plan.scenes.length - 1) {
      items.push(
        <TransitionSeries.Transition
          key={`trans-${i}`}
          presentation={makePresentation(s.transition, width, height)}
          timing={makeTiming(s.transition, s.tout)}
        />
      );
    }
  });

  const music = def.music;
  const fadeIn = (music?.fadeIn ?? 1) * plan.fps;
  const fadeOut = (music?.fadeOut ?? 2) * plan.fps;
  const vol = music?.volume ?? 0.08;

  return (
    <Stage
      palette={def.palette}
      font={def.font}
      headingFont={def.headingFont}
      customPalette={def.customPalette}
      background={def.background}
    >
      {music ? (
        <Audio
          src={staticFile(music.src)}
          loop
          volume={(f) =>
            interpolate(f, [0, fadeIn, plan.total - fadeOut, plan.total], [0, vol, vol, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}
      <TransitionSeries>{items}</TransitionSeries>
    </Stage>
  );
};
