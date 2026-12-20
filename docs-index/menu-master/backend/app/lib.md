# menu-master/backend/app/lib

> 知识库索引。源码路径：`menu-master/backend/app/lib/`

## 目录职责

主应用启动同步、缓存、TOTP。

上级索引：[menu-master/backend/app](../app.md)

## 本目录文件

### `cache.js`

- **路径**：`menu-master/backend/app/lib/cache.js`
- **角色**：后端工具库
- **作用**：默认 memory 缓存，菜单与子应用映射带 TTL。
- **规模**：约 98 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app.js`

### `schemaSync.js`

- **路径**：`menu-master/backend/app/lib/schemaSync.js`
- **角色**：后端工具库
- **作用**：启动执行 init.sql 与 migrations，再 sequelize alter，清理孤儿表。
- **规模**：约 138 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app.js`

### `totp.js`

- **路径**：`menu-master/backend/app/lib/totp.js`
- **角色**：后端工具库
- **作用**：TOTP 密钥生成与校验，供 MFA。
- **规模**：约 85 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/auth.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
