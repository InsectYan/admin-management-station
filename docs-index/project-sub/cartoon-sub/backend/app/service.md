# project-sub/cartoon-sub/backend/app/service

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/app/service/`

## 目录职责

业务服务：项目、生成、全自动、剪辑、素材和运维内部接口。

上级索引：[project-sub/cartoon-sub/backend/app](../app.md)

## 本目录文件

### `autoJob.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`
- **角色**：Service
- **作用**：自动任务队列项。
- **规模**：约 543 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/promptDuration.js`、`project-sub/cartoon-sub/backend/app/lib/shotList.js`、`project-sub/cartoon-sub/backend/app/lib/executionTrace.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/model/autoJobItem.js`、`project-sub/cartoon-sub/backend/app/model/autoJob.js`、`project-sub/cartoon-sub/backend/app/model/prompt.js`、`project-sub/cartoon-sub/backend/app/model/shotBinding.js`、`project-sub/cartoon-sub/backend/app/model/fullRun.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、…共 15 项
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/fullAuto.js`、`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`

### `batch.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/batch.js`
- **角色**：Service
- **作用**：批次与批次项。
- **规模**：约 205 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/contentCatalog.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/batch.js`、`project-sub/cartoon-sub/backend/app/model/batchItem.js`、`project-sub/cartoon-sub/backend/app/model/rule.js`、`project-sub/cartoon-sub/backend/app/model/copyBlock.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/batch.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/batch.js`

### `caption.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/caption.js`
- **角色**：Service
- **作用**：字幕板与字幕卡。
- **规模**：约 771 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/model/captionBoard.js`、`project-sub/cartoon-sub/backend/app/model/captionCard.js`
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/caption.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/caption.js`

### `capture.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/capture.js`
- **角色**：Service
- **作用**：从产物截帧。
- **规模**：约 106 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/lib/shotList.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、`project-sub/cartoon-sub/backend/app/model/output.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`

### `customNode.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/customNode.js`
- **角色**：Service
- **作用**：按 pipeline 节点执行自定义步骤。
- **规模**：约 193 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/pipelineDefaults.js`、`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`、`project-sub/cartoon-sub/backend/app/lib/productionInput.js`、`project-sub/cartoon-sub/backend/app/lib/scriptGate.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/pipelineNode.js`、`project-sub/cartoon-sub/backend/app/model/reviewFinding.js`、`project-sub/cartoon-sub/backend/app/model/import.js`、`project-sub/cartoon-sub/backend/app/model/asset.js`、`project-sub/cartoon-sub/backend/app/model/shotBinding.js`、…共 16 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/customNode.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/customNode.js`

### `delivery.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/delivery.js`
- **角色**：Service
- **作用**：交付与导出规格。
- **规模**：约 380 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/exportPresets.js`、`project-sub/cartoon-sub/backend/app/lib/shotList.js`、`project-sub/cartoon-sub/backend/app/lib/complianceCheck.js`、`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、`project-sub/cartoon-sub/backend/app/model/output.js`、`project-sub/cartoon-sub/backend/app/model/edit.js`、`project-sub/cartoon-sub/backend/app/model/edit_job.js`、`project-sub/cartoon-sub/backend/app/model/exportSpec.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`、…共 13 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/delivery.js`、`project-sub/cartoon-sub/backend/app/controller/ops_internal.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/delivery.js`

### `director.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/director.js`
- **角色**：Service
- **作用**：导演台 takes、slots、segments。
- **规模**：约 727 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/framePrompt.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/model/directorTake.js`、`project-sub/cartoon-sub/backend/app/model/directorSegment.js`、`project-sub/cartoon-sub/backend/app/model/directorSlot.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、`project-sub/cartoon-sub/backend/app/model/output.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`、…共 16 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/director.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/director.js`

### `draft.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/draft.js`
- **角色**：Service
- **作用**：草稿与 LLM 提示词生成。人物描述写出面部特写和 16:9 三视图。写提示词时检测出场人物图集并送入 `has_character_refs`。视频高密度和首尾帧高密度分别改走 `cartoon-dense-prompt-skill`。
- **规模**：约 2085 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`、`project-sub/cartoon-sub/backend/app/lib/clientAbort.js`、`project-sub/cartoon-sub/backend/app/lib/productionInput.js`、`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/storyCoverage.js`、`project-sub/cartoon-sub/backend/app/lib/scriptGate.js`、`project-sub/cartoon-sub/backend/app/lib/rosterNames.js`、`project-sub/cartoon-sub/backend/app/lib/promptText.js`、`project-sub/cartoon-sub/backend/app/lib/promptDuration.js`、`project-sub/cartoon-sub/backend/app/lib/promptSkill.js`、`project-sub/cartoon-sub/backend/app/lib/topics.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`、`project-sub/cartoon-sub/backend/app/lib/sceneSpace.js`、…共 28 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`

### `edit_export.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/edit_export.js`
- **角色**：Service
- **作用**：ffmpeg 导出成片。
- **规模**：约 242 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/lib/reportAudit.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/model/edit_job.js`、`project-sub/cartoon-sub/backend/app/model/edit.js`、`project-sub/cartoon-sub/backend/app/model/edit_track.js`、`project-sub/cartoon-sub/backend/app/model/edit_clip.js`、`project-sub/cartoon-sub/backend/app/model/output.js`
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/edit.js`

### `edit.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/edit.js`
- **角色**：Service
- **作用**：剪辑时间线读写。
- **规模**：约 663 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/lib/streamFile.js`、`project-sub/cartoon-sub/backend/app/lib/shotList.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、`project-sub/cartoon-sub/backend/app/model/output.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`、`project-sub/cartoon-sub/backend/app/model/directorTake.js`、`project-sub/cartoon-sub/backend/app/model/directorSegment.js`、`project-sub/cartoon-sub/backend/app/model/edit.js`、`project-sub/cartoon-sub/backend/app/model/edit_track.js`、…共 15 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/edit.js`

