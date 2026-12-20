# project-sub/novel-sub/database

> 知识库索引。源码路径：`project-sub/novel-sub/database/`

## 目录职责

init.sql、migrations，以及可选 tables 种子。

上级索引：[project-sub/novel-sub](../novel-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `migrations/` | [migrations.md](./database/migrations.md) | 按文件名排序执行的增量 SQL。 |

## 本目录文件

### `init.sql`

- **路径**：`project-sub/novel-sub/database/init.sql`
- **角色**：数据库基线
- **作用**：novel-sub 数据库初始化
- **规模**：约 360 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
