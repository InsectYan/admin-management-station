# menu-master/database

> 知识库索引。源码路径：`menu-master/database/`

## 目录职责

主库 admin_platform 基线与迁移。

上级索引：[menu-master](../menu-master.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `migrations/` | [migrations.md](./database/migrations.md) | 按文件名排序执行的增量 SQL。 |

## 本目录文件

### `init.sql`

- **路径**：`menu-master/database/init.sql`
- **角色**：数据库基线
- **作用**：menu_items、subapp_registry、platform_users、审计表基线。
- **规模**：约 77 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
