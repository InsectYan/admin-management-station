# project-sub/novel-sub/backend/app/lib

> 知识库索引。源码路径：`project-sub/novel-sub/backend/app/lib/`

## 目录职责

目录 project-sub/novel-sub/backend/app/lib

上级索引：[project-sub/novel-sub/backend/app](../app.md)

## 本目录文件

### `agentProxy.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/agentProxy.js`
- **角色**：后端工具库
- **作用**：调用 novel-writer / orchestrator / brainstorm 等 Skill。
- **规模**：约 277 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `aiBoundContext.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/aiBoundContext.js`
- **角色**：后端工具库
- **作用**：拼装回合 bound_context，含风格预设。
- **规模**：约 230 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/stylePresets.js`
- **被引用**：`project-sub/novel-sub/backend/app/service/aiTurn.js`

### `aiCover.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/aiCover.js`
- **角色**：后端工具库
- **作用**：封面生成：预检工作流 + ComfyUI，落盘 public/covers。
- **规模**：约 418 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiCover.js`

### `aiPatchSanitize.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/aiPatchSanitize.js`
- **角色**：后端工具库
- **作用**：清洗 AI patch JSON，只保留白名单字段。
- **规模**：约 711 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/aiPlan.js`、`project-sub/novel-sub/backend/app/lib/stylePresets.js`
- **被引用**：`project-sub/novel-sub/backend/app/lib/aiSceneRegistry.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`

### `aiPlan.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/aiPlan.js`
- **角色**：后端工具库
- **作用**：开书计划任务定义、步骤与依赖。
- **规模**：约 245 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/lib/aiPatchSanitize.js`、`project-sub/novel-sub/backend/app/lib/novelInspect.js`、`project-sub/novel-sub/backend/app/service/aiDispatch.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/novelAnomaly.js`、`project-sub/novel-sub/backend/scripts/agent-linkage-smoke.js`

### `aiSceneRegistry.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/aiSceneRegistry.js`
- **角色**：后端工具库
- **作用**：前端 scene 到 Skill 流水线与 feature_key 的注册表。
- **规模**：约 341 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/aiPatchSanitize.js`
- **被引用**：`project-sub/novel-sub/backend/app/service/aiTurn.js`

### `chapterPlan.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/chapterPlan.js`
- **角色**：后端工具库
- **作用**：章节树与空章计算。
- **规模**：约 76 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/novel.js`

### `enumCatalog.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/enumCatalog.js`
- **角色**：后端工具库
- **作用**：枚举种子数据目录。
- **规模**：约 76 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/lib/enumSeed.js`

### `enumSeed.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/enumSeed.js`
- **角色**：后端工具库
- **作用**：写入枚举表种子。
- **规模**：约 72 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/enumCatalog.js`
- **被引用**：`project-sub/novel-sub/backend/app/lib/schemaSync.js`

### `formatDateTime.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`
- **角色**：后端工具库
- **作用**：东八区时间格式化。
- **规模**：约 48 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiSession.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/generationRecord.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/service/novelAnomaly.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `llmSession.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/llmSession.js`
- **角色**：后端工具库
- **作用**：从请求提取 llm_profile。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`

### `modelFindings.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/modelFindings.js`
- **角色**：后端工具库
- **作用**：把模型 findings 转成落库行。
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/backend/scripts/skill-contract-check.js`、`project-sub/novel-sub/backend/app/service/aiReview.js`

### `novelInspect.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/novelInspect.js`
- **角色**：后端工具库
- **作用**：小说结构粗检：章与设定一致性。
- **规模**：约 452 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/aiPlan.js`
- **被引用**：`project-sub/novel-sub/backend/app/service/novelAnomaly.js`

### `novelQa.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/novelQa.js`
- **角色**：后端工具库
- **作用**：QA 模块定义与规则检查。
- **规模**：约 530 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiReview.js`

### `reportAudit.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/reportAudit.js`
- **角色**：后端工具库
- **作用**：向运维平台 POST /api/internal/audit。
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `schemaSync.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/schemaSync.js`
- **角色**：后端工具库
- **作用**：启动时跑 migrations、sync 模型、种子小说、修外键。
- **规模**：约 271 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/enumSeed.js`
- **被引用**：`project-sub/novel-sub/backend/app.js`

### `storySnapshot.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/storySnapshot.js`
- **角色**：后端工具库
- **作用**：构建发布包 snapshot JSON、版本与 hash。
- **规模**：约 425 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/storyDesk.js`、`project-sub/novel-sub/backend/scripts/story-snapshot-check.js`

### `storyTemplates.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/storyTemplates.js`
- **角色**：后端工具库
- **作用**：内置故事模板列表。
- **规模**：约 67 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/novel.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/scripts/story-snapshot-check.js`

### `stylePresets.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/stylePresets.js`
- **角色**：后端工具库
- **作用**：叙事风格预设。
- **规模**：约 29 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/novel.js`、`project-sub/novel-sub/backend/app/lib/aiBoundContext.js`、`project-sub/novel-sub/backend/app/lib/aiPatchSanitize.js`、`project-sub/novel-sub/backend/app/lib/writerContext.js`、`project-sub/novel-sub/backend/app/service/novel.js`

### `textDiff.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/textDiff.js`
- **角色**：后端工具库
- **作用**：字段/行级 diff。
- **规模**：约 57 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/generationRecord.js`

### `txtNovelImport.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/txtNovelImport.js`
- **角色**：后端工具库
- **作用**：网文 TXT 编码检测与按章拆分。
- **规模**：约 163 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/novel.js`

### `writerContext.js`

- **路径**：`project-sub/novel-sub/backend/app/lib/writerContext.js`
- **角色**：后端工具库
- **作用**：给写手 Skill 的设定摘要卡片。
- **规模**：约 95 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/stylePresets.js`
- **被引用**：`project-sub/cartoon-sub/backend/scripts/skill-contract-check.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
