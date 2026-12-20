# project-sub/ops-sub/backend/app/model

> 知识库索引。源码路径：`project-sub/ops-sub/backend/app/model/`

## 目录职责

ORM 模型目录。

上级索引：[project-sub/ops-sub/backend/app](../app.md)

## 本目录文件

### `opsAlert.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsAlert.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_alerts`（Egg 按文件名自动加载）。
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`

### `opsAlertRule.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsAlertRule.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_alert_rules`（Egg 按文件名自动加载）。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`

### `opsAuditLog.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsAuditLog.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_audit_logs`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`

### `opsChannel.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsChannel.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_channels`（Egg 按文件名自动加载）。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/publish.js`

### `opsComplianceRule.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsComplianceRule.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_compliance_rules`（Egg 按文件名自动加载）。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/compliance.js`

### `opsComplianceState.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsComplianceState.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_compliance_state`（Egg 按文件名自动加载）。
- **规模**：约 12 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/compliance.js`

### `opsDeployJob.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsDeployJob.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_deploy_jobs`（Egg 按文件名自动加载）。
- **规模**：约 44 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`、`project-sub/ops-sub/backend/app/service/deploy_mock.js`、`project-sub/ops-sub/backend/app/service/project.js`

### `opsDeployLogLine.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsDeployLogLine.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_deploy_log_lines`（Egg 按文件名自动加载）。
- **规模**：约 30 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy.js`

### `opsImportJob.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsImportJob.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_import_jobs`（Egg 按文件名自动加载）。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/import_job.js`

### `opsModelGate.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsModelGate.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_model_gates`（Egg 按文件名自动加载）。
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/modelGate.js`

### `opsProject.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsProject.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_projects`（Egg 按文件名自动加载）。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/controller/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`、`project-sub/ops-sub/backend/app/service/project.js`

### `opsPublishJob.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsPublishJob.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_publish_jobs`（Egg 按文件名自动加载）。
- **规模**：约 27 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`、`project-sub/ops-sub/backend/app/service/publish.js`

### `opsRuntimeConfig.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsRuntimeConfig.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_runtime_config`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`

### `opsUsageEvent.js`

- **路径**：`project-sub/ops-sub/backend/app/model/opsUsageEvent.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ops_usage_events`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/usage.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
