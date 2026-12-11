import React from "react";
import {
  Badge, BgGradient, BgGrid, BgParticles, Card, Icon, Loop,
  Reveal, Row, Rule, Safe, Stack, Text, useCue,
} from "../../kit";
import type {Timing, VideoDef} from "../../engine/types";
import timing from "./timing.json";

const C = {
  bg: "#07111F", bg2: "#0B1C30", surface: "#10283D",
  text: "#F2F7FC", muted: "#9BB1C5", accent: "#35D6E8",
  accent2: "#FFB454", good: "#6CE0B0", bad: "#FF647C",
};

const Intro: React.FC = () => {
  const stop = useCue("توقف", 3.8);
  return <Safe x={86} top={150} bottom={300}>
    <Stack gap={46} justify="center" style={{height:"100%"}}>
      <Badge color="accent2" size={34}>تحقيق تقني · AI AGENTS</Badge>
      <Reveal anim="slideFromRight" spring="snappy">
        <Text size={82} weight={900} heading>لماذا يرفض</Text>
        <Text size={92} weight={900} color="accent" heading>الوكيل الذكي؟</Text>
      </Reveal>
      <Reveal delay={0.55} anim="fade">
        <Text size={43} color="muted">تشريح الجسر بين النموذج والأدوات</Text>
      </Reveal>
      <Card variant="glass" padding={34} radius={28}>
        <Row align="center" gap={22}>
          <Icon name="code" size={64} color="accent2"/>
          <Stack gap={8} style={{flex:1}}>
            <Text size={32} color="muted">tool call → permission → execution</Text>
            <Text size={42} weight={800} color="bad">ACCESS BLOCKED</Text>
          </Stack>
          <Reveal delay={stop} anim="pop" spring="bouncy">
            <Icon name="lock" size={72} color="bad" draw/>
          </Reveal>
        </Row>
      </Card>
      <Text size={35} color="muted">المشكلة قد لا تكون في ذكاء النموذج… بل في طبقة التنفيذ.</Text>
    </Stack>
  </Safe>;
};

const Bridge: React.FC = () => {
  const c1=useCue("عميل إم سي بي",1.8), c2=useCue("الخادم",3.4), c3=useCue("النتيجة",5.5);
  const nodes=[{n:"النموذج",sub:"يختار الأداة",icon:"cpu",t:0.4},{n:"MCP CLIENT",sub:"يربط ويطلب",icon:"code",t:c1},{n:"MCP SERVER",sub:"يعرض وينفذ",icon:"server",t:c2},{n:"الأداة",sub:"ملف · متصفح · API",icon:"terminal",t:4.5}];
  return <Safe x={80} top={120} bottom={300}>
    <Stack gap={30} justify="center" style={{height:"100%"}}>
      <Badge>مسار التنفيذ</Badge>
      <Text size={66} weight={900} heading>من الفكرة إلى الأثر</Text>
      {nodes.map((n,i)=><React.Fragment key={n.n}>
        <Reveal delay={n.t} anim="slideFromRight" spring="snappy">
          <Card variant="glass" padding={25} radius={24}>
            <Row align="center" gap={28}>
              <Icon name={n.icon as any} size={74} color={i===2?"accent2":"accent"} draw/>
              <Stack gap={4} style={{flex:1}}>
                <Text size={36} weight={900}>{n.n}</Text>
                <Text size={28} color="muted">{n.sub}</Text>
              </Stack>
              <Badge color={i===2?"accent2":"accent"}>{i+1}</Badge>
            </Row>
          </Card>
        </Reveal>
        {i<3?<Reveal delay={n.t+0.25} anim="fade"><div style={{paddingRight:52}}><Icon name="arrowDown" size={42} color="accent2"/></div></Reveal>:null}
      </React.Fragment>)}
      <Reveal delay={c3} anim="slideUp">
        <Card variant="accent" padding={24}><Text size={34} weight={900} align="center">نتيجة الأداة تعود إلى النموذج</Text></Card>
      </Reveal>
    </Stack>
  </Safe>;
};

const Anatomy: React.FC = () => {
  const cues=[useCue("اكتشاف",0.8),useCue("اختيار",1.8),useCue("الموافقة",2.8),useCue("التحقق",3.8),useCue("التنفيذ",4.8),useCue("النتيجة",5.8)];
  const steps=[["01","اكتشاف الأداة","tools/list"],["02","اختيار الاستدعاء","tool + arguments"],["03","موافقة المستخدم","allow / deny"],["04","فحص المدخلات","schema validation"],["05","تنفيذ الأداة","tools/call"],["06","قراءة النتيجة","result / isError"]];
  return <Safe x={82} top={120} bottom={300}>
    <Stack gap={26} justify="center" style={{height:"100%"}}>
      <Badge color="accent2">تشريح البروتوكول</Badge>
      <Text size={64} weight={900} heading>ست محطات…</Text>
      <Text size={52} color="accent" weight={900}>وكل واحدة بوابة</Text>
      {steps.map((s,i)=><Reveal key={s[0]} delay={cues[i]} anim="slideFromRight" spring="snappy">
        <Row align="center" gap={20}>
          <Text size={36} color="accent2" weight={900}>{s[0]}</Text>
          <Card variant="glass" padding={20} radius={20} >
            <Row align="center" gap={12}>
              <Stack gap={2} style={{flex:1}}>
                <Text size={34} weight={800}>{s[1]}</Text>
                <Text size={24} color="muted">{s[2]}</Text>
              </Stack>
              <Icon name={i===2?"shield":i===4?"bolt":"check"} size={38} color={i===2?"accent2":"good"}/>
            </Row>
          </Card>
        </Row>
      </Reveal>)}
    </Stack>
  </Safe>;
};

