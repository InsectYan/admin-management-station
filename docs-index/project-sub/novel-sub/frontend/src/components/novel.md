# project-sub/novel-sub/frontend/src/components/novel

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/components/novel/`

## 目录职责

前端组件目录。

上级索引：[project-sub/novel-sub/frontend/src/components](../components.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `ai/` | [ai.md](./novel/ai.md) | 前端组件目录。 |
| `create/` | [create.md](./novel/create.md) | 前端组件目录。 |
| `detail/` | [detail.md](./novel/detail.md) | 前端组件目录。 |
| `markdown/` | [markdown.md](./novel/markdown.md) | 前端组件目录。 |

## 本目录文件

### `AnomalyFixPanel.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/AnomalyFixPanel.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 AnomalyFixPanel。
- **规模**：约 218 行
- **引用了**：`project-sub/novel-sub/frontend/src/utils/novelDetail.js`、`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`、`project-sub/novel-sub/frontend/src/services/novelService.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/detail/DetailChapterStudio.vue`、`project-sub/novel-sub/frontend/src/views/NovelCreatePage.vue`

### `CoverGenerateField.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/CoverGenerateField.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 CoverGenerateField。
- **规模**：约 365 行
- **引用了**：`project-sub/novel-sub/frontend/src/services/novelService.js`、`project-sub/novel-sub/frontend/src/lib/publicHost.js`、`project-sub/novel-sub/frontend/src/components/MediaFileList.vue`、`project-sub/novel-sub/frontend/src/components/RandomSeedField.vue`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepBasicInfo.vue`

### `NovelDetailDrawer.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/NovelDetailDrawer.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 NovelDetailDrawer。
- **规模**：约 113 行
- **引用了**：`project-sub/novel-sub/frontend/src/components/novel/markdown/NovelMarkdown.vue`、`project-sub/novel-sub/frontend/src/utils/formatDateTime.js`、`project-sub/novel-sub/frontend/src/utils/novelMeta.js`、`project-sub/novel-sub/frontend/src/lib/publicHost.js`
- **被引用**：无（或仅被框架按约定加载）

### `NovelEditDialog.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 NovelEditDialog。
- **规模**：约 235 行
- **引用了**：`project-sub/novel-sub/frontend/src/utils/novelMeta.js`、`project-sub/novel-sub/frontend/src/composables/useNovelEnums.js`、`project-sub/novel-sub/frontend/src/components/novel/ai/AiFormDock.vue`、`project-sub/novel-sub/frontend/src/components/novel/CoverGenerateField.vue`、`project-sub/novel-sub/frontend/src/components/novel/StylePresetField.vue`、`project-sub/novel-sub/frontend/src/utils/aiScenes.js`、`project-sub/novel-sub/frontend/src/utils/aiApplyPatch.js`、`project-sub/novel-sub/frontend/src/utils/novelCreateSchema.js`
- **被引用**：`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `StylePresetField.vue`

- **路径**：`project-sub/novel-sub/frontend/src/components/novel/StylePresetField.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 StylePresetField。
- **规模**：约 51 行
- **引用了**：`project-sub/novel-sub/frontend/src/composables/useStylePresets.js`
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/NovelEditDialog.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepBasicInfo.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
