# project-sub/cartoon-sub/frontend/src/composables/workbench

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/composables/workbench/`

## 目录职责

制作工作台步骤、资产和预览状态。

上级索引：[project-sub/cartoon-sub/frontend/src/composables](../composables.md)

## 本目录文件

### `index.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/workbench/index.js`
- **角色**：组合式函数
- **作用**：组装工作台两段逻辑。
- **规模**：约 8 行
- **导出**：`installWorkbench`
- **引用了**：`project-sub/cartoon-sub/frontend/src/composables/workbench/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part2.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/WorkbenchPage.vue`

### `part1.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/workbench/part1.js`
- **角色**：组合式函数
- **作用**：工作台步骤、资产和分页状态。进行中任务详情在任务状态变化后再读。
- **规模**：约 875 行
- **导出**：`installWorkbenchPart1`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/contentTypes.js`、`project-sub/cartoon-sub/frontend/src/lib/pager.js`、`project-sub/cartoon-sub/frontend/src/lib/taskStatus.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/workbench/index.js`

### `part2.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/composables/workbench/part2.js`
- **角色**：组合式函数
- **作用**：工作台预览、任务刷新和步骤切换。进行中面板先看任务状态，状态变化后再拉展示数据。
- **规模**：约 568 行
- **导出**：`installWorkbenchPart2`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`、`project-sub/cartoon-sub/frontend/src/lib/dataPulse.js`、`project-sub/cartoon-sub/frontend/src/lib/taskStatus.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/workbench/index.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
