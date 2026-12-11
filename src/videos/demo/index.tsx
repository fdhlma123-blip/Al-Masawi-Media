import React from "react";
import {
  At,
  Arrow,
  Badge,
  BgAurora,
  BgGradient,
  BgGrid,
  BgParticles,
  Camera,
  Card,
  CountUp,
  Icon,
  IconName,
  LineChart,
  Loop,
  Marker,
  ProgressRing,
  Reveal,
  Row,
  Rule,
  Safe,
  Stack,
  Text,
  WipeText,
  WordReveal,
  useCue,
} from "../../kit";
import type {Timing, VideoDef} from "../../engine/types";
import timing from "./timing.json";

// هذا الفيديو مجرد عرض لاستخدام المكتبة. لا تنسخ اختياراته (الألوان/الحركات/الانتقالات)؛
// اختر لكل فيديو جديد ما يناسب موضوعه.

const Intro: React.FC = () => {
  const cue = useCue("مجاناً", 2.5);
  return (
    <Safe>
      <Stack gap={36} justify="center" style={{height: "100%"}}>
        <Reveal anim="slideFromRight" spring="snappy">
          <Badge>موشن جرافيك</Badge>
        </Reveal>
        <WipeText size="xxl" weight={900} delay={0.25}>
          موشن جرافيك بالذكاء الاصطناعي
        </WipeText>
        <Reveal delay={cue} anim="pop" spring="bouncy">
          <Text size="xl" color="accent">
            <Marker delay={cue + 0.2}>مجاناً بالكامل</Marker>
          </Text>
        </Reveal>
      </Stack>
    </Safe>
  );
};

const STEPS: {icon: IconName; title: string; cue: string}[] = [
  {icon: "bulb", title: "سكربت", cue: "سكربت"},
  {icon: "mic", title: "صوت", cue: "صوت"},
  {icon: "sparkle", title: "رسوم متحركة", cue: "رسوم"},
  {icon: "cpu", title: "رندر تلقائي", cue: "رندر"},
];

const Steps: React.FC = () => {
  const cues = [useCue(STEPS[0].cue, 1.2), useCue(STEPS[1].cue, 2.2), useCue(STEPS[2].cue, 3.2), useCue(STEPS[3].cue, 4.2)];
  return (
    <Safe>
      <Stack gap={56} justify="center" style={{height: "100%"}}>
        <WordReveal text="أربع خطوات فقط" size="xl" weight={900} highlight={["فقط"]} />
        <Row gap={32} style={{width: "100%"}}>
          {STEPS.map((s, i) => (
            <div key={s.title} style={{flex: 1}}>
              <Reveal delay={cues[i]} anim={i % 2 ? "slideUp" : "slideDown"} spring="snappy">
                <Card variant="glass" padding={40}>
                  <Stack gap={24} align="center">
                    <Icon name={s.icon} size={110} draw delay={cues[i] + 0.15} />
                    <Text size="md" align="center">
                      {s.title}
                    </Text>
                  </Stack>
                </Card>
              </Reveal>
            </div>
          ))}
        </Row>
      </Stack>
    </Safe>
  );
};

const Numbers: React.FC = () => (
  <Safe>
    <Row gap={90} align="center" justify="center" style={{height: "100%"}}>
      <ProgressRing value={100} size={520} thickness={46} delay={0.3}>
        <Text size="xxl" weight={900} color="accent">
          <CountUp to={100} suffix="%" delay={0.3} />
        </Text>
      </ProgressRing>
      <Stack gap={28} style={{flex: 1}}>
        <Reveal anim="slideFromRight">
          <Text size="lg" weight={900}>
            تكلفة الإنتاج
          </Text>
        </Reveal>
        <Rule delay={0.4} />
        {/* أرقام توضيحية فقط */}
        <LineChart values={[9, 7, 6, 3, 1]} width={900} height={420} delay={0.6} />
      </Stack>
    </Row>
  </Safe>
);

const Outro: React.FC = () => (
  <Camera from={{scale: 1}} to={{scale: 1.08}}>
    <Safe>
      <Stack gap={40} justify="center" align="center" style={{height: "100%"}}>
        <Loop kind="float">
          <WipeText size="xxl" weight={900} align="center" from="bottom">
            جرّب الآن
          </WipeText>
        </Loop>
        <At t={0.8}>
          <Reveal anim="blur">
            <Text size="lg" color="muted" align="center">
              واصنع فيديوهاتك بنفسك
            </Text>
          </Reveal>
        </At>
      </Stack>
    </Safe>
    <Arrow from={[300, 880]} to={[700, 760]} curve={80} delay={1.2} />
  </Camera>
);

export const demo: VideoDef = {
  id: "demo",
  palette: "midnight",
  font: "cairo",
  background: (
    <>
      <BgGradient />
      <BgGrid />
    </>
  ),
  captions: {style: "pill"},
  timing: timing as unknown as Timing,
  scenes: [
    {id: "intro", Component: Intro, transition: {type: "slide", direction: "from-left", seconds: 0.6}},
    {id: "steps", Component: Steps, transition: {type: "wipe", direction: "from-left", seconds: 0.7}},
    {id: "numbers", Component: Numbers, transition: {type: "fade", seconds: 0.6}},
    {id: "outro", Component: Outro, background: <BgParticles count={30} />},
  ],
};
