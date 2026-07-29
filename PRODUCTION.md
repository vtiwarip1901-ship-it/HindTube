# HindTube Production

## Stack
- Next.js frontend
- Express API
- PostgreSQL
- Redis/BullMQ queue
- FFmpeg media workers
- S3-compatible object storage
- CDN
- Caddy/Nginx for HTTPS

## Before public launch
- Configure HTTPS and secure cookies/tokens.
- Keep PostgreSQL and Redis private.
- Set strong random secrets.
- Configure S3 bucket lifecycle and backups.
- Configure upload quotas and rate limits.
- Validate video MIME, extension, duration and size.
- Scan uploads and moderate reported content.
- Run workers separately from the API.
- Monitor queue depth, failed jobs and storage usage.
- Back up database and critical metadata.
