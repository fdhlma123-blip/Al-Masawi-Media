import React from "react";
import {Composition} from "remotion";
import {VideoRunner} from "./engine/VideoRunner";
import {planVideo} from "./engine/plan";
import {videos} from "./videos";

// يُسجَّل كل فيديو في src/videos/index.ts كـ Composition باسمه (id)
const entries = videos.map((def) => {
  const plan = planVideo(def);
  const Comp: React.FC = () => <VideoRunner def={def} />;
  return {def, plan, Comp};
});

export const Root: React.FC = () => (
  <>
    {entries.map(({def, plan, Comp}) => (
      <Composition
        key={def.id}
        id={def.id}
        component={Comp}
        durationInFrames={plan.total}
        fps={plan.fps}
        width={plan.width}
        height={plan.height}
      />
    ))}
  </>
);
