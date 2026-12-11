# فهرس مكتبة `src/kit` — كل ما يمكنك الاختيار منه

الاستيراد دائماً: `import {…} from "../../kit"` (من داخل `src/videos/<name>/`).
الأزمنة كلها **بالثواني من بداية المشهد** (أو من بداية `<At>` إن كنت بداخله).

## 1) الهوية البصرية (`themes`)
- **لوحات الألوان** `palette`: `midnight` `sunrise` `paper`(فاتح) `neon` `forest` `royal` `ocean` `mono`.
  يمكن تعديل ألوان منها بـ `customPalette` في `VideoDef`.
  مفاتيح اللون: `text muted accent accent2 good bad` (+ `bg bg2 surface` عبر `useTheme().palette`).
- **الخطوط** `font` / `headingFont`: `cairo`(عام) `tajawal`(حديث) `plex`(تقني) `almarai`(نظيف)
  `kufi`(كوفي قوي) `changa`(عصري) `messiri`(كلاسيكي أنيق) `amiri`(نسخ تقليدي) `lalezar`(عناوين ثقيلة).
- `useTheme()` ← `{palette, body, heading}`، و`alpha("#RRGGBB", 0.3)` للشفافية.

## 2) الحركة (`animation`)
- **`<Reveal anim delay spring distance exit exitAt exitDuration inline style>`** يُظهر أي عنصر.
  - `anim`: `none fade slideUp slideDown slideFromRight slideFromLeft scale pop zoomOut blur flipX flipY rotate drop skew wipeFromRight wipeFromLeft wipeUp`
  - `spring`: `smooth`(هادئ) `snappy`(سريع) `bouncy`(نطّ) `gentle`(بطيء ناعم) `stiff`(حاد)
- **`<Stagger each delay anim spring distance itemStyle>`** يُظهر الأبناء تتابعياً.
- **`<At t until>`** يبدأ الأبناء عند ثانية معينة (الزمن يُصفَّر داخله).
- **`<Loop kind speed amount>`** حركة مستمرة: `float pulse spin sway`.
- **`<Camera from to start end easing>`** تكبير/تحريك المشهد كله (`scale x y rotate`).
- `springs`, `ease` (`out in inOut back linear`) للاستخدام المباشر مع `interpolate`.

## 3) النص (`text`)
- **`<Text size weight color align heading>`**: `size` = `xs sm md lg xl xxl` أو رقم.
- **`<WordReveal text each delay anim spring highlight highlightColor align …>`** كلمات متتابعة (آمن للعربية).
- **`<WipeText from="right|left|top|bottom" delay duration …>`** كشف بقناع (بديل آمن للكتابة الآلية).
- **`<Marker mode="highlight|underline" color delay duration>`** تظليل/تسطير يمتد خلف الكلمة.
- **`<CountUp to from delay duration decimals prefix suffix locale="ar|en">`** عدّاد.
- **`<GradientText from to angle>`**.

## 4) العناصر والرسم (`shapes`)
- `<Card variant="solid|glass|outline|accent" padding radius>`، `<Badge color size>`.
- `<Shape kind="circle|square|ring|blob|triangle|pill" size color opacity anim delay style>` (موضع مطلق عبر `style`).
- `<Rule width height color delay from>` خط يمتد.
- `<DrawPath d viewBox width height color strokeWidth delay duration fill>` رسم مسار SVG.
- `<Arrow from=[x,y] to=[x,y] curve color delay duration>` سهم يُرسم (إحداثيات الشاشة).
- `<Icon name size color draw filled delay>`:
  `check close plus menu arrowLeft arrowRight arrowUp arrowDown play star bolt heart clock search globe code user shield bulb trendUp chat download sparkle lock eye mic video cpu money`.

## 5) المخططات (`charts`)
- `<BarChart data=[{label,value,color?}] horizontal delay each max format width height>`
- `<LineChart values labels rtl area dots color delay duration>` (الزمن يمين←يسار افتراضياً)
- `<DonutChart data size thickness delay>…المركز…</DonutChart>`
- `<ProgressRing value=0..100 size thickness color>…المركز…</ProgressRing>`

## 6) التخطيط (`layout`)
`Safe`(هوامش + مساحة ترجمة) · `Stack` · `Row`(أول عنصر يمين) · `Grid cols` · `Center` · `Spacer`.

## 7) الخلفيات (`backgrounds`)
`BgSolid` · `BgGradient` · `BgGrid` · `BgParticles` · `BgAurora` · `Vignette`.
عامة لكل الفيديو عبر `VideoDef.background`، أو لمشهد واحد عبر `SceneDef.background`.

## 8) الانتقالات (`TransitionSpec` على المشهد)
`type`: `fade slide wipe flip clock iris` · `direction`: `from-left from-right from-top from-bottom`
(للأنواع slide/wipe/flip) · `seconds` · `spring: true`.

## 9) المزامنة مع الصوت
- `useCue("كلمة أو عبارة", fallbackSeconds, occurrence?)` ← ثانية نطقها داخل المشهد.
- `useScene()` ← `{words, narrationStart, audioSec, hasAudio, durationSec}`.
- الترجمة تلقائية: `VideoDef.captions = {style:"pill|karaoke|minimal", size, position, chunk}` أو `false`.

## 10) الصوت والوسائط
- `<Sfx src="sfx/whoosh.mp3" at volume>` · موسيقى: `VideoDef.music = {src, volume, fadeIn, fadeOut}`
- `<Pic src="images/x.png">` · `<Clip src="clips/x.mp4">` (الملفات داخل `public/`).

## 11) تعريف الفيديو (`VideoDef` في `src/engine/types.ts`)
`id width height fps palette customPalette font headingFont background captions music timing scenes[]`
والمشهد: `{id, Component, seconds?, transition?, background?}`.
