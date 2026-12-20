# project-sub/ops-sub/database/migrations

> 知识库索引。源码路径：`project-sub/ops-sub/database/migrations/`

## 目录职责

按文件名排序执行的增量 SQL。

上级索引：[project-sub/ops-sub/database](../database.md)

## 本目录文件

### `001_add_source_path.sql`

- **路径**：`project-sub/ops-sub/database/migrations/001_add_source_path.sql`
- **角色**：数据库迁移
- **作用**：项目本地路径，供 ops-project-skill 扫描生成配置
- **规模**：约 4 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `002_ops_deploy.sql`

- **路径**：`project-sub/ops-sub/database/migrations/002_ops_deploy.sql`
- **角色**：数据库迁移
- **作用**：D0：部署任务与日志行
- **规模**：约 37 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `003_deploy_active_unique.sql`

- **路径**：`project-sub/ops-sub/database/migrations/003_deploy_active_unique.sql`
- **角色**：数据库迁移
- **作用**：同一项目同时只允许一条 queued/running
- **规模**：约 5 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `004_ops_import.sql`

- **路径**：`project-sub/ops-sub/database/migrations/004_ops_import.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 004_ops_import.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `005_content_ops.sql`

- **路径**：`project-sub/ops-sub/database/migrations/005_content_ops.sql`
- **角色**：数据库迁移
- **作用**：内容运维：告警、审计、运行阈值。与 init.sql 同为幂等语句。
- **规模**：约 69 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `005_deploy_config.sql`

- **路径**：`project-sub/ops-sub/database/migrations/005_deploy_config.sql`
- **角色**：数据库迁移
- **作用**：项目级部署产品配置（AgentRun / ECS demo / 腾讯云 demo）
- **规模**：约 5 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `006_compliance.sql`

- **路径**：`project-sub/ops-sub/database/migrations/006_compliance.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 006_compliance.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `007_usage.sql`

- **路径**：`project-sub/ops-sub/database/migrations/007_usage.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 007_usage.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `008_model_gates.sql`

- **路径**：`project-sub/ops-sub/database/migrations/008_model_gates.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 008_model_gates.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `009_distribution.sql`

- **路径**：`project-sub/ops-sub/database/migrations/009_distribution.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 009_distribution.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 28 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `010_runtime_watch.sql`

- **路径**：`project-sub/ops-sub/database/migrations/010_runtime_watch.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 010_runtime_watch.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 4 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `011_publish_metrics.sql`

- **路径**：`project-sub/ops-sub/database/migrations/011_publish_metrics.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 011_publish_metrics.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 4 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
