CREATE DATABASE IF NOT EXISTS myspace DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE myspace;

CREATE TABLE IF NOT EXISTS messages (
    id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nickname    VARCHAR(32)  NOT NULL,
    content     VARCHAR(500) NOT NULL,
    ip_hash     VARCHAR(64)  NOT NULL,
    status      VARCHAR(16)  NOT NULL DEFAULT 'PENDING',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_messages_created (created_at DESC),
    INDEX idx_messages_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS post_views (
    id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    slug        VARCHAR(128) NOT NULL,
    view_count  BIGINT       NOT NULL DEFAULT 0,
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_post_views_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS post_view_logs (
    id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    slug        VARCHAR(128) NOT NULL,
    ip_hash     VARCHAR(64)  NOT NULL,
    viewed_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_view_logs_slug_ip (slug, ip_hash, viewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS albums (
    id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(64)  NOT NULL,
    description VARCHAR(300) DEFAULT NULL,
    cover_url   VARCHAR(512) NOT NULL,
    location    VARCHAR(64)  DEFAULT NULL,
    taken_at    DATE         DEFAULT NULL,
    sort_order  INT          NOT NULL DEFAULT 0,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_albums_sort (sort_order DESC, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS album_photos (
    id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    album_id    BIGINT       NOT NULL,
    image_url   VARCHAR(512) NOT NULL,
    caption     VARCHAR(200) DEFAULT NULL,
    sort_order  INT          NOT NULL DEFAULT 0,
    INDEX idx_album_photos_album (album_id, sort_order),
    CONSTRAINT fk_album_photos_album FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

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
