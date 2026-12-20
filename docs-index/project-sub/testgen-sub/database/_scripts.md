# project-sub/testgen-sub/database/_scripts

> 知识库索引。源码路径：`project-sub/testgen-sub/database/_scripts/`

## 目录职责

目录 project-sub/testgen-sub/database/_scripts

上级索引：[project-sub/testgen-sub/database](../database.md)

## 本目录文件

### `classify-item-env.mjs`

- **路径**：`project-sub/testgen-sub/database/_scripts/classify-item-env.mjs`
- **角色**：源文件
- **作用**：为 test_item_detail/data.json 批量写入 exec_env_id、env_tier_id | 规则依据 A 层站测 / E2E / A5 容量多实例 / 人工 UAT 分层 | 用法: node database/_scripts/classify-item-env.mjs | /
- **规模**：约 97 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `generate-table-docs.mjs`

- **路径**：`project-sub/testgen-sub/database/_scripts/generate-table-docs.mjs`
- **角色**：源文件
- **作用**：从 init.sql + display-labels.json + table-doc-meta.json 生成各表 表说明.md | 用法: node database/_scripts/generate-table-docs.mjs | /
- **规模**：约 385 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `table-doc-meta.json`

- **路径**：`project-sub/testgen-sub/database/_scripts/table-doc-meta.json`
- **角色**：源文件
- **作用**：源文件：table-doc-meta.json
- **规模**：约 225 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
