#!/usr/bin/env python3
"""الاستخدام:  python scripts/make_voice.py <اسم-الفيديو>

يقرأ src/videos/<name>/script.json ويولّد صوتاً لكل مشهد بـ edge-tts،
ثم يكتب src/videos/<name>/timing.json (مدة الصوت + توقيت الكلمات).
المشاهد التي لم يتغير نصها/صوتها تُتخطى (كاش بالـ hash)."""
import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
RETRIES = 3


def probe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", str(path),
    ])
    return float(out.decode().strip())


async def synth_once(text, voice, rate, out: Path):
    try:
        comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    except TypeError:  # إصدارات أقدم
        comm = edge_tts.Communicate(text, voice, rate=rate)
    words = []
    with open(out, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                start = chunk["offset"] / 1e7
                words.append({
                    "text": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + chunk["duration"] / 1e7, 3),
                })
    return words


async def synth(text, voice, rate, out: Path):
    last = None
    for attempt in range(1, RETRIES + 1):
        try:
            return await synth_once(text, voice, rate, out)
        except Exception as e:  # noqa: BLE001
            last = e
            print(f"  محاولة {attempt} فشلت: {e}")
            await asyncio.sleep(2 * attempt)
    raise last


async def main(name: str):
    folder = ROOT / "src" / "videos" / name
    script = json.loads((folder / "script.json").read_text(encoding="utf-8"))
    default_voice = script.get("voice", "ar-SA-HamedNeural")
    default_rate = script.get("rate", "+0%")

    old = {}
    timing_path = folder / "timing.json"
    if timing_path.exists():
        old = json.loads(timing_path.read_text(encoding="utf-8")).get("scenes", {})

    audio_dir = ROOT / "public" / "audio" / name
    audio_dir.mkdir(parents=True, exist_ok=True)

    scenes = {}
    for sc in script["scenes"]:
        text = (sc.get("say") or "").strip()
        if not text:
            continue
        voice = sc.get("voice", default_voice)
        rate = sc.get("rate", default_rate)
        sid = sc["id"]
        out = audio_dir / f"{sid}.mp3"
        h = hashlib.sha1(f"{text}|{voice}|{rate}".encode("utf-8")).hexdigest()[:12]

        if sid in old and old[sid].get("hash") == h and out.exists():
            print(f"تخطي (لم يتغير): {sid}")
            scenes[sid] = old[sid]
            continue

        print(f"توليد الصوت: {sid}")
        words = await synth(text, voice, rate, out)
        entry = {
            "audio": f"audio/{name}/{sid}.mp3",
            "audioSec": round(probe_duration(out), 3),
            "hash": h,
        }
        if words:
            entry["words"] = words
        scenes[sid] = entry

    timing_path.write_text(
        json.dumps({"scenes": scenes}, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"تم: {len(scenes)} مشهد")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("الاستخدام: python scripts/make_voice.py <اسم-الفيديو>")
    asyncio.run(main(sys.argv[1]))
