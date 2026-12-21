# project-sub/cartoon-sub/frontend/src/composables/projectDetail

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/`

## 目录职责

项目详情页状态：快照、分镜、生成抽屉和全自动。

上级索引：[project-sub/cartoon-sub/frontend/src/composables](../composables.md)

## 本目录文件

### `index.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/index.js`
- **角色**：组合式函数
- **作用**：组装项目详情页的五段逻辑。
- **规模**：约 14 行
- **导出**：`installProjectDetail`
- **引用了**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part2.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part4.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part5.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/ProjectDetailPage.vue`

### `part1.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`
- **角色**：组合式函数
- **作用**：项目设定、内容类型、风格和场景覆盖。
- **规模**：约 943 行
- **导出**：`installProjectDetailPart1`
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/useRegionLoad.js`、`project-sub/cartoon-sub/frontend/src/lib/autoRunMark.js`、`project-sub/cartoon-sub/frontend/src/utils/visualStyles.js`、`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/contentTypes.js`、`project-sub/cartoon-sub/frontend/src/utils/sceneCoverage.js`、`project-sub/cartoon-sub/frontend/src/lib/pager.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/index.js`

### `part2.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part2.js`
- **角色**：组合式函数
- **作用**：快照、分镜表、打开生成抽屉和数据刷新。
- **规模**：约 923 行
- **导出**：`installProjectDetailPart2`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/contentTypes.js`、`project-sub/cartoon-sub/frontend/src/lib/dataPulse.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/index.js`

### `part3.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`
- **角色**：组合式函数
- **作用**：项目详情里的全自动、首尾帧看板和工作流选择。能接参考图的生图工作流会显示参考图上限。
- **规模**：约 762 行
- **导出**：`installProjectDetailPart3`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/utils/llmProfileSession.js`、`project-sub/cartoon-sub/frontend/src/lib/contentTypes.js`、`project-sub/cartoon-sub/frontend/src/lib/h3ImageSize.js`、`project-sub/cartoon-sub/frontend/src/lib/galleryRefs.js`、`project-sub/cartoon-sub/frontend/src/lib/promptDuration.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/index.js`

### `part4.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part4.js`
- **角色**：组合式函数
- **作用**：提示词草稿、首尾帧文案和生成提交。
- **规模**：约 718 行
- **导出**：`installProjectDetailPart4`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/utils/llmProfileSession.js`、`project-sub/cartoon-sub/frontend/src/lib/framePrompt.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/index.js`

### `part5.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part5.js`
- **角色**：组合式函数
- **作用**：项目详情剩余操作和对话框状态。
- **规模**：约 198 行
- **导出**：`installProjectDetailPart5`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/index.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
