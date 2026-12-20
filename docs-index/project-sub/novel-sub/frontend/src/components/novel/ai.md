# project-sub/novel-sub/frontend/src/components/novel/ai

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/components/novel/ai/`

## 目录职责

前端组件目录。

上级索引：[project-sub/novel-sub/frontend/src/components/novel](../novel.md)

## 本目录文件

### `AiChatThread.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiChatThread.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 AiChatThread。
- **规模**：约 210 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/markdown/NovelMarkdown.vue`、`project-sub/novel-sub/frontend/src/utils/aiReplyText.js`、`project-sub/novel-sub/frontend/src/utils/aiChatDisplay.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`

### `AiFormDock.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 AiFormDock。
- **规模**：约 497 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiSceneTree.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiChatThread.vue`、`project-sub/novel-sub/frontend/src/composables/useAiDock.js`、`project-sub/novel-sub/frontend/src/utils/aiScenes.js`、`project-sub/novel-sub/frontend/src/utils/aiChatDisplay.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `AiOpenBookDialog.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 AiOpenBookDialog。
- **规模**：约 125 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`、`project-sub/novel-sub/frontend/src/utils/aiScenes.js`、`project-sub/novel-sub/frontend/src/services/aiService.js`、`project-sub/novel-sub/frontend/src/utils/aiDispatchNav.js`、`project-sub/novel-sub/frontend/src/utils/novelDetail.js`
- **被引用**：`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `AiSceneTree.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiSceneTree.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 AiSceneTree。
- **规模**：约 192 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
