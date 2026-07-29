# HindTube Media Worker

Production worker foundation for video processing.

Requires:
- Node.js
- FFmpeg installed and available as `ffmpeg`
- Object storage credentials in environment

The worker is intentionally separated from the API so large video jobs don't block web requests.

Recommended pipeline:
1. Download source video from object storage.
2. Probe duration/codec with ffprobe.
3. Generate 360p, 720p and 1080p variants when source resolution permits.
4. Generate HLS playlists and segments.
5. Upload generated files to object storage.
6. Update `videos.video_url` / playback metadata.
7. Delete temporary files.