### `enumCatalog.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`
- **角色**：Service
- **作用**：漫剧枚举目录。
- **规模**：约 368 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/topics.js`、`project-sub/cartoon-sub/backend/app/lib/contentCatalog.js`、`project-sub/cartoon-sub/backend/app/model/enumItem.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/enumCatalog.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/enumCatalog.js`

### `fullAuto.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/fullAuto.js`
- **角色**：Service
- **作用**：全自动流水线。人物三视图按 16:9 出图：左侧大幅面部特写，右侧正面、侧面、背面全身。首尾帧工作流能接参考图时，有图集就送图集。全流程和批量生成会分别记下视频高密度提示词和首尾帧高密度提示词。
- **规模**：约 2551 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`、`project-sub/cartoon-sub/backend/app/lib/activeRuns.js`、`project-sub/cartoon-sub/backend/app/lib/shotList.js`、`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/assetExcerpt.js`、`project-sub/cartoon-sub/backend/app/lib/framePrompt.js`、`project-sub/cartoon-sub/backend/app/lib/galleryRefs.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`、`project-sub/cartoon-sub/backend/app/lib/scriptGate.js`、`project-sub/cartoon-sub/backend/app/lib/promptDuration.js`、`project-sub/cartoon-sub/backend/app/lib/topics.js`、`project-sub/cartoon-sub/backend/app/lib/promptSkill.js`、`project-sub/cartoon-sub/backend/app/lib/shotAssets.js`、…共 32 项
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/fullAuto.js`

### `generate.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/generate.js`
- **角色**：Service
- **作用**：出图链路：先问 precheck 依赖并 bind，再向 ComfyUI 提交。文生图、文生视频有图集时挂参考图。
- **规模**：约 2128 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/lib/reportAudit.js`、`project-sub/cartoon-sub/backend/app/lib/complianceCheck.js`、`project-sub/cartoon-sub/backend/app/lib/activeRuns.js`、`project-sub/cartoon-sub/backend/app/lib/usageSummary.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`、`project-sub/cartoon-sub/backend/app/lib/sceneSpace.js`、`project-sub/cartoon-sub/backend/app/lib/promptDuration.js`、`project-sub/cartoon-sub/backend/app/lib/framePrompt.js`、`project-sub/cartoon-sub/backend/app/lib/galleryRefs.js`、`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、…共 32 项
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/service/ops_internal.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `library.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/library.js`
- **角色**：Service
- **作用**：全局素材库。
- **规模**：约 714 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/exportPresets.js`、`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/sceneSpace.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/refmod.js`、`project-sub/cartoon-sub/backend/app/model/asset.js`、`project-sub/cartoon-sub/backend/app/model/libraryAsset.js`、`project-sub/cartoon-sub/backend/app/model/shotBinding.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、…共 19 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/library.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/library.js`