const Failures: React.FC = () => {
  const items=[["SERVER OFFLINE","الخادم غير متصل","globe"],["BAD ARGUMENTS","المدخلات لا تطابق المخطط","code"],["APPROVAL DENIED","الموافقة مرفوضة","lock"],["TIMEOUT / TOOL ERROR","انتهت المهلة أو فشل التنفيذ","clock"]];
  return <Safe x={82} top={150} bottom={300}>
    <Stack gap={34} justify="center" style={{height:"100%"}}>
      <Badge color="bad">أين يتوقف المسار؟</Badge>
      <Text size={68} weight={900} heading>أربعة أعطال شائعة</Text>
      {items.map((x,i)=><Reveal key={x[0]} delay={0.6+i*0.65} anim="slideFromRight" spring="snappy">
        <Card variant="glass" padding={26} radius={24} style={{borderRight:"7px solid "+C.bad}}>
          <Row align="center" gap={22}>
            <Icon name={x[2] as any} size={62} color="bad"/>
            <Stack gap={6} style={{flex:1}}>
              <Text size={29} color="bad" weight={900}>{x[0]}</Text>
              <Text size={36} weight={800}>{x[1]}</Text>
            </Stack>
            <Icon name="close" size={34} color="bad"/>
          </Row>
        </Card>
      </Reveal>)}
      <Text size={29} color="muted">خطأ البروتوكول ليس هو نفسه خطأ تنفيذ الأداة.</Text>
    </Stack>
  </Safe>;
};

const Experiment: React.FC = () => {
  return <Safe x={70} top={130} bottom={300}>
    <Stack gap={30} justify="center" style={{height:"100%"}}>
      <Badge color="accent2">اختبار قابل للتكرار</Badge>
      <Text size={61} weight={900} heading>لا تصدّق رسالة النجاح</Text>
      <Text size={31} color="muted">Gemini CLI + خادم MCP محلي</Text>
      <Card variant="glass" padding={26} radius={24}>
        <Text size={30} color="bad" weight={900}>قبل: تحقق شكلي</Text>
        <Stack gap={10}>
          <Text size={29}>tool call: write_file</Text>
          <Text size={29} color="muted">model says: تم بنجاح</Text>
          <Text size={29} color="bad">الملف لم يُفحص فعلياً</Text>
        </Stack>
      </Card>
      <Reveal delay={1.5} anim="pop" spring="bouncy">
        <div style={{display:"flex",justifyContent:"center"}}><Icon name="arrowDown" size={52} color="accent2"/></div>
      </Reveal>
      <Card variant="glass" padding={26} radius={24} style={{border:"2px solid "+C.good}}>
        <Text size={30} color="good" weight={900}>بعد: تحقق صارم</Text>
        <Stack gap={10}>
          <Text size={28}>✓ سجل الاستدعاء والوسائط</Text>
          <Text size={28}>✓ نتيجة الأداة و isError</Text>
          <Text size={28}>✓ فحص الملف وشرط ما بعد التنفيذ</Text>
        </Stack>
      </Card>
      <Text size={25} color="muted">الزمن وعدد الإخفاقات: تُملأ من سجل تشغيل حقيقي، لا أرقام مفترضة.</Text>
    </Stack>
  </Safe>;
};

const Checklist: React.FC = () => {
  const cue=useCue("الدليل",3.8);
  return <Safe x={82} top={150} bottom={300}>
    <Stack gap={42} justify="center" align="center" style={{height:"100%"}}>
      <Loop kind="float" amount={10}><Icon name="shield" size={170} color="good" draw/></Loop>
      <Text size={66} weight={900} align="center" heading>الذكاء يقترح</Text>
      <Text size={76} color="good" weight={900} align="center}>والدليل يثبت</Text>
      <div style={{width:700,height:8,backgroundColor:C.accent2,borderRadius:8}}/>
      <Text size={36} align="center">اتصال ثم صلاحية ثم استدعاء ثم نتيجة ثم تحقق مستقل</Text>
      <Reveal delay={cue} anim="pop" spring="bouncy">
        <Badge color="good" size={36}>تحقق من الأثر… لا من الوعد</Badge>
      </Reveal>
    </Stack>
  </Safe>;
};

export const mcpAgentAnatomy: VideoDef = {
  id: "mcp-agent-anatomy",
  width: 1080,
  height: 1920,
  fps: 30,
  palette: "midnight",
  customPalette: C,
  font: "cairo",
  headingFont: "plex",
  background: <><BgGradient colorA="#07364A" colorB="#18233C" strength={0.28}/><BgGrid size={76} color="#B8F5FF" opacity={0.055}/><BgParticles count={24} color="#35D6E8" size={4} opacity={0.35}/></>,
  captions: {style:"pill", size:34, position:"bottom", chunk:5},
  timing: timing as unknown as Timing,
  scenes: [
    {id:"hook",Component:Intro,transition:{type:"wipe",direction:"from-left",seconds:0.55}},
    {id:"bridge",Component:Bridge,transition:{type:"slide",direction:"from-left",seconds:0.55}},
    {id:"anatomy",Component:Anatomy,transition:{type:"wipe",direction:"from-left",seconds:0.55}},
    {id:"failure",Component:Failures,transition:{type:"flip",direction:"from-left",seconds:0.5}},
    {id:"experiment",Component:Experiment,transition:{type:"slide",direction:"from-left",seconds:0.55}},
    {id:"checklist",Component:Checklist},
  ],
};
