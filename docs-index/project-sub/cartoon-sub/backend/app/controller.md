# project-sub/cartoon-sub/backend/app/controller

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/app/controller/`

## 目录职责

HTTP 控制器：校验入参并调用对应服务。

上级索引：[project-sub/cartoon-sub/backend/app](../app.md)

## 本目录文件

### `batch.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/batch.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、create、show、step、run、pause、resume、cancel。
- **规模**：约 77 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/batch.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/batch.js`

### `caption.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/caption.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：show、save、upload、remove、clearPrompts、removeAll、file、run、runEmpty、stop、library。
- **规模**：约 101 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/caption.js`

### `customNode.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/customNode.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：run。
- **规模**：约 25 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/customNode.js`

### `delivery.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/delivery.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：specs、createSpec、frameDiff、face、file、lineage、previewProfiles。
- **规模**：约 74 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/delivery.js`

### `director.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/director.js`
- **角色**：Controller
- **作用**：导演台 takes / candidates。
- **规模**：约 71 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/model/directorTake.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/director.js`

### `edit.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/edit.js`
- **角色**：Controller
- **作用**：剪辑时间线与导出任务。
- **规模**：约 103 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/edit.js`

### `enumCatalog.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/enumCatalog.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、show、create、update。
- **规模**：约 45 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`

### `fullAuto.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/fullAuto.js`
- **角色**：Controller
- **作用**：全自动流水线接口。
- **规模**：约 117 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/fullAuto.js`

### `health.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/health.js`
- **角色**：Controller
- **作用**：健康检查。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`

### `library.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/library.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：assets、batches、reviews、review、versions、exports、createShared、updateShared、setVisibility、bindShared、setSharedVisibility、syncProjects 等。
- **规模**：约 164 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/library.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/library.js`

### `ops_internal.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/ops_internal.js`
- **角色**：Controller
- **作用**：给运维平台的内部项目/任务/血缘接口。
- **规模**：约 58 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/ops_internal.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/ops_internal.js`

### `pipeline.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/pipeline.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：show、addNode、updateNode、removeNode、saveAgent。
- **规模**：约 55 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/pipeline.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/pipeline.js`

### `project.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/project.js`
- **角色**：Controller
- **作用**：项目、导入、分镜、资产、出图、任务、产物、实时队列。
- **规模**：约 910 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/videoTemplates.js`、`project-sub/cartoon-sub/backend/app/lib/activeRuns.js`、`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/clientAbort.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/taskStatus.js`、…共 16 项
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/project.js`

### `refmod.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/refmod.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、create、update、destroy、file。
- **规模**：约 63 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/refmod.js`

### `review.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/review.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、decide。
- **规模**：约 29 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/review.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/review.js`

### `rule.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/rule.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、create、update。
- **规模**：约 37 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/rule.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/rule.js`

### `skillSuggest.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/skillSuggest.js`
- **角色**：Controller
- **作用**：资产建议、配音、审片发现、字幕等 Skill 接口。
- **规模**：约 85 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `trash.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/trash.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、destroy。
- **规模**：约 29 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/trash.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/trash.js`

### `voiceLibrary.js`

- **路径**：`project-sub/cartoon-sub/backend/app/controller/voiceLibrary.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、extract、rename、remove、file。
- **规模**：约 101 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`、`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/router.js`
- **对应服务**：`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
