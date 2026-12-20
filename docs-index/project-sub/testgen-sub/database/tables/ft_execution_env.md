# project-sub/testgen-sub/database/tables/ft_execution_env

> 知识库索引。源码路径：`project-sub/testgen-sub/database/tables/ft_execution_env/`

## 目录职责

单表 DDL、种子与表说明。

上级索引：[project-sub/testgen-sub/database/tables](../tables.md)

## 本目录文件

### `表说明.md`

- **路径**：`project-sub/testgen-sub/database/tables/ft_execution_env/表说明.md`
- **角色**：表资产
- **作用**：ft_execution_env · 执行环境（按项目）
- **规模**：约 30 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `data.json`

- **路径**：`project-sub/testgen-sub/database/tables/ft_execution_env/data.json`
- **角色**：表资产
- **作用**：表资产：data.json
- **规模**：约 29 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `init.sql`

- **路径**：`project-sub/testgen-sub/database/tables/ft_execution_env/init.sql`
- **角色**：数据库基线
- **作用**：执行环境（按项目隔离；ENV-01） | 已有旧表时 CREATE TABLE IF NOT EXISTS 不会改列，须先 ADD COLUMN 再建索引。
- **规模**：约 59 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
