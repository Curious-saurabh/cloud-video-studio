"""Cloud renderer for the @toi-histoire style demo video (1280x720, 25fps) + thumbnail."""

import json
import functools
import http.server
import socketserver
import subprocess
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets" / "toi_demo"
OUT_DIR = ROOT / "output"
FRAMES_DIR = ROOT / "frames_toi"


def start_server(directory: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)

    timeline = json.loads((ASSETS / "timeline.json").read_text(encoding="utf-8"))
    total_dur = float(timeline["total_dur"])
    fps = 25
    total_frames = int(round(total_dur * fps))

    httpd, port = start_server(ROOT)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
            page.goto(f"http://127.0.0.1:{port}/scripts/toi_demo.html", wait_until="networkidle")
            page.wait_for_function("() => window.__TOI_READY__ === true")

            # 1. Capture matching 1280x720 thumbnail
            page.evaluate("window.renderThumbnail()")
            page.screenshot(path=str(OUT_DIR / "toi_demo_thumbnail.jpg"), type="jpeg", quality=94)

            # 2. Render video frames at exact 25fps timestamps
            for fidx in range(total_frames):
                t = fidx / fps
                page.evaluate(f"window.renderAt({t:.4f})")
                page.screenshot(path=str(FRAMES_DIR / f"f_{fidx:05d}.jpg"), type="jpeg", quality=92)
            browser.close()
    finally:
        httpd.shutdown()

    out_mp4 = OUT_DIR / "toi_demo.mp4"
    subprocess.run([
        "ffmpeg", "-y",
        "-framerate", str(fps), "-i", str(FRAMES_DIR / "f_%05d.jpg"),
        "-i", str(ASSETS / "demo_audio.m4a"),
        "-map", "0:v", "-map", "1:a",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-shortest", "-movflags", "+faststart",
        str(out_mp4),
    ], check=True)
    print(f"Done! {out_mp4} ({total_frames} frames @ {fps}fps)")


if __name__ == "__main__":
    main()
