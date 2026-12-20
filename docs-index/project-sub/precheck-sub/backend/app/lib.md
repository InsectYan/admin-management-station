# project-sub/precheck-sub/backend/app/lib

> 知识库索引。源码路径：`project-sub/precheck-sub/backend/app/lib/`

## 目录职责

目录 project-sub/precheck-sub/backend/app/lib

上级索引：[project-sub/precheck-sub/backend/app](../app.md)

## 本目录文件

### `captionTemplates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/captionTemplates.js`
- **角色**：后端工具库
- **作用**：Caption 工作流模板与重命名映射。
- **规模**：约 184 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

### `directorApply.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/directorApply.js`
- **角色**：后端工具库
- **作用**：把导演参数写入工作流图。
- **规模**：约 280 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/h3Templates.js`
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `directorTemplates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/directorTemplates.js`
- **角色**：后端工具库
- **作用**：导演模式工作流模板。
- **规模**：约 183 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/h3Templates.js`
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

### `dualSample.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/dualSample.js`
- **角色**：后端工具库
- **作用**：双采样缩放常量。
- **规模**：约 64 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `frameZip.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/frameZip.js`
- **角色**：后端工具库
- **作用**：把预览帧打成 zip。
- **规模**：约 95 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `h3ImageSize.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/h3ImageSize.js`
- **角色**：后端工具库
- **作用**：H3 分辨率计算。
- **规模**：约 35 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/lib/workflowPreview.js`

### `h3Templates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/h3Templates.js`
- **角色**：后端工具库
- **作用**：MiniMax H3 工作流模板。
- **规模**：约 452 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/lib/directorApply.js`、`project-sub/precheck-sub/backend/app/lib/directorTemplates.js`、`project-sub/precheck-sub/backend/app/service/workflow.js`

### `imageCatalogTemplates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/imageCatalogTemplates.js`
- **角色**：后端工具库
- **作用**：图像目录类工作流模板。
- **规模**：约 375 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

### `modelTree.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/modelTree.js`
- **角色**：后端工具库
- **作用**：模型目录树，给级联选择器用。
- **规模**：约 60 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/modelCatalog.js`

### `qwen21Templates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/qwen21Templates.js`
- **角色**：后端工具库
- **作用**：Qwen 2.1 工作流模板。
- **规模**：约 156 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

### `qwenEditTemplates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/qwenEditTemplates.js`
- **角色**：后端工具库
- **作用**：Qwen 编辑工作流模板。
- **规模**：约 120 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

### `refmodApply.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/refmodApply.js`
- **角色**：后端工具库
- **作用**：把参考图注入工作流图。
- **规模**：约 50 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `schemaSync.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/schemaSync.js`
- **角色**：后端工具库
- **作用**：启动时执行 init.sql/migrations，并对齐 ORM 与库表。
- **规模**：约 77 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app.js`

### `supplyCatalog.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/supplyCatalog.js`
- **角色**：后端工具库
- **作用**：依赖/供给差异，给前端缺模提示。
- **规模**：约 696 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `workflowInputs.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/workflowInputs.js`
- **角色**：后端工具库
- **作用**：给前端用的可编辑字段元数据。
- **规模**：约 480 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/controller/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `workflowParse.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/workflowParse.js`
- **角色**：后端工具库
- **作用**：解析 Comfy API JSON，得到所需节点与模型。
- **规模**：约 59 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `workflowPreview.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/workflowPreview.js`
- **角色**：后端工具库
- **作用**：预览图补丁等共享辅助。
- **规模**：约 530 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/h3ImageSize.js`
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflowPreview.js`

### `zImageTemplates.js`

- **路径**：`project-sub/precheck-sub/backend/app/lib/zImageTemplates.js`
- **角色**：后端工具库
- **作用**：ZImage 工作流模板。
- **规模**：约 129 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/precheck-sub/backend/app/service/workflow.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