### `liveWork.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/liveWork.js`
- **角色**：Service
- **作用**：进行中任务的实时状态。
- **规模**：约 1058 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/activeRuns.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/model/fullRun.js`、`project-sub/cartoon-sub/backend/app/model/autoJob.js`、`project-sub/cartoon-sub/backend/app/model/autoJobItem.js`、`project-sub/cartoon-sub/backend/app/model/captionCard.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、…共 16 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`

### `localQueue.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/localQueue.js`
- **角色**：Service
- **作用**：本机生成队列。
- **规模**：约 125 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/localGate.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`
- **被引用**：`project-sub/cartoon-sub/backend/app.js`、`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `ops_internal.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/ops_internal.js`
- **角色**：Service
- **作用**：给 ops-sub 的内部项目/任务/血缘接口。
- **规模**：约 233 行
- **引用了**：`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/task.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`、`project-sub/cartoon-sub/backend/app/model/prompt.js`、`project-sub/cartoon-sub/backend/app/model/output.js`、`project-sub/cartoon-sub/backend/app/model/videoTask.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/ops_internal.js`、`project-sub/cartoon-sub/backend/app/service/project.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/ops_internal.js`

### `pipeline.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/pipeline.js`
- **角色**：Service
- **作用**：流水线节点。
- **规模**：约 128 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/pipelineDefaults.js`、`project-sub/cartoon-sub/backend/app/lib/modelGate.js`、`project-sub/cartoon-sub/backend/app/model/pipelineNode.js`、`project-sub/cartoon-sub/backend/app/model/agentConfig.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/pipeline.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/pipeline.js`

### `project.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/project.js`
- **角色**：Service
- **作用**：项目、导入小说快照、分镜与资产主流程。
- **规模**：约 3253 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/sceneSpace.js`、`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/rebasePlan.js`、`project-sub/cartoon-sub/backend/app/lib/reportAudit.js`、`project-sub/cartoon-sub/backend/app/lib/videoTemplates.js`、`project-sub/cartoon-sub/backend/app/lib/shotAssets.js`、`project-sub/cartoon-sub/backend/app/lib/rosterNames.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`、`project-sub/cartoon-sub/backend/app/lib/promptText.js`、`project-sub/cartoon-sub/backend/app/lib/framePrompt.js`、`project-sub/cartoon-sub/backend/app/lib/galleryRefs.js`、…共 47 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/batch.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/review.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/project.js`

### `refmod.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/refmod.js`
- **角色**：Service
- **作用**：项目级参考图 cartoon_refmods。
- **规模**：约 511 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/shotAssets.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`、`project-sub/cartoon-sub/backend/app/lib/sceneSpace.js`、`project-sub/cartoon-sub/backend/app/model/refmod.js`、`project-sub/cartoon-sub/backend/app/model/shotBinding.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/asset.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/refmod.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/refmod.js`

### `review.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/review.js`
- **角色**：Service
- **作用**：审片与发现问题。
- **规模**：约 53 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/reportAudit.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/review.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/review.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/review.js`

### `rule.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/rule.js`
- **角色**：Service
- **作用**：项目规则。
- **规模**：约 56 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/contentCatalog.js`、`project-sub/cartoon-sub/backend/app/model/rule.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/rule.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/rule.js`

### `shellRoster.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/shellRoster.js`
- **角色**：Service
- **作用**：向主应用取项目成员。
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`

### `skillSuggest.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`
- **角色**：Service
- **作用**：资产建议、配音、审片、字幕，经 agentProxy。
- **规模**：约 490 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/agentProxy.js`、`project-sub/cartoon-sub/backend/app/lib/pipelineDefaults.js`、`project-sub/cartoon-sub/backend/app/lib/modelGate.js`、`project-sub/cartoon-sub/backend/app/lib/productionInput.js`、`project-sub/cartoon-sub/backend/app/lib/reportAudit.js`、`project-sub/cartoon-sub/backend/app/lib/shotList.js`、`project-sub/cartoon-sub/backend/app/lib/assetProfile.js`、`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/pipelineNode.js`、…共 21 项
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/skillSuggest.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/skillSuggest.js`

### `taskStatus.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/taskStatus.js`
- **角色**：Service
- **作用**：汇总正在执行的任务状态，带 Comfy 步数、完成计数、全自动序号、拆镜镜头数、字速和导出进度，给页面判断何时刷新数据。
- **规模**：约 276 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/activeRuns.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`

### `trash.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/trash.js`
- **角色**：Service
- **作用**：回收站。
- **规模**：约 232 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/model/project.js`、`project-sub/cartoon-sub/backend/app/model/shot.js`、`project-sub/cartoon-sub/backend/app/model/import.js`、`project-sub/cartoon-sub/backend/app/model/promptTrace.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/trash.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/trash.js`

### `voiceLibrary.js`

- **路径**：`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`
- **角色**：Service
- **作用**：配音库，目录由 VOICE_LIBRARY_DIR 指定。
- **规模**：约 293 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/mediaPaths.js`、`project-sub/cartoon-sub/backend/app/lib/mediaTools.js`、`project-sub/cartoon-sub/backend/app/model/asset.js`、`project-sub/cartoon-sub/backend/app/model/voiceCue.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/voiceLibrary.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`
- **对应控制器**：`project-sub/cartoon-sub/backend/app/controller/voiceLibrary.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
