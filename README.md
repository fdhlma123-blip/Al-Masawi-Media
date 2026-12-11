# Motion Studio — مكتبة موشن جرافيك عربي لوكلاء الذكاء الاصطناعي

لا قوالب ثابتة: المكتبة (`src/kit`) فيها أدوات كثيرة، والوكيل يصمّم لكل فيديو هويته ويركّبه من هذه الأدوات.

## الفكرة
- `src/kit/` مكتبة الحركة والنص والرسوم والمخططات والخلفيات والانتقالات والترجمة.
- `src/engine/` محرك يركّب المشاهد والانتقالات والصوت (لا تحتاج تعديله عادةً).
- `src/videos/<name>/` كل فيديو: `script.json` (السرد) + `index.tsx` (المشاهد بالكود) + `timing.json` (يُولَّد).
- `AGENTS.md` تعليمات الوكيل، و`CATALOG.md` فهرس الأدوات.

## الاستخدام مع Codex / Claude Code
> اقرأ AGENTS.md وCATALOG.md. أنشئ فيديو جديداً اسمه `ai-tools` عن "٥ أدوات ذكاء اصطناعي مجانية"،
> بجمهور عربي تقني، ٦٠ ثانية. صمّم هوية مختلفة عن demo واكتب BRIEF.md أولاً.

## الرندر
على GitHub: Actions ← **Render video** ← اكتب اسم الفيديو ← Run. ثم نزّل الملف من Artifacts.

محلياً:
```bash
npm install && pip install edge-tts      # ويلزم ffmpeg
python scripts/make_voice.py demo
npm run studio
npx remotion render src/index.ts demo out/demo.mp4
```

## ملاحظات
- بعد أول `npm install` ارفع `package-lock.json`.
- ترخيص Remotion المجاني للأفراد والفرق حتى 3 أشخاص.
- لا تحرّك الحروف العربية منفردة ولا تستخدم letterSpacing.
