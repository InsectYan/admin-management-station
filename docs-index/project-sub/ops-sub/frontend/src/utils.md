# project-sub/ops-sub/frontend/src/utils

> 知识库索引。源码路径：`project-sub/ops-sub/frontend/src/utils/`

## 目录职责

目录 project-sub/ops-sub/frontend/src/utils

上级索引：[project-sub/ops-sub/frontend/src](../src.md)

## 本目录文件

### `contentMeta.js`

- **路径**：`project-sub/ops-sub/frontend/src/utils/contentMeta.js`
- **角色**：源文件
- **作用**：源文件：contentMeta.js
- **规模**：约 59 行
- **导出**：`BIZ_OPTIONS`、`TASK_STATUS_OPTIONS`、`taskStatusMeta`、`alertStatusMeta`、`formatDuration`、`kindLabel`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/views/OpsAlertsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsBoardPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsJobDetailPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsJobsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsOverviewPage.vue`

### `deployMeta.js`

- **路径**：`project-sub/ops-sub/frontend/src/utils/deployMeta.js`
- **角色**：源文件
- **作用**：源文件：deployMeta.js
- **规模**：约 188 行
- **导出**：`DEPLOY_STATUS_OPTIONS`、`deployStatusMeta`、`isActiveDeploy`、`deployDuration`、`defaultDeployParams`、`parseSemverTag`、`nextReleaseTag`、`latestSemverTag`、`FALLBACK_DEPLOY_PRODUCTS`、`AGENTRUN_CODE_LANGUAGES`、`FALLBACK_LLM_PROFILES`、`llmProviderGroupLabel`、`AGENTRUN_FIELD_TIPS`、`parseDeployProductCatalog`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/components/ops/OpsDeployProductForm.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployHistoryPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployJobsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployLogPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployPage.vue`

### `flowChartTheme.js`

- **路径**：`project-sub/ops-sub/frontend/src/utils/flowChartTheme.js`
- **角色**：源文件
- **作用**：源文件：flowChartTheme.js
- **规模**：约 46 行
- **导出**：`NODE_COLORS`、`SEVERITY_COLORS`、`EDGE_COLORS`、`NODE_LEGEND`、`SEVERITY_LEGEND`、`resolveNodeColor`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/components/ops/DetailFlowChart.vue`、`project-sub/ops-sub/frontend/src/components/ops/OpsFlowGraph.vue`

### `llmProfileSession.js`

- **路径**：`project-sub/ops-sub/frontend/src/utils/llmProfileSession.js`
- **角色**：源文件
- **作用**：源文件：llmProfileSession.js
- **规模**：约 31 行
- **导出**：`LLM_PROFILE_ID_KEY`、`LLM_MAX_TOKENS_KEY`、`getLlmProfileId`、`getLlmMaxTokens`、`withLlmSession`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/components/ops/OpsGeneratePanel.vue`

### `opsMeta.js`

- **路径**：`project-sub/ops-sub/frontend/src/utils/opsMeta.js`
- **角色**：源文件
- **作用**：源文件：opsMeta.js
- **规模**：约 156 行
- **导出**：`PROJECT_TYPE_OPTIONS`、`PROJECT_STATUS_OPTIONS`、`NODE_TYPE_OPTIONS`、`NODE_SEVERITY_OPTIONS`、`EDGE_TYPE_OPTIONS`、`typeLabel`、`statusMeta`、`nodeTypeLabel`、`coverFallback`、`formatDateTime`、`countTreeNodes`、`countRoutes`、`countFlowNodes`、`downloadJson`、`emptyOverviewFlow`、`emptyFlow`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/components/ops/DetailBasicInfo.vue`、`project-sub/ops-sub/frontend/src/components/ops/DetailDeployStatus.vue`、`project-sub/ops-sub/frontend/src/components/ops/DetailDirectory.vue`、`project-sub/ops-sub/frontend/src/components/ops/DetailFlowChart.vue`、`project-sub/ops-sub/frontend/src/components/ops/DetailRoutes.vue`、`project-sub/ops-sub/frontend/src/components/ops/OpsCreateDialog.vue`、`project-sub/ops-sub/frontend/src/components/ops/OpsDetailShell.vue`、`project-sub/ops-sub/frontend/src/components/ops/OpsGeneratePanel.vue`、`project-sub/ops-sub/frontend/src/views/OpsAlertsPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsAuditPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployHistoryPage.vue`、`project-sub/ops-sub/frontend/src/views/OpsDeployJobsPage.vue`、…共 20 项

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
