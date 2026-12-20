# project-sub/testgen-sub/backend/app/service

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/service/`

## 目录职责

业务服务目录。

上级索引：[project-sub/testgen-sub/backend/app](../app.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `execution/` | [execution.md](./service/execution.md) | 业务服务目录。 |

## 本目录文件

### `agentAudit.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/agentAudit.js`
- **角色**：Service
- **作用**：业务服务，方法：log、listForRun。
- **规模**：约 68 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/ft_agent_audit_log.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

### `agentProxy.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/agentProxy.js`
- **角色**：Service
- **作用**：转发 testgen / api-template / fitness-* / perf Skill，并写审计。
- **规模**：约 373 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/agentToolsExtract.js`、`project-sub/testgen-sub/backend/app/service/agentAudit.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`、`project-sub/testgen-sub/backend/app/service/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`、`project-sub/testgen-sub/backend/app/service/testRun.js`

### `apiTemplate.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/apiTemplate.js`
- **角色**：Service
- **作用**：业务服务，方法：list、show、listLinkedItems、_normalizeBody、create、update、destroy。
- **规模**：约 133 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/ft_api_template.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/apiTemplate.js`、`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/apiTemplate.js`

### `apiTemplateGenerationJob.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`
- **角色**：Service
- **作用**：业务服务，方法：createAndRun、executeJob、phaseLabel、updateProgress、findById、cancel、retry、updateAgentContext、confirmImport。
- **规模**：约 443 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/apiTemplateGenerationMapper.js`、`project-sub/testgen-sub/backend/app/service/documentStaging.js`、`project-sub/testgen-sub/backend/app/service/document.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/service/apiTemplate.js`、`project-sub/testgen-sub/backend/app/model/api_template_generation_job.js`、`project-sub/testgen-sub/backend/app/model/ft_api_template.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/apiTemplateGenerationJob.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/apiTemplateGenerationJob.js`

### `configTemplate.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/configTemplate.js`
- **角色**：Service
- **作用**：读写 tpl_config_*，生成配置走 fitness-config-skill。
- **规模**：约 812 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/lib/agentConfigExplanation.js`、`project-sub/testgen-sub/backend/app/lib/validationDefaults.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/model/ft_api_template.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/configTemplate.js`

### `docParser.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/docParser.js`
- **角色**：Service
- **作用**：业务服务，方法：parse、parseMarkdown、parsePdf、parseOpenApi。
- **规模**：约 136 行
- **导出**：`extractMarkdownEndpoints`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/document.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `document.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/document.js`
- **角色**：Service
- **作用**：业务服务，方法：list、findById、previewFile、getPreviewById、getStoredFilePath、createRaw、create、upload、parseDocument、assertParsed、delete。
- **规模**：约 199 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/documentStaging.js`、`project-sub/testgen-sub/backend/app/service/docParser.js`、`project-sub/testgen-sub/backend/app/model/document.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/document.js`、`project-sub/testgen-sub/backend/app/controller/tools.js`、`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/document.js`

### `documentStaging.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/documentStaging.js`
- **角色**：Service
- **作用**：业务服务，方法：stagingRoot、inferDocType、isLinkPreview、readTextContent、extractPdfText、buildSnippet、saveFromUpload、getMeta、resolveFullContent、getStoredFilePath、buildPreviewFromDocument、buildPreviewPayload。
- **规模**：约 215 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/controller/document.js`、`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`、`project-sub/testgen-sub/backend/app/service/document.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `envConfig.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/envConfig.js`
- **角色**：Service
- **作用**：业务服务，方法：list、findById、create、update、delete。
- **规模**：约 51 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/env_config.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/envConfig.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/envConfig.js`

### `executionEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/executionEngine.js`
- **角色**：Service
- **作用**：业务服务，方法：buildUrl、mergeHeaders、validateHttpConfig、runAssertions、executeFunctionalRequest、executeFunctionalRun、executePerformanceRun。
- **规模**：约 263 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/detAssertions.js`、`project-sub/testgen-sub/backend/app/model/func_result.js`、`project-sub/testgen-sub/backend/app/model/test_run.js`、`project-sub/testgen-sub/backend/app/model/perf_result.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/testRun.js`

