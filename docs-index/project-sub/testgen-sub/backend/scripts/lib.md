# project-sub/testgen-sub/backend/scripts/lib

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/scripts/lib/`

## 目录职责

目录 project-sub/testgen-sub/backend/scripts/lib

上级索引：[project-sub/testgen-sub/backend/scripts](../scripts.md)

## 本目录文件

### `db-reset.js`

- **路径**：`project-sub/testgen-sub/backend/scripts/lib/db-reset.js`
- **角色**：源文件
- **作用**：源文件：db-reset.js
- **规模**：约 74 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/schemaSync.js`、`project-sub/testgen-sub/backend/scripts/lib/schema-bootstrap.js`
- **被引用**：`project-sub/testgen-sub/backend/scripts/db-cli.js`

### `display-field-rules.js`

- **路径**：`project-sub/testgen-sub/backend/scripts/lib/display-field-rules.js`
- **角色**：源文件
- **作用**：源文件：display-field-rules.js
- **规模**：约 94 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/fitnessDisplay.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`、`project-sub/testgen-sub/backend/scripts/enrich-data-json-fk.js`、`project-sub/testgen-sub/backend/scripts/lib/fitness-seed-rules.js`

### `fitness-seed-rules.js`

- **路径**：`project-sub/testgen-sub/backend/scripts/lib/fitness-seed-rules.js`
- **角色**：源文件
- **作用**：源文件：fitness-seed-rules.js
- **规模**：约 130 行
- **引用了**：`project-sub/testgen-sub/backend/scripts/lib/schema-column-sync.js`、`project-sub/testgen-sub/backend/scripts/lib/display-field-rules.js`
- **被引用**：`project-sub/testgen-sub/backend/scripts/db-cli.js`

### `schema-bootstrap.js`

- **路径**：`project-sub/testgen-sub/backend/scripts/lib/schema-bootstrap.js`
- **角色**：源文件
- **作用**：源文件：schema-bootstrap.js
- **规模**：约 138 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/schemaSync.js`、`project-sub/testgen-sub/backend/scripts/lib/schema-column-sync.js`
- **被引用**：`project-sub/testgen-sub/backend/app/lib/schemaSync.js`、`project-sub/testgen-sub/backend/scripts/db-cli.js`、`project-sub/testgen-sub/backend/scripts/lib/db-reset.js`

### `schema-column-sync.js`

- **路径**：`project-sub/testgen-sub/backend/scripts/lib/schema-column-sync.js`
- **角色**：源文件
- **作用**：源文件：schema-column-sync.js
- **规模**：约 133 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/schemaSync.js`、`project-sub/testgen-sub/backend/scripts/lib/fitness-seed-rules.js`、`project-sub/testgen-sub/backend/scripts/lib/schema-bootstrap.js`

### `scheme-mapping-parser.js`

- **路径**：`project-sub/testgen-sub/backend/scripts/lib/scheme-mapping-parser.js`
- **角色**：源文件
- **作用**：源文件：scheme-mapping-parser.js
- **规模**：约 99 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/scripts/sync-scheme-mapping-from-docs.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
