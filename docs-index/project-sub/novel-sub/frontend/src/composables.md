# project-sub/novel-sub/frontend/src/composables

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/composables/`

## 目录职责

目录 project-sub/novel-sub/frontend/src/composables

上级索引：[project-sub/novel-sub/frontend/src](../src.md)

## 本目录文件

### `useAiDock.js`

- **路径**：`project-sub/novel-sub/frontend/src/composables/useAiDock.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useAiDock.js。
- **规模**：约 388 行
- **导出**：`useAiDock`
- **引用了**：`project-sub/novel-sub/frontend/src/utils/aiScenes.js`、`project-sub/novel-sub/frontend/src/utils/aiReplyText.js`、`project-sub/novel-sub/frontend/src/utils/aiChatDisplay.js`、`project-sub/novel-sub/frontend/src/services/aiService.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`

### `useNavCollapse.js`

- **路径**：`project-sub/novel-sub/frontend/src/composables/useNavCollapse.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useNavCollapse.js。
- **规模**：约 32 行
- **导出**：`useNavCollapse`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/NavMenu.vue`

### `useNovelCreateWizard.js`

- **路径**：`project-sub/novel-sub/frontend/src/composables/useNovelCreateWizard.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useNovelCreateWizard.js。
- **规模**：约 674 行
- **导出**：`useNovelCreateWizard`
- **引用了**：`project-sub/novel-sub/frontend/src/services/aiService.js`、`project-sub/novel-sub/frontend/src/utils/aiSettingAutorun.js`、`project-sub/novel-sub/frontend/src/utils/novelDetail.js`、`project-sub/novel-sub/frontend/src/utils/chapterTree.js`、`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`、`project-sub/novel-sub/frontend/src/services/novelService.js`、`project-sub/novel-sub/frontend/src/utils/aiApplyPatch.js`
- **被引用**：`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `useNovelDetail.js`

- **路径**：`project-sub/novel-sub/frontend/src/composables/useNovelDetail.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useNovelDetail.js。
- **规模**：约 295 行
- **导出**：`useNovelDetail`
- **引用了**：`project-sub/novel-sub/frontend/src/services/novelService.js`、`project-sub/novel-sub/frontend/src/utils/formatDateTime.js`、`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`、`project-sub/novel-sub/frontend/src/utils/novelDetail.js`
- **被引用**：`project-sub/novel-sub/frontend/src/views/NovelDetailPage.vue`

### `useNovelEnums.js`

- **路径**：`project-sub/novel-sub/frontend/src/composables/useNovelEnums.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useNovelEnums.js。
- **规模**：约 71 行
- **导出**：`useNovelEnums`、`genrePathFromNovel`、`applyGenrePath`
- **引用了**：`project-sub/novel-sub/frontend/src/services/enumService.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepBasicInfo.vue`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`、`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `useStylePresets.js`

- **路径**：`project-sub/novel-sub/frontend/src/composables/useStylePresets.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useStylePresets.js。
- **规模**：约 36 行
- **导出**：`useStylePresets`
- **引用了**：`project-sub/novel-sub/frontend/src/services/novelService.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/StylePresetField.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailBasicInfo.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
