# project-sub/testgen-sub/frontend/src/services

> 知识库索引。源码路径：`project-sub/testgen-sub/frontend/src/services/`

## 目录职责

业务服务目录。

上级索引：[project-sub/testgen-sub/frontend/src](../src.md)

## 本目录文件

### `apiConfig.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 apiConfig.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 45 行
- **导出**：`resolveApiBase`、`isQiankunEmbedded`、`api`
- **引用了**：`project-sub/testgen-sub/frontend/src/lib/publicHost.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/components/MainLayout.vue`、`project-sub/testgen-sub/frontend/src/services/apiTemplateGenService.js`、`project-sub/testgen-sub/frontend/src/services/documentService.js`、`project-sub/testgen-sub/frontend/src/services/envConfigService.js`、`project-sub/testgen-sub/frontend/src/services/fitnessService.js`、`project-sub/testgen-sub/frontend/src/services/generationService.js`、`project-sub/testgen-sub/frontend/src/services/knowledgeService.js`、`project-sub/testgen-sub/frontend/src/services/observabilityService.js`、`project-sub/testgen-sub/frontend/src/services/projectService.js`、`project-sub/testgen-sub/frontend/src/services/testCaseService.js`、`project-sub/testgen-sub/frontend/src/services/testRunService.js`、`project-sub/testgen-sub/frontend/src/views/TestSuitePage.vue`

### `apiTemplateGenService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/apiTemplateGenService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 apiTemplateGenService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 34 行
- **导出**：`startApiTemplateGeneration`、`getApiTemplateJob`、`cancelApiTemplateJob`、`retryApiTemplateJob`、`confirmImportApiTemplates`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`、`project-sub/testgen-sub/frontend/src/utils/llmProfileSession.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/stores/apiTemplateGenJob.js`

### `documentService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/documentService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 documentService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 63 行
- **导出**：`resolveDocumentFileUrl`、`listDocuments`、`previewDocument`、`getDocumentPreview`、`uploadDocument`、`createDocument`、`getDocument`、`deleteDocument`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`

### `envConfigService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/envConfigService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 envConfigService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 14 行
- **导出**：`listEnvs`、`createEnv`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/components/EnvSelector.vue`

### `fitnessService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/fitnessService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 fitnessService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 582 行
- **导出**：`fetchDashboard`、`fetchTestItems`、`deleteTestItem`、`batchDeleteTestItems`、`deleteTestItemsByFilter`、`exportTestItems`、`fetchTestItem`、`createManualTestItem`、`updateTestItem`、`updateItemSchemes`、`fetchBrowseTree`、`fetchSchemes`、`fetchView`、`fetchEnums`、`fetchRisks`、`fetchRiskLinks`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/views/GenerationProgressPage.vue`、`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`

### `generationService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/generationService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 generationService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 101 行
- **导出**：`startGeneration`、`estimateGeneration`、`fetchGenerationTasks`、`getJob`、`listJobGeneratedItems`、`listJobTestCases`、`pauseJob`、`fetchGenerationQueue`、`pauseQueueJob`、`resumeQueueJob`、`cancelQueueJob`、`cancelJob`、`retryJob`、`importJobSamples`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`、`project-sub/testgen-sub/frontend/src/utils/llmProfileSession.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/stores/generationJob.js`、`project-sub/testgen-sub/frontend/src/views/GenerationProgressPage.vue`、`project-sub/testgen-sub/frontend/src/views/GenerationQueueListPage.vue`、`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`

### `knowledgeService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/knowledgeService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 knowledgeService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 14 行
- **导出**：`listModules`、`searchKnowledge`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：无（或仅被框架按约定加载）

### `observabilityService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/observabilityService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 observabilityService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 39 行
- **导出**：`fetchObservabilityHealth`、`fetchTrace`、`fetchRunTraces`、`fetchRunSteps`、`fetchRunAgentAudit`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：无（或仅被框架按约定加载）

### `projectService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/projectService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 projectService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 80 行
- **导出**：`fetchProjects`、`fetchProject`、`createProject`、`updateProject`、`deleteProject`、`createProjectEnvironment`、`updateProjectEnvironment`、`deleteProjectEnvironment`、`fetchProjectEnvironments`、`fetchProjectVariables`、`fetchProjectHealth`、`syncProjectEnvironments`、`saveProjectVariables`、`fetchProjectRequestHeaders`、`saveProjectRequestHeaders`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`

### `testCaseService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/testCaseService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 testCaseService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 42 行
- **导出**：`listTestCases`、`getTestCase`、`updateTestCase`、`deleteTestCase`、`batchDeleteTestCases`、`deleteAllTestCases`、`exportTestCases`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/composables/useTestCaseEditForm.js`、`project-sub/testgen-sub/frontend/src/stores/testSuite.js`、`project-sub/testgen-sub/frontend/src/views/TestSuitePage.vue`

### `testRunService.js`

- **路径**：`project-sub/testgen-sub/frontend/src/services/testRunService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 testRunService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 29 行
- **导出**：`createRun`、`getRun`、`cancelRun`、`getRunResults`、`listRuns`
- **引用了**：`project-sub/testgen-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/testgen-sub/frontend/src/stores/testRun.js`、`project-sub/testgen-sub/frontend/src/views/TestResultAnalysisPage.vue`、`project-sub/testgen-sub/frontend/src/views/TestSuitePage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
