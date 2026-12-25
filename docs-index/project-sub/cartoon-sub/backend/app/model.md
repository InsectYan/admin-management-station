# project-sub/cartoon-sub/backend/app/model

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/app/model/`

## 目录职责

Sequelize 模型，映射 cartoon_db 表。

上级索引：[project-sub/cartoon-sub/backend/app](../app.md)

## 本目录文件

### `agentConfig.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/agentConfig.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_agent_configs`（Egg 按文件名自动加载）。
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/pipeline.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `asset.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/asset.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_assets`（Egg 按文件名自动加载）。
- **规模**：约 37 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`、`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`

### `autoJob.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/autoJob.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_auto_jobs`（Egg 按文件名自动加载）。
- **规模**：约 45 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `autoJobItem.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/autoJobItem.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_auto_job_items`（Egg 按文件名自动加载）。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`

### `batch.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/batch.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_batches`（Egg 按文件名自动加载）。
- **规模**：约 25 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/batch.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/library.js`

### `batchItem.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/batchItem.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_batch_items`（Egg 按文件名自动加载）。
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/batch.js`

### `captionBoard.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/captionBoard.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_caption_boards`（Egg 按文件名自动加载）。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/caption.js`

### `captionCard.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/captionCard.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_caption_cards`（Egg 按文件名自动加载）。
- **规模**：约 33 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`

### `copyBlock.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/copyBlock.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_copy_blocks`（Egg 按文件名自动加载）。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/batch.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `directorSegment.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/directorSegment.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_director_segments`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`

### `directorSlot.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/directorSlot.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_director_slots`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/director.js`

### `directorTake.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/directorTake.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_director_takes`（Egg 按文件名自动加载）。
- **规模**：约 36 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/director.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `edit_clip.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/edit_clip.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_edit_clips`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `edit_job.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/edit_job.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_edit_jobs`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `edit_track.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/edit_track.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_edit_tracks`（Egg 按文件名自动加载）。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `edit.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/edit.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_edits`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `enumItem.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/enumItem.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_enums`（Egg 按文件名自动加载）。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`

### `exportSpec.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/exportSpec.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_export_specs`（Egg 按文件名自动加载）。
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `fullRun.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/fullRun.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_full_runs`（Egg 按文件名自动加载）。含视频高密度提示词和首尾帧高密度提示词开关。
- **规模**：约 50 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `import.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/import.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_imports`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/trash.js`

### `libraryAsset.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/libraryAsset.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_library_assets`（Egg 按文件名自动加载）。
- **规模**：约 37 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `output.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/output.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_outputs`（Egg 按文件名自动加载）。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/ops_internal.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `pipelineNode.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/pipelineNode.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_pipeline_nodes`（Egg 按文件名自动加载）。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/pipeline.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `project.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/project.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_projects`（Egg 按文件名自动加载）。
- **规模**：约 61 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/cartoonMeta.js`、`project-sub/cartoon-sub/backend/app/lib/topics.js`
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/batch.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、…共 21 项

### `prompt.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/prompt.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_prompts`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/ops_internal.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `promptTrace.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/promptTrace.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_prompt_traces`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/trash.js`

### `refmod.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/refmod.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_refmods`（Egg 按文件名自动加载）。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`

### `review.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/review.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_reviews`（Egg 按文件名自动加载）。
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/review.js`

### `reviewFinding.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/reviewFinding.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_review_findings`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `rule.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/rule.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_rules`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/batch.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/rule.js`

### `shot.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/shot.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_shots`（Egg 按文件名自动加载）。
- **规模**：约 40 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/lib/executionTrace.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、…共 18 项

### `shotBinding.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/shotBinding.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_shot_bindings`（Egg 按文件名自动加载）。
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/customNode.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/draft.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/refmod.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`

### `task.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/task.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_tasks`（Egg 按文件名自动加载）。
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/capture.js`、`project-sub/cartoon-sub/backend/app/service/delivery.js`、`project-sub/cartoon-sub/backend/app/service/director.js`、`project-sub/cartoon-sub/backend/app/service/edit.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/library.js`、`project-sub/cartoon-sub/backend/app/service/liveWork.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`、`project-sub/cartoon-sub/backend/app/service/ops_internal.js`、…共 13 项

### `typePanel.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/typePanel.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_type_panels`（Egg 按文件名自动加载）。
- **规模**：约 28 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/project.js`

### `videoTask.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/videoTask.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_video_tasks`（Egg 按文件名自动加载）。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/ops_internal.js`、`project-sub/cartoon-sub/backend/app/service/project.js`

### `voiceCue.js`

- **路径**：`project-sub/cartoon-sub/backend/app/model/voiceCue.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `cartoon_voice_cues`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/app/service/project.js`、`project-sub/cartoon-sub/backend/app/service/skillSuggest.js`、`project-sub/cartoon-sub/backend/app/service/voiceLibrary.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
