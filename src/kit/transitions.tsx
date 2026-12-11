import {linearTiming, springTiming} from "@remotion/transitions";
import {fade} from "@remotion/transitions/fade";
import {slide} from "@remotion/transitions/slide";
import {wipe} from "@remotion/transitions/wipe";
import {flip} from "@remotion/transitions/flip";
import {clockWipe} from "@remotion/transitions/clock-wipe";
import {iris} from "@remotion/transitions/iris";

// الانتقال يُعرَّف على المشهد ويعني: "الانتقال من هذا المشهد إلى التالي".
// في العربية الاتجاه الطبيعي للأمام هو from-left.
export type TransitionSpec = {
  type: "fade" | "slide" | "wipe" | "flip" | "clock" | "iris";
  direction?: "from-left" | "from-right" | "from-top" | "from-bottom"; // لـ slide/wipe/flip
  seconds?: number; // الافتراضي 0.6
  spring?: boolean; // توقيت نابض بدل الخطي
};

export const transitionFrames = (spec: TransitionSpec, fps: number): number =>
  Math.max(1, Math.round((spec.seconds ?? 0.6) * fps));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const makePresentation = (spec: TransitionSpec, width: number, height: number): any => {
  const direction = spec.direction ?? "from-left";
  switch (spec.type) {
    case "slide":
      return slide({direction});
    case "wipe":
      return wipe({direction});
    case "flip":
      return flip({direction});
    case "clock":
      return clockWipe({width, height});
    case "iris":
      return iris({width, height});
    case "fade":
    default:
      return fade();
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const makeTiming = (spec: TransitionSpec, frames: number): any =>
  spec.spring
    ? springTiming({config: {damping: 200}, durationInFrames: frames})
    : linearTiming({durationInFrames: frames});
