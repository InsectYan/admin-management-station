# project-sub/novel-sub/frontend/src/views

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/views/`

## 目录职责

路由页面目录。

上级索引：[project-sub/novel-sub/frontend/src](../src.md)

## 本目录文件

### `AnomalyDetailPage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/AnomalyDetailPage.vue`
- **角色**：页面
- **作用**：异常登记详情与修复。
- **规模**：约 226 行
- **引用了**：`project-sub/novel-sub/frontend/src/services/novelService.js`、`project-sub/novel-sub/frontend/src/utils/novelDetail.js`、`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

### `AnomalyListPage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/AnomalyListPage.vue`
- **角色**：页面
- **作用**：异常登记列表。
- **规模**：约 124 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/PageShell.vue`、`project-sub/novel-sub/frontend/src/services/novelService.js`
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

### `NovelCreatePage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`
- **角色**：页面
- **作用**：六步创建壳，组合 Step 组件与 AI 坞。
- **规模**：约 605 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/create/NovelCreateShell.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/NovelCreateSteps.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/NovelCreateFooter.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepWorldSetting.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepFactions.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepCharacters.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepOutline.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepContentOrg.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`、`project-sub/novel-sub/frontend/src/components/novel/AnomalyFixPanel.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailPlotlines.vue`、…共 23 项
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

### `NovelDetailPage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/NovelDetailPage.vue`
- **角色**：页面
- **作用**：详情多 Tab：设定、单章、阅读、发布、协作、记录。
- **规模**：约 302 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/detail/NovelDetailShell.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/NovelDetailTabs.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/NovelDetailFooter.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailDownstreams.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailWorldSetting.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailFactions.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailCharacters.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailOutline.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailContentOrg.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/DetailReader.vue`、…共 22 项
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

### `NovelListPage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`
- **角色**：页面
- **作用**：小说看板/表格列表、批量删除，进入详情或创建。
- **规模**：约 1104 行
- **引用了**：`project-sub/novel-sub/frontend/src/utils/tableBulkDelete.js`、`project-sub/novel-sub/frontend/src/components/PageShell.vue`、`project-sub/novel-sub/frontend/src/components/DataTablePanel.vue`、`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiOpenBookDialog.vue`、`project-sub/novel-sub/frontend/src/utils/novelQa.js`、`project-sub/novel-sub/frontend/src/utils/formatDateTime.js`、`project-sub/novel-sub/frontend/src/lib/publicHost.js`、`project-sub/novel-sub/frontend/src/composables/useNovelEnums.js`、`project-sub/novel-sub/frontend/src/utils/chapterTree.js`、`project-sub/novel-sub/frontend/src/utils/novelDetail.js`、`project-sub/novel-sub/frontend/src/services/novelService.js`、…共 13 项
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

### `NovelQaPage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/NovelQaPage.vue`
- **角色**：页面
- **作用**：验收核检页。
- **规模**：约 623 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/create/CharacterRelationGraph.vue`、`project-sub/novel-sub/frontend/src/components/novel/markdown/NovelMarkdown.vue`、`project-sub/novel-sub/frontend/src/services/novelService.js`、`project-sub/novel-sub/frontend/src/utils/novelQa.js`
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

### `StoryTemplatePage.vue`

- **路径**：`project-sub/novel-sub/frontend/src/views/StoryTemplatePage.vue`
- **角色**：页面
- **作用**：从模板创建小说。
- **规模**：约 108 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/PageShell.vue`、`project-sub/novel-sub/frontend/src/services/novelService.js`
- **被引用**：`project-sub/novel-sub/frontend/src/router/index.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
