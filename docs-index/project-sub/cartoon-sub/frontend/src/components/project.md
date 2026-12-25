# project-sub/cartoon-sub/frontend/src/components/project

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/components/project/`

## 目录职责

项目详情、剧本、分镜表和对话框。

上级索引：[project-sub/cartoon-sub/frontend/src/components](../components.md)

## 本目录文件

### `ProjectDialogs.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/project/ProjectDialogs.vue`
- **角色**：前端组件
- **作用**：项目详情弹窗。全自动人物设定图写面部特写和 16:9 三视图。首尾帧能接参考图时，有图集就送参考图。生成提示词的表单可分别打开视频高密度提示词和首尾帧高密度提示词。
- **规模**：约 610 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/lib/formTips.js`、`project-sub/cartoon-sub/frontend/src/components/CartoonMarkdown.vue`、`project-sub/cartoon-sub/frontend/src/views/ShotGeneratePage.vue`、`project-sub/cartoon-sub/frontend/src/components/RegionLoad.vue`、`project-sub/cartoon-sub/frontend/src/components/PromptDraftForm.vue`、`project-sub/cartoon-sub/frontend/src/components/common/FormTip.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ProjectDetailPage.vue`

### `ScriptChapterPane.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/project/ScriptChapterPane.vue`
- **角色**：前端组件
- **作用**：章节快照和剧本正文。
- **规模**：约 233 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/lib/pager.js`、`project-sub/cartoon-sub/frontend/src/components/CartoonMarkdown.vue`、`project-sub/cartoon-sub/frontend/src/components/ClampText.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ProjectDetailPage.vue`

### `ShotBoardPane.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`
- **角色**：前端组件
- **作用**：分镜表、首尾帧卡片，以及打开生成抽屉。生成分镜提示词和全自动执行先打开带视频高密度提示词和首尾帧高密度提示词开关的表单。
- **规模**：约 390 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/lib/framePrompt.js`、`project-sub/cartoon-sub/frontend/src/lib/pager.js`、`project-sub/cartoon-sub/frontend/src/components/ClampText.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ProjectDetailPage.vue`

### `SnapshotPane.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/project/SnapshotPane.vue`
- **角色**：前端组件
- **作用**：章节快照列表和钉扎。
- **规模**：约 116 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ProjectDetailPage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
