CREATE TABLE IF NOT EXISTS messages (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    nickname    VARCHAR(32)  NOT NULL,
    content     VARCHAR(500) NOT NULL,
    ip_hash     VARCHAR(64)  NOT NULL,
    status      VARCHAR(16)  NOT NULL DEFAULT 'PENDING',
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS post_views (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    slug        VARCHAR(128) NOT NULL,
    view_count  BIGINT       NOT NULL DEFAULT 0,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_post_views_slug UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS post_view_logs (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    slug        VARCHAR(128) NOT NULL,
    ip_hash     VARCHAR(64)  NOT NULL,
    viewed_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_messages_created ON messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages (status);
CREATE INDEX IF NOT EXISTS idx_view_logs_slug_ip ON post_view_logs (slug, ip_hash, viewed_at);
