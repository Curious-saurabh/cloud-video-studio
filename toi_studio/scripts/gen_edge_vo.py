#!/usr/bin/env python3
"""gen_edge_vo.py <project_dir> <script_json> : Synthesizes acted multi-voice narration via edge-tts,
builds 48kHz mono vo.wav, exact timings.json, and 30fps env.json lip-sync loudness envelope."""
import sys, os, json, asyncio, subprocess as sp
import edge_tts

VOICES = {
    "narrator": ("en-US-AndrewNeural", "+3%", "+0Hz"),
    "kai":      ("en-US-AndrewNeural", "+6%", "+3Hz"),
    "rex":      ("en-US-GuyNeural", "+5%", "-5Hz"),
    "mom":      ("en-US-AvaNeural", "+3%", "+2Hz"),
    "claire":   ("en-US-EmmaNeural", "+5%", "+2Hz"),
    "milo":     ("en-US-BrianNeural", "+6%", "+3Hz"),
    "dr":       ("en-US-ChristopherNeural", "+0%", "-6Hz"),
}

async def synth_line(idx, item, tmp_dir):
    spk = item.get("speaker", "narrator")
    voice, rate, pitch = VOICES.get(spk, VOICES["narrator"])
    r_ovr = item.get("rate", rate)
    p_ovr = item.get("pitch", pitch)
    mp3 = os.path.join(tmp_dir, f"l_{idx:03d}.mp3")
    wav = os.path.join(tmp_dir, f"l_{idx:03d}.wav")
    if not (os.path.exists(wav) and os.path.getsize(wav) > 2000):
        last_err = None
        for attempt in range(5):
            try:
                comm = edge_tts.Communicate(item["text"], voice, rate=r_ovr, pitch=p_ovr)
                await comm.save(mp3)
                sp.run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-ar", "48000", "-ac", "1",
                        "-af", "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse",
                        wav], check=True)
                last_err = None
                break
            except Exception as e:
                last_err = e
                await asyncio.sleep(0.8 * (attempt + 1))
        if last_err is not None:
            raise last_err
        await asyncio.sleep(0.08)
    dur_str = sp.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav],
                     capture_output=True, text=True, check=True).stdout.strip()
    return idx, float(dur_str), wav

async def run_all(lines, tmp_dir):
    out = []
    for i, it in enumerate(lines):
        out.append(await synth_line(i, it, tmp_dir))
    return out

def main():
    proj = sys.argv[1].rstrip("/")
    script_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(proj, "script.json")
    lines = json.load(open(script_path))
    tmp_dir = os.path.join(proj, "_vo_tmp")
    os.makedirs(tmp_dir, exist_ok=True)
    res = sorted(asyncio.run(run_all(lines, tmp_dir)), key=lambda x: x[0])

    # Build concatenated audio using python wave / ffmpeg filter or raw PCM
    import wave, struct, math
    SR = 48000
    pcm = bytearray()
    def add_sil(sec):
        n = max(0, int(round(sec * SR)))
        pcm.extend(b"\x00\x00" * n)

    add_sil(0.12)
    cur = 0.12
    timings = []
    for (idx, dur, wav), item in zip(res, lines):
        t0 = round(cur, 3)
        with wave.open(wav, "rb") as w:
            raw = w.readframes(w.getnframes())
        real_dur = len(raw) / 2 / SR
        pcm.extend(raw)
        cur += real_dur
        t1 = round(cur, 3)
        gap = item.get("pause", 0.18 if item.get("speaker", "narrator") == "narrator" else 0.22)
        add_sil(gap)
        cur += gap
        timings.append({
            "id": item.get("id", f"L{idx+1:03d}"),
            "speaker": item.get("speaker", "narrator"),
            "start": t0,
            "end": t1,
            "dur": round(t1 - t0, 3),
            "text": item["text"],
        })

    # Pad to clean 0.5s frame boundary (multiple of 15 frames = 0.5s @ 30fps)
    total_dur = math.ceil((cur + 0.35) * 2.0) / 2.0
    add_sil(total_dur - cur)

    vo_wav = os.path.join(proj, "vo.wav")
    with wave.open(vo_wav, "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(SR)
        out.writeframes(pcm[:int(round(total_dur * SR)) * 2])

    # Compute 30fps normalized mouth loudness envelope [0..1]
    n_samples = len(pcm) // 2
    samples = struct.unpack(f"<{n_samples}h", pcm[:n_samples * 2])
    spf = SR // 30
    n_frames = int(round(total_dur * 30))
    rms_vals = []
    for f in range(n_frames):
        s0 = f * spf
        chunk = samples[s0:s0 + spf]
        rms = math.sqrt(sum(v * v for v in chunk) / max(1, len(chunk))) / 32768.0
        rms_vals.append(rms)
    peak_ref = sorted(rms_vals)[int(len(rms_vals) * 0.96)] or 0.1
    env = [round(min(1.0, max(0.0, (v / peak_ref - 0.08) / 0.72)), 3) for v in rms_vals]

    json.dump({"duration": total_dur, "fps": 30, "lines": timings}, open(os.path.join(proj, "timings.json"), "w"), indent=2)
    json.dump({"duration": total_dur, "fps": 30, "env": env}, open(os.path.join(proj, "env.json"), "w"))
    # Clean temporary line wavs/mp3s
    for fn in os.listdir(tmp_dir):
        os.remove(os.path.join(tmp_dir, fn))
    os.rmdir(tmp_dir)
    print(f"Generated {vo_wav}: {total_dur:.2f}s ({n_frames} frames), {len(timings)} lines")

if __name__ == "__main__":
    main()
