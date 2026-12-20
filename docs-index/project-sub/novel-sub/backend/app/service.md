# project-sub/novel-sub/backend/app/service

> 知识库索引。源码路径：`project-sub/novel-sub/backend/app/service/`

## 目录职责

业务服务目录。

上级索引：[project-sub/novel-sub/backend/app](../app.md)

## 本目录文件

### `aiDispatch.js`

- **路径**：`project-sub/novel-sub/backend/app/service/aiDispatch.js`
- **角色**：Service
- **作用**：开书计划任务派发与跳步。
- **规模**：约 177 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/aiPlan.js`、`project-sub/novel-sub/backend/app/service/aiSession.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiSession.js`

### `aiReview.js`

- **路径**：`project-sub/novel-sub/backend/app/service/aiReview.js`
- **角色**：Service
- **作用**：验收 QA：规则、模型与 Skill。
- **规模**：约 382 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/lib/agentProxy.js`、`project-sub/novel-sub/backend/app/lib/llmSession.js`、`project-sub/novel-sub/backend/app/lib/novelQa.js`、`project-sub/novel-sub/backend/app/lib/modelFindings.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/novelChapterBody.js`、`project-sub/novel-sub/backend/app/model/novelTerm.js`、`project-sub/novel-sub/backend/app/model/consistencyIssue.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiReview.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/aiReview.js`

### `aiSession.js`

- **路径**：`project-sub/novel-sub/backend/app/service/aiSession.js`
- **角色**：Service
- **作用**：AI 会话 CRUD、消息，以及把 patch 应用到小说/设定。
- **规模**：约 115 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/model/novelAiSession.js`、`project-sub/novel-sub/backend/app/model/novelAiMessage.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiSession.js`、`project-sub/novel-sub/backend/app/service/aiDispatch.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/aiSession.js`

### `aiTurn.js`

- **路径**：`project-sub/novel-sub/backend/app/service/aiTurn.js`
- **角色**：Service
- **作用**：AI 会话一轮：场景、上下文、Skill、补丁清洗。
- **规模**：约 419 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/lib/aiSceneRegistry.js`、`project-sub/novel-sub/backend/app/lib/agentProxy.js`、`project-sub/novel-sub/backend/app/lib/llmSession.js`、`project-sub/novel-sub/backend/app/lib/aiPatchSanitize.js`、`project-sub/novel-sub/backend/app/lib/aiPlan.js`、`project-sub/novel-sub/backend/app/lib/aiBoundContext.js`、`project-sub/novel-sub/backend/app/lib/writerContext.js`、`project-sub/novel-sub/backend/app/lib/chapterPlan.js`、`project-sub/novel-sub/backend/app/service/aiSession.js`、`project-sub/novel-sub/backend/app/service/novelEnum.js`、`project-sub/novel-sub/backend/app/service/novel.js`、…共 16 项
- **被引用**：`project-sub/novel-sub/backend/app/controller/aiSession.js`、`project-sub/novel-sub/backend/app/service/aiDispatch.js`

### `collaboration.js`

- **路径**：`project-sub/novel-sub/backend/app/service/collaboration.js`
- **角色**：Service
- **作用**：协作成员、章锁、活动流。
- **规模**：约 155 行
- **引用了**：`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/storyActivity.js`、`project-sub/novel-sub/backend/app/model/storyMember.js`、`project-sub/novel-sub/backend/app/model/storyChapterLock.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/collaboration.js`、`project-sub/novel-sub/backend/app/controller/novel.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/collaboration.js`

### `dialogue.js`

- **路径**：`project-sub/novel-sub/backend/app/service/dialogue.js`
- **角色**：Service
- **作用**：对白与 choice 图。
- **规模**：约 146 行
- **引用了**：`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/storyDialogue.js`、`project-sub/novel-sub/backend/app/model/storyDialogueChoice.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/dialogue.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/dialogue.js`

### `generationRecord.js`

