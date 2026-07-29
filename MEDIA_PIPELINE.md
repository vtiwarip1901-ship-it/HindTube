# HindTube Media Pipeline

## Flow
`upload -> database record -> queue -> FFmpeg -> HLS master -> object storage -> CDN -> ready`

### Components
- Express API: auth, metadata and job creation
- PostgreSQL: video state and metadata
- Redis/BullMQ: durable processing queue
- FFmpeg worker: 360p/720p/1080p HLS variants
- S3-compatible storage: originals, playlists and segments
- CDN: playback delivery
- Next.js player: HLS-compatible playback

## Production rule
Do not transcode inside the API process. The API should enqueue a job and return `202 Accepted`.

## States
`uploaded`, `processing`, `ready`, `failed`

## Master playlist
The worker creates `master.m3u8` that references available quality variants. In a production implementation, the master playlist should only include renditions successfully generated for the source video.
