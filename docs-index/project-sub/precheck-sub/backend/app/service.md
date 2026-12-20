# project-sub/precheck-sub/backend/app/service

> 知识库索引。源码路径：`project-sub/precheck-sub/backend/app/service/`

## 目录职责

业务服务目录。

上级索引：[project-sub/precheck-sub/backend/app](../app.md)

## 本目录文件

### `modelCatalog.js`

- **路径**：`project-sub/precheck-sub/backend/app/service/modelCatalog.js`
- **角色**：Service
- **作用**：遍历 Comfy 模型目录。
- **规模**：约 105 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/modelTree.js`、`project-sub/precheck-sub/backend/app/model/runtime.js`
- **被引用**：`project-sub/precheck-sub/backend/app/controller/modelCatalog.js`
- **对应控制器**：`project-sub/precheck-sub/backend/app/controller/modelCatalog.js`

### `probe.js`

- **路径**：`project-sub/precheck-sub/backend/app/service/probe.js`
- **角色**：Service
- **作用**：探测 Comfy 版本、节点与模型。
- **规模**：约 101 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/runtime.js`、`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `refmod.js`

- **路径**：`project-sub/precheck-sub/backend/app/service/refmod.js`
- **角色**：Service
- **作用**：磁盘参考图包，目录 backend/app/data/refmods。
- **规模**：约 142 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/controller/refmod.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`
- **对应控制器**：`project-sub/precheck-sub/backend/app/controller/refmod.js`

### `runtime.js`

- **路径**：`project-sub/precheck-sub/backend/app/service/runtime.js`
- **角色**：Service
- **作用**：默认运行时行、探测/启动，并确保工作流模板。
- **规模**：约 86 行
- **引用了**：`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/probe.js`、`project-sub/precheck-sub/backend/app/model/runtime.js`
- **被引用**：`project-sub/precheck-sub/backend/app.js`、`project-sub/precheck-sub/backend/app/controller/runtime.js`
- **对应控制器**：`project-sub/precheck-sub/backend/app/controller/runtime.js`

### `workflow.js`

- **路径**：`project-sub/precheck-sub/backend/app/service/workflow.js`
- **角色**：Service
- **作用**：工作流 CRUD、模板种子，并向 cartoon :5205 取 visual_styles。
- **规模**：约 200 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/workflowParse.js`、`project-sub/precheck-sub/backend/app/lib/supplyCatalog.js`、`project-sub/precheck-sub/backend/app/lib/h3Templates.js`、`project-sub/precheck-sub/backend/app/lib/zImageTemplates.js`、`project-sub/precheck-sub/backend/app/lib/qwen21Templates.js`、`project-sub/precheck-sub/backend/app/lib/qwenEditTemplates.js`、`project-sub/precheck-sub/backend/app/lib/imageCatalogTemplates.js`、`project-sub/precheck-sub/backend/app/lib/captionTemplates.js`、`project-sub/precheck-sub/backend/app/lib/directorTemplates.js`、`project-sub/precheck-sub/backend/app/lib/dualSample.js`、`project-sub/precheck-sub/backend/app/service/probe.js`、`project-sub/precheck-sub/backend/app/model/workflow.js`、…共 13 项
- **被引用**：`project-sub/precheck-sub/backend/app.js`、`project-sub/precheck-sub/backend/app/controller/workflow.js`、`project-sub/precheck-sub/backend/app/service/runtime.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`
- **对应控制器**：`project-sub/precheck-sub/backend/app/controller/workflow.js`

### `workflowPreview.js`

- **路径**：`project-sub/precheck-sub/backend/app/service/workflowPreview.js`
- **角色**：Service
- **作用**：向宿主机 ComfyUI :8188 提交预览并回收产物。
- **规模**：约 1320 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/frameZip.js`、`project-sub/precheck-sub/backend/app/lib/workflowParse.js`、`project-sub/precheck-sub/backend/app/lib/supplyCatalog.js`、`project-sub/precheck-sub/backend/app/lib/workflowPreview.js`、`project-sub/precheck-sub/backend/app/lib/workflowInputs.js`、`project-sub/precheck-sub/backend/app/lib/refmodApply.js`、`project-sub/precheck-sub/backend/app/lib/dualSample.js`、`project-sub/precheck-sub/backend/app/lib/directorApply.js`、`project-sub/precheck-sub/backend/app/service/probe.js`、`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/refmod.js`、`project-sub/precheck-sub/backend/app/model/runtime.js`
- **被引用**：`project-sub/precheck-sub/backend/app.js`、`project-sub/precheck-sub/backend/app/controller/workflow.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
