# project-sub/testgen-sub/frontend/src/views

> 知识库索引。源码路径：`project-sub/testgen-sub/frontend/src/views/`

## 目录职责

路由页面目录。

上级索引：[project-sub/testgen-sub/frontend/src](../src.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `config/` | [config.md](./views/config.md) | 路由页面目录。 |
| `fitness/` | [fitness.md](./views/fitness.md) | 路由页面目录。 |
| `projects/` | [projects.md](./views/projects.md) | 路由页面目录。 |

## 本目录文件

### `GenerationProgressPage.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/GenerationProgressPage.vue`
- **角色**：页面
- **作用**：路由页面 GenerationProgressPage，由 frontend/src/router 挂载。
- **规模**：约 608 行
- **引用了**：`project-sub/testgen-sub/frontend/src/components/PageShell.vue`、`project-sub/testgen-sub/frontend/src/components/AgentConfigPanel.vue`、`project-sub/testgen-sub/frontend/src/composables/useJobProgress.js`、`project-sub/testgen-sub/frontend/src/services/generationService.js`、`project-sub/testgen-sub/frontend/src/services/fitnessService.js`、`project-sub/testgen-sub/frontend/src/utils/testCategoryDisplay.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/router/index.js`

### `GenerationQueueListPage.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/GenerationQueueListPage.vue`
- **角色**：页面
- **作用**：路由页面 GenerationQueueListPage，由 frontend/src/router 挂载。
- **规模**：约 240 行
- **引用了**：`project-sub/testgen-sub/frontend/src/components/PageShell.vue`、`project-sub/testgen-sub/frontend/src/services/generationService.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/router/index.js`

### `ManualTestItemForm.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/ManualTestItemForm.vue`
- **角色**：页面
- **作用**：路由页面 ManualTestItemForm，由 frontend/src/router 挂载。
- **规模**：约 393 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`

### `TestResultAnalysisPage.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/TestResultAnalysisPage.vue`
- **角色**：页面
- **作用**：路由页面 TestResultAnalysisPage，由 frontend/src/router 挂载。
- **规模**：约 130 行
- **引用了**：`project-sub/testgen-sub/frontend/src/components/PageShell.vue`、`project-sub/testgen-sub/frontend/src/components/RealtimeMetricsChart.vue`、`project-sub/testgen-sub/frontend/src/components/PerfAnalysisPanel.vue`、`project-sub/testgen-sub/frontend/src/services/testRunService.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/router/index.js`

### `TestRunMonitorPage.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/TestRunMonitorPage.vue`
- **角色**：页面
- **作用**：路由页面 TestRunMonitorPage，由 frontend/src/router 挂载。
- **规模**：约 101 行
- **引用了**：`project-sub/testgen-sub/frontend/src/components/PageShell.vue`、`project-sub/testgen-sub/frontend/src/components/RunProgressPanel.vue`、`project-sub/testgen-sub/frontend/src/components/RealtimeMetricsChart.vue`、`project-sub/testgen-sub/frontend/src/composables/useTestRunProgress.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/router/index.js`

### `TestScopePage.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`
- **角色**：页面
- **作用**：路由页面 TestScopePage，由 frontend/src/router 挂载。
- **规模**：约 973 行
- **引用了**：`project-sub/testgen-sub/frontend/src/components/PageShell.vue`、`project-sub/testgen-sub/frontend/src/components/fitness/CategoryMajorCascader.vue`、`project-sub/testgen-sub/frontend/src/views/ManualTestItemForm.vue`、`project-sub/testgen-sub/frontend/src/services/documentService.js`、`project-sub/testgen-sub/frontend/src/services/generationService.js`、`project-sub/testgen-sub/frontend/src/services/fitnessService.js`、`project-sub/testgen-sub/frontend/src/services/projectService.js`、`project-sub/testgen-sub/frontend/src/utils/testCategoryDisplay.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/router/index.js`

### `TestSuitePage.vue`

- **路径**：`project-sub/testgen-sub/frontend/src/views/TestSuitePage.vue`
- **角色**：页面
- **作用**：旧套件页，仍走 testCaseService；主路径已转到 /testgen/items。
- **规模**：约 409 行
- **引用了**：`project-sub/testgen-sub/frontend/src/components/PageShell.vue`、`project-sub/testgen-sub/frontend/src/components/DataTablePanel.vue`、`project-sub/testgen-sub/frontend/src/components/TestCaseEditDrawer.vue`、`project-sub/testgen-sub/frontend/src/components/EnvSelector.vue`、`project-sub/testgen-sub/frontend/src/stores/testSuite.js`、`project-sub/testgen-sub/frontend/src/services/testRunService.js`、`project-sub/testgen-sub/frontend/src/services/apiConfig.js`、`project-sub/testgen-sub/frontend/src/services/testCaseService.js`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
