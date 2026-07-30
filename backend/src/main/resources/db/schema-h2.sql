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

CREATE TABLE IF NOT EXISTS albums (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(64)  NOT NULL,
    description VARCHAR(300),
    cover_url   VARCHAR(512) NOT NULL,
    location    VARCHAR(64),
    taken_at    DATE,
    sort_order  INT          NOT NULL DEFAULT 0,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS album_photos (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    album_id    BIGINT       NOT NULL,
    image_url   VARCHAR(512) NOT NULL,
    caption     VARCHAR(200),
    sort_order  INT          NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_albums_sort ON albums (sort_order DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_album_photos_album ON album_photos (album_id, sort_order);

INSERT INTO albums (title, description, cover_url, location, taken_at, sort_order) VALUES
('河边散步', '周末沿河的随手拍，云很好看。', '/covers/life-coffee.svg', '家附近', '2026-07-01', 3),
('咖啡时光', '发现的小馆子，适合发呆。', '/covers/life-welcome.svg', '城区', '2026-06-28', 2),
('城市角落', '没有目的地的漫步记录。', '/covers/life-welcome.svg', '老城区', '2026-07-05', 1);

INSERT INTO album_photos (album_id, image_url, caption, sort_order) VALUES
(1, '/covers/life-coffee.svg', '下午的云', 1),
(1, '/covers/life-welcome.svg', '河堤小径', 2),
(2, '/covers/life-coffee.svg', '拿铁', 1),
(2, '/covers/life-welcome.svg', '店角', 2),
(3, '/covers/life-welcome.svg', '墙绘', 1),
(3, '/covers/life-coffee.svg', '旧书店门口', 2);
