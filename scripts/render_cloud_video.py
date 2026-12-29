"""Cloud 3D video renderer: pre-supplied or TTS voiceover + Three.js Playwright capture + ASS captions + FFmpeg."""

import asyncio
import functools
import http.server
import json
import os
import re
import socketserver
import subprocess
import threading
from pathlib import Path

import edge_tts
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
OUT_DIR = ROOT / "output"
FRAMES_DIR = ROOT / "frames"

DEFAULT_SCRIPT = (
    "In this town, a glowing number floats over every person's head showing what one favor costs, except mine says zero. "
    "Neighbor Tom charges twelve dollars just to carry groceries across the street. "
    "Meanwhile, town billionaire Mister Vance glows one million, so nobody dares ask him for anything."
)


def fmt_time(sec: float) -> str:
    cs = max(0, int(round(sec * 100)))
    h = cs // 360000
    cs %= 360000
    m = cs // 6000
    cs %= 6000
    s = cs // 100
    cs %= 100
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


async def synth_edge_tts(text: str, voice: str, rate: str, mp3_path: Path, words_path: Path) -> float:
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
    words: list[dict] = []
    with mp3_path.open("wb") as f:
        async for chunk in comm.stream():
            if chunk.get("type") == "audio":
                f.write(chunk["data"])
            elif chunk.get("type") == "WordBoundary":
                s = round(chunk["offset"] / 10_000_000, 4)
                e = round(s + chunk["duration"] / 10_000_000, 4)
                words.append({"w": chunk["text"], "s": s, "e": e})
    words_path.write_text(json.dumps(words, indent=2), encoding="utf-8")
    return words[-1]["e"] if words else 10.0


def synth_fallback_tts(text: str, mp3_path: Path, words_path: Path) -> float:
    """Offline/non-blocked fallback using gTTS or espeak-ng + even word distribution."""
    wav_path = mp3_path.with_suffix(".wav")
    try:
        from gtts import gTTS
        gTTS(text=text, lang="en").save(str(mp3_path))
    except Exception:
        subprocess.run(["espeak-ng", "-s", "165", "-w", str(wav_path), text], check=True)
        subprocess.run(["ffmpeg", "-y", "-i", str(wav_path), str(mp3_path)], check=True)

    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(mp3_path),
    ], text=True).strip()
    dur = float(probe)
    tokens = [t for t in text.split() if t.strip()]
    step = dur / max(1, len(tokens))
    words = [{"w": t, "s": round(i * step, 4), "e": round((i + 1) * step, 4)} for i, t in enumerate(tokens)]
    words_path.write_text(json.dumps(words, indent=2), encoding="utf-8")
    return dur


def build_ass(words_path: Path, ass_path: Path) -> None:
    words = json.loads(words_path.read_text(encoding="utf-8"))
    chunks: list[list[dict]] = []
    cur: list[dict] = []
    for i, w in enumerate(words):
        cur.append(w)
        gap = (words[i + 1]["s"] - w["e"]) if i + 1 < len(words) else 1.0
        if len(cur) >= 3 or gap >= 0.14 or sum(len(x["w"]) + 1 for x in cur) >= 18:
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)

    header = """[Script Info]
Title: Cloud 3D Captions
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,DejaVu Sans,74,&H00FFFFFF,&H0000E6FF,&H00000000,&H99000000,-1,0,0,0,100,100,0,0,1,7,3,2,70,70,340,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines: list[str] = []
    for ci, ch in enumerate(chunks):
        st = ch[0]["s"]
        en = ch[-1]["e"]
        if ci + 1 < len(chunks) and chunks[ci + 1][0]["s"] - en < 0.12:
            en = max(en, chunks[ci + 1][0]["s"] - 0.01)
        hl = max(range(len(ch)), key=lambda k: len(re.sub(r"[^a-z]", "", ch[k]["w"].lower())))
        txt = " ".join(
            (r"{\c&H0000E6FF&}" + w["w"].upper() + r"{\c&H00FFFFFF&}") if k == hl else w["w"].upper()
            for k, w in enumerate(ch)
        )
        lines.append(f"Dialogue: 0,{fmt_time(st)},{fmt_time(en)},Default,,0,0,0,,{txt}")
    ass_path.write_text(header + "\n".join(lines) + "\n", encoding="utf-8")


def start_server(directory: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)

    custom_script = os.environ.get("SCRIPT_TEXT", "").strip()
    voice = os.environ.get("VOICE", "en-US-AndrewNeural")
    rate = os.environ.get("RATE", "+20%")
    fps = int(os.environ.get("FPS", "30"))

    raw_mp3 = OUT_DIR / "voice_raw.mp3"
    norm_mp3 = OUT_DIR / "voice.mp3"
    words_json = OUT_DIR / "words.json"
    ass_file = OUT_DIR / "captions.ass"
    out_full = OUT_DIR / "out_full.mp4"
    out_phone = OUT_DIR / "out_phone.mp4"

    pre_mp3 = ASSETS_DIR / "voice_raw.mp3"
    pre_words = ASSETS_DIR / "words.json"

    if not custom_script and pre_mp3.exists() and pre_words.exists():
        print("Using pre-generated edge-tts voiceover from assets/...")
        raw_mp3.write_bytes(pre_mp3.read_bytes())
        words_json.write_bytes(pre_words.read_bytes())
        words = json.loads(words_json.read_text(encoding="utf-8"))
        dur = words[-1]["e"] if words else 12.0
    else:
        script_text = custom_script or DEFAULT_SCRIPT
        try:
            dur = asyncio.run(synth_edge_tts(script_text, voice, rate, raw_mp3, words_json))
        except Exception as exc:
            print(f"edge-tts failed on cloud runner ({exc}); using fallback TTS...")
            dur = synth_fallback_tts(script_text, raw_mp3, words_json)

    total_dur = max(dur + 0.5, 4.0)
    subprocess.run([
        "ffmpeg", "-y", "-i", str(raw_mp3),
        "-af", "loudnorm=I=-15:TP=-1.5:LRA=11",
        "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "192k", str(norm_mp3),
    ], check=True)
    build_ass(words_json, ass_file)

    total_frames = int(round(total_dur * fps))
    print(f"Rendering {total_frames} frames ({total_dur:.2f}s @ {fps}fps) via Three.js + Playwright...")

    httpd, port = start_server(ROOT)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=[
                "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"
            ])
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page.goto(f"http://127.0.0.1:{port}/scripts/scene3d.html", wait_until="networkidle")
            page.wait_for_function("() => window.__SCENE_READY__ === true")

            for fidx in range(total_frames):
                t = fidx / fps
                page.evaluate(f"window.renderAt({t:.5f})")
                page.screenshot(path=str(FRAMES_DIR / f"f_{fidx:05d}.jpg"), type="jpeg", quality=92)
            browser.close()
    finally:
        httpd.shutdown()

    subprocess.run([
        "ffmpeg", "-y",
        "-framerate", str(fps), "-i", str(FRAMES_DIR / "f_%05d.jpg"),
        "-i", str(norm_mp3),
        "-vf", f"ass={ass_file}",
        "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
        str(out_full),
    ], check=True)

    subprocess.run([
        "ffmpeg", "-y", "-i", str(out_full),
        "-c:v", "libx264", "-preset", "fast", "-crf", "24", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-movflags", "+faststart",
        str(out_phone),
    ], check=True)

    print(f"Cloud render complete: {out_full} and {out_phone}")


if __name__ == "__main__":
    main()
