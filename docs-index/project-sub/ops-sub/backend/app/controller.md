# project-sub/ops-sub/backend/app/controller

> 知识库索引。源码路径：`project-sub/ops-sub/backend/app/controller/`

## 目录职责

HTTP 控制器目录。

上级索引：[project-sub/ops-sub/backend/app](../app.md)

## 本目录文件

### `compliance.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/compliance.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、create、update、rules、check。
- **规模**：约 56 行
- **引用了**：`project-sub/ops-sub/backend/app/service/compliance.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/compliance.js`

### `content.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/content.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：board、overview、projects、jobs、showJob、retryJob、cancelJob、lineage、viewPrompt、deps、tick、alerts 等。
- **规模**：约 174 行
- **引用了**：`project-sub/ops-sub/backend/app/service/content.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/content.js`

### `deploy.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/deploy.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：success、fail、products、runtimeStatus、switchLlm、gitTags、create、listByProject、listAll、summary、show、logs 等。
- **规模**：约 229 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployEvents.js`、`project-sub/ops-sub/backend/app/lib/deployProducts.js`、`project-sub/ops-sub/backend/app/lib/agentrunRuntimeOps.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/model/opsProject.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/deploy.js`

### `health.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/health.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/router.js`

### `modelGate.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/modelGate.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、update、check。
- **规模**：约 44 行
- **引用了**：`project-sub/ops-sub/backend/app/service/modelGate.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/modelGate.js`

### `profile.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/profile.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：success、fail、github、saveGithub。
- **规模**：约 41 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/menuMaster.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`

### `project.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/project.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：success、fail、index、template、show、create、update、destroy、importFile、createImportJob、showImportJob、streamImport 等。
- **规模**：约 201 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/importEvents.js`、`project-sub/ops-sub/backend/app/service/project.js`、`project-sub/ops-sub/backend/app/service/import_job.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/project.js`

### `publish.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/publish.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：channels、createChannel、records、schedule、result、takedown。
- **规模**：约 48 行
- **引用了**：`project-sub/ops-sub/backend/app/service/publish.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/publish.js`

### `usage.js`

- **路径**：`project-sub/ops-sub/backend/app/controller/usage.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：create、summary。
- **规模**：约 32 行
- **引用了**：`project-sub/ops-sub/backend/app/service/usage.js`
- **被引用**：`project-sub/ops-sub/backend/app/router.js`
- **对应服务**：`project-sub/ops-sub/backend/app/service/usage.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
