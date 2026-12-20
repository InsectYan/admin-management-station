# project-sub/novel-sub/frontend/src/services

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/services/`

## 目录职责

业务服务目录。

上级索引：[project-sub/novel-sub/frontend/src](../src.md)

## 本目录文件

### `aiService.js`

- **路径**：`project-sub/novel-sub/frontend/src/services/aiService.js`
- **角色**：前端 API 封装
- **作用**：AI 会话、回合、SSE、dispatch、封面 API。
- **规模**：约 149 行
- **导出**：`listAiSessions`、`createAiSession`、`updateAiSession`、`deleteAiSession`、`listAiMessages`、`postAiTurn`、`applyAiMessage`、`dispatchAiPlan`、`streamAiTurn`
- **引用了**：`project-sub/novel-sub/frontend/src/services/apiConfig.js`、`project-sub/novel-sub/frontend/src/utils/llmProfileSession.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`、`project-sub/novel-sub/frontend/src/composables/useAiDock.js`、`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `apiConfig.js`

- **路径**：`project-sub/novel-sub/frontend/src/services/apiConfig.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 apiConfig.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 60 行
- **导出**：`resolveApiBase`、`isQiankunEmbedded`、`api`
- **引用了**：`project-sub/novel-sub/frontend/src/lib/publicHost.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/MainLayout.vue`、`project-sub/novel-sub/frontend/src/services/aiService.js`、`project-sub/novel-sub/frontend/src/services/enumService.js`、`project-sub/novel-sub/frontend/src/services/novelService.js`

### `enumService.js`

- **路径**：`project-sub/novel-sub/frontend/src/services/enumService.js`
- **角色**：前端 API 封装
- **作用**：GET /api/novel-enums。
- **规模**：约 14 行
- **导出**：`fetchNovelEnums`
- **引用了**：`project-sub/novel-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/novel-sub/frontend/src/composables/useNovelEnums.js`

### `novelService.js`

- **路径**：`project-sub/novel-sub/frontend/src/services/novelService.js`
- **角色**：前端 API 封装
- **作用**：封装本子几乎全部 REST：小说、故事台、协作等。
- **规模**：约 347 行
- **导出**：`fetchNovels`、`fetchStylePresets`、`saveNovelStyle`、`fetchNovel`、`createNovel`、`importNovelTxt`、`fetchStoryTemplates`、`createNovelFromTemplate`、`updateNovel`、`deleteNovel`、`batchDeleteNovels`、`fetchNovelSetting`、`updateNovelSetting`、`fetchChapterMeta`、`fetchEmptyChapters`、`fetchNovelReader`
- **引用了**：`project-sub/novel-sub/frontend/src/services/apiConfig.js`、`project-sub/novel-sub/frontend/src/utils/llmProfileSession.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/AnomalyFixPanel.vue`、`project-sub/novel-sub/frontend/src/components/novel/CoverGenerateField.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailDownstreams.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailGenerationRecords.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailIntentShots.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailPlotlines.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailReader.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailScripts.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailStoryPackages.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailTeam.vue`、`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`、…共 20 项

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
