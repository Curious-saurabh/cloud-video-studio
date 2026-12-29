"""Render 20s 1280x720@25fps Three.js 3D Toon+Outline demo clip via Playwright + FFmpeg."""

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
FRAMES_DIR = ROOT / "frames_threejs"


def start_server(directory: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)

    fps = 25
    dur = 20.0
    total_frames = int(dur * fps)

    httpd, port = start_server(ROOT)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=[
                "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"
            ])
            page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
            page.goto(f"http://127.0.0.1:{port}/scripts/toi_3d_threejs.html", wait_until="networkidle")
            page.wait_for_function("() => window.__THREE_READY__ === true")

            for fidx in range(total_frames):
                t = fidx / fps
                page.evaluate(f"window.renderAt({t:.4f})")
                page.screenshot(path=str(FRAMES_DIR / f"f_{fidx:05d}.jpg"), type="jpeg", quality=92)
            browser.close()
    finally:
        httpd.shutdown()

    out_mp4 = OUT_DIR / "toi_demo_threejs.mp4"
    subprocess.run([
        "ffmpeg", "-y",
        "-framerate", str(fps), "-i", str(FRAMES_DIR / "f_%05d.jpg"),
        "-t", f"{dur:.2f}", "-i", str(ASSETS / "demo_audio.m4a"),
        "-map", "0:v", "-map", "1:a",
        "-af", f"afade=t=out:st={dur-0.4:.2f}:d=0.4",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
        str(out_mp4),
    ], check=True)
    print(f"Done: {out_mp4}")


if __name__ == "__main__":
    main()