### `fitnessAsset.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`
- **角色**：Service
- **作用**：用例库与分析视图的 SQL 查询。
- **规模**：约 1000 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessDisplay.js`、`project-sub/testgen-sub/backend/app/lib/itemSchemeResolve.js`、`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`、`project-sub/testgen-sub/backend/app/lib/itemSchemeMigrate.js`、`project-sub/testgen-sub/backend/app/lib/validationDefaults.js`、`project-sub/testgen-sub/backend/app/lib/itemDetailFieldSchema.js`、`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`、`project-sub/testgen-sub/backend/app/service/generationTask.js`、`project-sub/testgen-sub/backend/app/service/generationItemWriter.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/fitnessAsset.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/fitnessAsset.js`

### `fitnessExecution.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`
- **角色**：Service
- **作用**：启动运行，交给 executionEngine / runOrchestrator。
- **规模**：约 783 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/schemePhaseHelper.js`、`project-sub/testgen-sub/backend/app/lib/runExplainBuilder.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`、`project-sub/testgen-sub/backend/app/lib/k6ScriptBuilder.js`、`project-sub/testgen-sub/backend/app/lib/projectEnvToExecution.js`、`project-sub/testgen-sub/backend/app/service/agentAudit.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`、`project-sub/testgen-sub/backend/app/model/ft_execution_env.js`、`project-sub/testgen-sub/backend/app/model/ft_sample_set.js`、`project-sub/testgen-sub/backend/app/model/ft_sample_item.js`、…共 16 项
- **被引用**：`project-sub/testgen-sub/backend/app/controller/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/controller/observability.js`、`project-sub/testgen-sub/backend/app/lib/itemSchemeMigrate.js`、`project-sub/testgen-sub/backend/app/service/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/fitnessExecution.js`

### `fitnessPlan.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`
- **角色**：Service
- **作用**：测试计划，摘要走 fitness-judge-skill。
- **规模**：约 836 行
- **引用了**：`project-sub/testgen-sub/backend/scripts/lib/display-field-rules.js`、`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/model/test_plan.js`、`project-sub/testgen-sub/backend/app/model/test_plan_scope.js`、`project-sub/testgen-sub/backend/app/model/test_plan_threshold.js`、`project-sub/testgen-sub/backend/app/model/test_plan_item.js`、`project-sub/testgen-sub/backend/app/model/test_plan_item_result.js`、`project-sub/testgen-sub/backend/app/model/test_plan_report.js`、`project-sub/testgen-sub/backend/app/model/ft_run.js`、`project-sub/testgen-sub/backend/app/model/ft_run_result.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/fitnessPlan.js`、`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/fitnessPlan.js`

### `generationItemWriter.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/generationItemWriter.js`
- **角色**：Service
- **作用**：业务服务，方法：bulkInsertItems。
- **规模**：约 123 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/generationItemMapper.js`、`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `generationJob.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/generationJob.js`
- **角色**：Service
- **作用**：用例生成任务生命周期与落库 test_item_detail。
- **规模**：约 1334 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/generationItemMapper.js`、`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`、`project-sub/testgen-sub/backend/app/lib/templateOutputFormats.js`、`project-sub/testgen-sub/backend/app/lib/tieredCaseEstimate.js`、`project-sub/testgen-sub/backend/app/service/docParser.js`、`project-sub/testgen-sub/backend/app/service/documentStaging.js`、`project-sub/testgen-sub/backend/app/service/document.js`、`project-sub/testgen-sub/backend/app/service/generationTask.js`、`project-sub/testgen-sub/backend/app/service/generationQueue.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/service/generationItemWriter.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、…共 15 项
- **被引用**：`project-sub/testgen-sub/backend/app/controller/generationJob.js`、`project-sub/testgen-sub/backend/app/service/generationQueue.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/generationJob.js`

