# Backend 扩展指南

## 新增一个 API 模块（示例：相册）

1. **数据库** — 在 `src/main/resources/db/schema.sql` 添加表（或新建迁移脚本）
2. **Entity** — `entity/Album.java`
3. **Mapper** — `mapper/AlbumMapper.java` extends `BaseMapper<Album>`
4. **Service** — `service/AlbumService.java` + `service/impl/AlbumServiceImpl.java`
5. **Controller** — `controller/AlbumController.java`，路径统一 `/api/v1/albums`
6. **DTO** — `dto/` 下定义请求/响应对象
7. **前端** — `frontend/src/lib/api/albums.ts` 封装调用

## 约定

- 所有 API 以 `/api/v1` 开头
- 统一返回 `Result<T>`：`{ code, message, data }`
- 业务异常抛 `BusinessException`
- 动态数据进 MySQL，文章内容保持 MDX 文件
