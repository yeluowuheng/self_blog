-- 补齐相册相关的表结构（老数据卷升级用）
--
-- 用法（在仓库根目录）：
--   set -a; source .env; set +a
--   docker compose exec -T mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" myspace < scripts/fix-albums.sql
--
-- 特性：只建缺失的表，不会修改已有数据；仅当 albums 表为空时才写入示例相册。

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

SET @albums_empty = (SELECT COUNT(*) = 0 FROM albums);

INSERT INTO albums (title, description, cover_url, location, taken_at, sort_order)
SELECT '河边散步', '周末沿河的随手拍，云很好看。', '/covers/life-coffee.svg', '家附近', '2026-07-01', 3
WHERE @albums_empty;

INSERT INTO albums (title, description, cover_url, location, taken_at, sort_order)
SELECT '咖啡时光', '发现的小馆子，适合发呆。', '/covers/life-welcome.svg', '城区', '2026-06-28', 2
WHERE @albums_empty;

INSERT INTO albums (title, description, cover_url, location, taken_at, sort_order)
SELECT '城市角落', '没有目的地的漫步记录。', '/covers/life-welcome.svg', '老城区', '2026-07-05', 1
WHERE @albums_empty;

INSERT INTO album_photos (album_id, image_url, caption, sort_order)
SELECT a.id, p.image_url, p.caption, p.sort_order
FROM albums a
JOIN (
    SELECT '河边散步' AS title, '/covers/life-coffee.svg' AS image_url, '下午的云' AS caption, 1 AS sort_order
    UNION ALL SELECT '河边散步', '/covers/life-welcome.svg', '河堤小径', 2
    UNION ALL SELECT '咖啡时光', '/covers/life-coffee.svg', '拿铁', 1
    UNION ALL SELECT '咖啡时光', '/covers/life-welcome.svg', '店角', 2
    UNION ALL SELECT '城市角落', '/covers/life-welcome.svg', '墙绘', 1
    UNION ALL SELECT '城市角落', '/covers/life-coffee.svg', '旧书店门口', 2
) p ON a.title = p.title
WHERE @albums_empty;

SELECT 'albums' AS table_name, COUNT(*) AS rows_after FROM albums
UNION ALL
SELECT 'album_photos', COUNT(*) FROM album_photos;
