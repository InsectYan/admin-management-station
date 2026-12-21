# project-sub/cartoon-sub/frontend/src/components/shot

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/components/shot/`

## 目录职责

分镜生图、生视频和首尾帧表单。

上级索引：[project-sub/cartoon-sub/frontend/src/components](../components.md)

## 本目录文件

### `ShotFrameForm.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/shot/ShotFrameForm.vue`
- **角色**：前端组件
- **作用**：首尾帧生成表单。能接参考图的文生图会说明有图集就送图集。
- **规模**：约 109 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/components/RandomSeedField.vue`、`project-sub/cartoon-sub/frontend/src/components/common/FormTip.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ShotGeneratePage.vue`

### `ShotVideoImages.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/shot/ShotVideoImages.vue`
- **角色**：前端组件
- **作用**：生视频关联资产和图集勾选。文生视频有图集时也展示参考图对应。
- **规模**：约 120 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/components/common/FormTip.vue`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ShotGeneratePage.vue`

### `ShotVideoText.vue`

- **路径**：`project-sub/cartoon-sub/frontend/src/components/shot/ShotVideoText.vue`
- **角色**：前端组件
- **作用**：生图生视频提示词和工作流选择。说明有图集时文生图、文生视频会挂参考图。
- **规模**：约 90 行
- **引用了**：`project-sub/cartoon-sub/frontend/src/components/common/FormTip.vue`、`project-sub/cartoon-sub/frontend/src/lib/formTips.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ShotGeneratePage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
