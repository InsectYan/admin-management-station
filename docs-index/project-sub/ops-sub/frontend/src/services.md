# project-sub/ops-sub/frontend/src/services

> 知识库索引。源码路径：`project-sub/ops-sub/frontend/src/services/`

## 目录职责

业务服务目录。

上级索引：[project-sub/ops-sub/frontend/src](../src.md)

## 本目录文件

### `apiConfig.js`

- **路径**：`project-sub/ops-sub/frontend/src/services/apiConfig.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 apiConfig.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 66 行
- **导出**：`resolveApiBase`、`isQiankunEmbedded`、`api`
- **引用了**：`project-sub/ops-sub/frontend/src/lib/amsAuth.js`、`project-sub/ops-sub/frontend/src/lib/publicHost.js`
- **被引用**：`project-sub/ops-sub/frontend/src/components/MainLayout.vue`、`project-sub/ops-sub/frontend/src/services/contentOpsService.js`、`project-sub/ops-sub/frontend/src/services/opsDeployService.js`、`project-sub/ops-sub/frontend/src/services/opsService.js`

### `contentOpsService.js`

- **路径**：`project-sub/ops-sub/frontend/src/services/contentOpsService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 contentOpsService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 127 行
- **导出**：`fetchContentBoard`、`fetchChannels`、`createChannel`、`fetchRecords`、`scheduleRecord`、`finishRecord`、`takedownRecord`、`fetchContentOverview`、`fetchContentProjects`、`fetchContentJobs`、`fetchContentJob`、`retryContentJob`、`cancelContentJob`、`fetchContentDeps`、`runContentWatch`、`fetchContentAlerts`
- **引用了**：`project-sub/ops-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/ops-sub/frontend/src/views/OpsAlertsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsAuditPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsBoardPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsCompliancePage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDepsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDistributionPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsJobDetailPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsJobsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsLineagePage.vue`、`project-sub/ops-sub/frontend/src/views/OpsModelsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsOverviewPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsSettingsPage.vue`、…共 13 项

### `opsDeployService.js`

- **路径**：`project-sub/ops-sub/frontend/src/services/opsDeployService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 opsDeployService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 96 行
- **导出**：`fetchGithubProfile`、`saveGithubToken`、`fetchDeployProducts`、`fetchGitTags`、`createDeployJob`、`fetchProjectDeployJobs`、`fetchDeployJobs`、`fetchDeployJobsSummary`、`fetchDeployJob`、`fetchDeployLogs`、`abortDeployJob`、`retryDeployJob`、`fetchProjectRuntime`、`switchProjectLlm`、`deployStreamUrl`、`downloadDeployLogsTxt`
- **引用了**：`project-sub/ops-sub/frontend/src/services/apiConfig.js`、`project-sub/ops-sub/frontend/src/lib/amsAuth.js`
- **被引用**：`project-sub/ops-sub/frontend/src/components/ops/DetailDeployStatus.vue`、`project-sub/ops-sub/frontend/src/composables/useDeployStream.js`、`project-sub/ops-sub/frontend/src/views/OpsDeployHistoryPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployJobsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployLogPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployPage.vue`

### `opsService.js`

- **路径**：`project-sub/ops-sub/frontend/src/services/opsService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 opsService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 63 行
- **导出**：`fetchProjects`、`fetchProject`、`createProject`、`updateProject`、`deleteProject`、`fetchProjectTemplate`、`importProject`、`createImportJob`、`fetchImportJob`、`importJobStreamUrl`、`exportProject`、`generateProjectConfig`、`generateAndApplyProject`
- **引用了**：`project-sub/ops-sub/frontend/src/services/apiConfig.js`、`project-sub/ops-sub/frontend/src/lib/amsAuth.js`
- **被引用**：`project-sub/ops-sub/frontend/src/components/ops/OpsCreateDialog.vue`、`project-sub/ops-sub/frontend/src/components/ops/OpsGeneratePanel.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployJobsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsProjectCreatePage.vue`、`project-sub/ops-sub/frontend/src/views/OpsProjectDetailPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsProjectListPage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
