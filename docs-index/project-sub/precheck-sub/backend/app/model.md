# project-sub/precheck-sub/backend/app/model

> 知识库索引。源码路径：`project-sub/precheck-sub/backend/app/model/`

## 目录职责

ORM 模型目录。

上级索引：[project-sub/precheck-sub/backend/app](../app.md)

## 本目录文件

### `runtime.js`

- **路径**：`project-sub/precheck-sub/backend/app/model/runtime.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `precheck_runtimes`（Egg 按文件名自动加载）。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/modelCatalog.js`、`project-sub/precheck-sub/backend/app/service/runtime.js`、`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `workflow.js`

- **路径**：`project-sub/precheck-sub/backend/app/model/workflow.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `precheck_workflows`（Egg 按文件名自动加载）。
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
