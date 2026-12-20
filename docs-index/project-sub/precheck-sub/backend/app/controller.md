# project-sub/precheck-sub/backend/app/controller

> 知识库索引。源码路径：`project-sub/precheck-sub/backend/app/controller/`

## 目录职责

HTTP 控制器目录。

上级索引：[project-sub/precheck-sub/backend/app](../app.md)

## 本目录文件

### `health.js`

- **路径**：`project-sub/precheck-sub/backend/app/controller/health.js`
- **角色**：Controller
- **作用**：健康检查。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/router.js`

### `modelCatalog.js`

- **路径**：`project-sub/precheck-sub/backend/app/controller/modelCatalog.js`
- **角色**：Controller
- **作用**：模型目录树与 Comfy widget 枚举。
- **规模**：约 31 行
- **引用了**：`project-sub/precheck-sub/backend/app/service/modelCatalog.js`
- **被引用**：`project-sub/precheck-sub/backend/app/router.js`
- **对应服务**：`project-sub/precheck-sub/backend/app/service/modelCatalog.js`

### `refmod.js`

- **路径**：`project-sub/precheck-sub/backend/app/controller/refmod.js`
- **角色**：Controller
- **作用**：参考图包 CRUD 与文件流。
- **规模**：约 49 行
- **引用了**：`project-sub/precheck-sub/backend/app/service/refmod.js`
- **被引用**：`project-sub/precheck-sub/backend/app/router.js`
- **对应服务**：`project-sub/precheck-sub/backend/app/service/refmod.js`

### `runtime.js`

- **路径**：`project-sub/precheck-sub/backend/app/controller/runtime.js`
- **角色**：Controller
- **作用**：运行时列表、探测、启动 ComfyUI。
- **规模**：约 34 行
- **引用了**：`project-sub/precheck-sub/backend/app/service/runtime.js`
- **被引用**：`project-sub/precheck-sub/backend/app/router.js`
- **对应服务**：`project-sub/precheck-sub/backend/app/service/runtime.js`

### `workflow.js`

- **路径**：`project-sub/precheck-sub/backend/app/controller/workflow.js`
- **角色**：Controller
- **作用**：工作流 CRUD、预览、视觉风格、Comfy 进度。
- **规模**：约 313 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/workflowInputs.js`、`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`
- **被引用**：`project-sub/precheck-sub/backend/app/router.js`
- **对应服务**：`project-sub/precheck-sub/backend/app/service/workflow.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