### `generationQueue.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/generationQueue.js`
- **角色**：Service
- **作用**：生成队列与启动时恢复卡住任务。
- **规模**：约 394 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/generationJob.js`、`project-sub/testgen-sub/backend/app/model/generation_job_queue.js`、`project-sub/testgen-sub/backend/app/model/generation_job.js`
- **被引用**：`project-sub/testgen-sub/backend/app.js`、`project-sub/testgen-sub/backend/app/controller/generationJob.js`、`project-sub/testgen-sub/backend/app/controller/generationQueue.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`、`project-sub/testgen-sub/backend/app/service/generationQueue.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/generationQueue.js`

### `generationTask.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/generationTask.js`
- **角色**：Service
- **作用**：业务服务，方法：register、list、syncFromItems。
- **规模**：约 46 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/controller/generationTask.js`、`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/generationTask.js`

### `internalFitness.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/internalFitness.js`
- **角色**：Service
- **作用**：内部 Fitness 接口，供 Skill 回调。
- **规模**：约 120 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/itemSchemeResolve.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/model/ft_sample_set.js`、`project-sub/testgen-sub/backend/app/model/ft_sample_item.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/internalFitness.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/internalFitness.js`

### `knowledge.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/knowledge.js`
- **角色**：Service
- **作用**：业务服务，方法：search、findById、create、update、delete。
- **规模**：约 72 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/knowledge_entry.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/knowledge.js`、`project-sub/testgen-sub/backend/app/controller/tools.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/knowledge.js`

### `module.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/module.js`
- **角色**：Service
- **作用**：业务服务，方法：listAll。
- **规模**：约 15 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/module.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/module.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/module.js`

### `otelTraceQuery.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/otelTraceQuery.js`
- **角色**：Service
- **作用**：业务服务，方法：jaegerBaseUrl、isEnabled、fetchTraceById、fetchTracesForRun。
- **规模**：约 168 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/controller/observability.js`

### `projectEnv.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/projectEnv.js`
- **角色**：Service
- **作用**：业务服务，方法：assertProject、listEnvironments、findEnv、createEnvironment、updateEnvironment、deleteEnvironment、syncEnvironments、healthStatus、mapVariableRow、listVariables、saveVariables、mapHeaderRow 等。
- **规模**：约 304 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/projectEnvProbe.js`、`project-sub/testgen-sub/backend/app/lib/projectEnvToExecution.js`、`project-sub/testgen-sub/backend/app/model/test_project.js`、`project-sub/testgen-sub/backend/app/model/project_env_template.js`、`project-sub/testgen-sub/backend/app/model/ft_execution_env.js`、`project-sub/testgen-sub/backend/app/model/project_env_variable.js`、`project-sub/testgen-sub/backend/app/model/project_request_header.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/testProject.js`

### `testProject.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/testProject.js`
- **角色**：Service
- **作用**：业务服务，方法：buildWhere、list、findByCode、create、update、destroy、stats。
- **规模**：约 104 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/test_project.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/testProject.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/testProject.js`

### `testRun.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/testRun.js`
- **角色**：Service
- **作用**：业务服务，方法：normalizeItemIds、buildHttpConfigFromItem、loadItemForRun、attachItemsToRuns、createRuns、executeRun、triggerPerfAnalysis、findById、aggregateBatchStatus、buildMetricsSummary、list、cancel 等。
- **规模**：约 402 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/executionEngine.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/model/env_config.js`、`project-sub/testgen-sub/backend/app/model/test_run.js`、`project-sub/testgen-sub/backend/app/model/perf_result.js`、`project-sub/testgen-sub/backend/app/model/func_result.js`
- **被引用**：`project-sub/testgen-sub/backend/app/controller/testRun.js`
- **对应控制器**：`project-sub/testgen-sub/backend/app/controller/testRun.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
