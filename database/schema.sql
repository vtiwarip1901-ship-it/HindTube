CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),username VARCHAR(40) UNIQUE NOT NULL,email VARCHAR(150) UNIQUE NOT NULL,password_hash TEXT NOT NULL,avatar TEXT,banner TEXT,bio TEXT DEFAULT '',verified BOOLEAN DEFAULT FALSE,created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS channels(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,name VARCHAR(100) NOT NULL,handle VARCHAR(50) UNIQUE NOT NULL,description TEXT DEFAULT '',banner TEXT,logo TEXT,subscribers BIGINT DEFAULT 0,created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS videos(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),channel_id UUID REFERENCES channels(id) ON DELETE CASCADE,title VARCHAR(255) NOT NULL,description TEXT DEFAULT '',thumbnail TEXT,video_url TEXT,duration INTEGER DEFAULT 0,visibility VARCHAR(20) DEFAULT 'public',views BIGINT DEFAULT 0,likes BIGINT DEFAULT 0,created_at TIMESTAMPTZ DEFAULT NOW(),media_status VARCHAR(20) DEFAULT 'ready',playback_url TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS comments(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),video_id UUID REFERENCES videos(id) ON DELETE CASCADE,user_id UUID REFERENCES users(id) ON DELETE CASCADE,parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,body TEXT NOT NULL,likes BIGINT DEFAULT 0,created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS subscriptions(subscriber_id UUID REFERENCES users(id) ON DELETE CASCADE,channel_id UUID REFERENCES channels(id) ON DELETE CASCADE,created_at TIMESTAMPTZ DEFAULT NOW(),PRIMARY KEY(subscriber_id,channel_id));
CREATE TABLE IF NOT EXISTS video_likes(user_id UUID REFERENCES users(id) ON DELETE CASCADE,video_id UUID REFERENCES videos(id) ON DELETE CASCADE,value SMALLINT NOT NULL CHECK(value IN(-1,1)),created_at TIMESTAMPTZ DEFAULT NOW(),PRIMARY KEY(user_id,video_id));
CREATE TABLE IF NOT EXISTS watch_history(user_id UUID REFERENCES users(id) ON DELETE CASCADE,video_id UUID REFERENCES videos(id) ON DELETE CASCADE,watched_seconds INTEGER DEFAULT 0,updated_at TIMESTAMPTZ DEFAULT NOW(),PRIMARY KEY(user_id,video_id));
CREATE TABLE IF NOT EXISTS playlists(id UUID PRIMARY KEY DEFAULT gen_random_uuid(),user_id UUID REFERENCES users(id) ON DELETE CASCADE,name VARCHAR(120) NOT NULL,description TEXT DEFAULT '',is_public BOOLEAN DEFAULT TRUE,created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS playlist_videos(playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,video_id UUID REFERENCES videos(id) ON DELETE CASCADE,position INTEGER DEFAULT 0,PRIMARY KEY(playlist_id,video_id));

CREATE TABLE IF NOT EXISTS notifications(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID REFERENCES users(id) ON DELETE CASCADE,
 type VARCHAR(40) NOT NULL,
 title VARCHAR(200) NOT NULL,
 body TEXT DEFAULT '',
 link TEXT DEFAULT '',
 read BOOLEAN DEFAULT FALSE,
 created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id,created_at DESC);

CREATE TABLE IF NOT EXISTS reports(
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 reporter_id UUID REFERENCES users(id) ON DELETE CASCADE,
 target_type VARCHAR(20) NOT NULL CHECK(target_type IN('video','comment','channel')),
 target_id UUID NOT NULL,
 reason VARCHAR(80) NOT NULL,
 details TEXT DEFAULT '',
 status VARCHAR(20) DEFAULT 'open',
 created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status,created_at DESC);
