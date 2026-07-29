# Self-hosting HindTube

## Local
1. Copy `.env.example` to `.env`
2. Set a strong POSTGRES_PASSWORD and JWT_SECRET
3. Run `docker compose up --build`
4. Frontend: http://localhost:3000
5. API: http://localhost:4000/api/health

## Production
Use a VPS with Docker and put Nginx/Caddy in front of the frontend and API.
For real video hosting, use S3-compatible object storage rather than storing large files in the application container.

## Security checklist
- Strong JWT secret
- HTTPS
- Database not exposed publicly
- Rate limiting
- Upload MIME/type validation
- Virus scanning for uploads
- Per-user upload quotas
- Content moderation/reporting