- **路径**：`project-sub/novel-sub/backend/app/service/generationRecord.js`
- **角色**：Service
- **作用**：写入/列出 AI 或人工变更记录。
- **规模**：约 214 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/lib/textDiff.js`、`project-sub/novel-sub/backend/app/model/novelGenerationRecord.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/novel.js`、`project-sub/novel-sub/backend/app/service/novel.js`

### `novel.js`

- **路径**：`project-sub/novel-sub/backend/app/service/novel.js`
- **角色**：Service
- **作用**：小说草稿、设定、章节正文、导入导出。
- **规模**：约 727 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/lib/chapterPlan.js`、`project-sub/novel-sub/backend/app/lib/stylePresets.js`、`project-sub/novel-sub/backend/app/lib/txtNovelImport.js`、`project-sub/novel-sub/backend/app/lib/storyTemplates.js`、`project-sub/novel-sub/backend/app/service/generationRecord.js`、`project-sub/novel-sub/backend/app/service/novelAnomaly.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/novelChapterBody.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/novel.js`、`project-sub/novel-sub/backend/app/service/aiDispatch.js`、`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/collaboration.js`、`project-sub/novel-sub/backend/app/service/dialogue.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/novel.js`

### `novelAnomaly.js`

- **路径**：`project-sub/novel-sub/backend/app/service/novelAnomaly.js`
- **角色**：Service
- **作用**：粗检异常报告与任务状态机。
- **规模**：约 230 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/lib/novelInspect.js`、`project-sub/novel-sub/backend/app/lib/aiPlan.js`、`project-sub/novel-sub/backend/app/model/novelAnomalyReport.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/novelChapterBody.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/novelAnomaly.js`、`project-sub/novel-sub/backend/app/service/novel.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/novelAnomaly.js`

### `novelEnum.js`

- **路径**：`project-sub/novel-sub/backend/app/service/novelEnum.js`
- **角色**：Service
- **作用**：枚举树查询，读 genre/theme/audience 等分类表。
- **规模**：约 61 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/novelEnum.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/novelEnum.js`

### `shellRoster.js`

- **路径**：`project-sub/novel-sub/backend/app/service/shellRoster.js`
- **角色**：Service
- **作用**：代理主应用 GET /api/project-members。
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/controller/collaboration.js`

### `snapshot.js`

- **路径**：`project-sub/novel-sub/backend/app/service/snapshot.js`
- **角色**：Service
- **作用**：故事快照 payload 读写。
- **规模**：约 194 行
- **引用了**：`project-sub/novel-sub/backend/app/service/collaboration.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/novelChapterBody.js`、`project-sub/novel-sub/backend/app/model/plotline.js`、`project-sub/novel-sub/backend/app/model/storyScript.js`、`project-sub/novel-sub/backend/app/model/storyIntentShot.js`、`project-sub/novel-sub/backend/app/model/storyDialogue.js`、`project-sub/novel-sub/backend/app/model/storyDialogueChoice.js`、`project-sub/novel-sub/backend/app/model/storySnapshot.js`、`project-sub/novel-sub/backend/app/model/storyChapterLock.js`
- **被引用**：`project-sub/novel-sub/backend/app/controller/snapshot.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/snapshot.js`

### `storyDesk.js`

- **路径**：`project-sub/novel-sub/backend/app/service/storyDesk.js`
- **角色**：Service
- **作用**：故事包、时间线、情节线、剧本、意向镜头。
- **规模**：约 1000 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/formatDateTime.js`、`project-sub/novel-sub/backend/app/lib/storySnapshot.js`、`project-sub/novel-sub/backend/app/lib/reportAudit.js`、`project-sub/novel-sub/backend/app/lib/agentProxy.js`、`project-sub/novel-sub/backend/app/lib/writerContext.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/model/novel.js`、`project-sub/novel-sub/backend/app/model/novelChapterBody.js`、`project-sub/novel-sub/backend/app/model/novelTerm.js`、`project-sub/novel-sub/backend/app/model/storyPackage.js`、`project-sub/novel-sub/backend/app/model/storyDownstream.js`、`project-sub/novel-sub/backend/app/model/consistencyIssue.js`、…共 16 项
- **被引用**：`project-sub/novel-sub/backend/app/controller/storyDesk.js`
- **对应控制器**：`project-sub/novel-sub/backend/app/controller/storyDesk.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
