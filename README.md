# Cloud Video & Task Studio

Run heavy 3D renders (`Three.js` + headless Chromium), `ffmpeg`, `edge-tts` voiceovers, `yt-dlp` downloads, and Python/Node tasks in **GitHub Actions** — so jobs keep running even if you switch apps or turn off your phone.

## Quick Commands (from AntiGem)
- **Trigger a 3D video render:**
  ```bash
  gh workflow run render-video.yml
  ```
- **Trigger any custom cloud command:**
  ```bash
  gh workflow run run-task.yml -f command="yt-dlp -o output/clip.mp4 <URL>"
  ```
- **Check run status:**
  ```bash
  gh run list --limit 5
  ```
- **Download finished files when done:**
  ```bash
  gh run download --name cloud-video-output -D ./downloads
  ```
