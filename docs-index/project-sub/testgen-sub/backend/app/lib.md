# project-sub/testgen-sub/backend/app/lib

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/lib/`

## 目录职责

目录 project-sub/testgen-sub/backend/app/lib

上级索引：[project-sub/testgen-sub/backend/app](../app.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `autofillRules/` | [autofillRules.md](./lib/autofillRules.md) | 目录 project-sub/testgen-sub/backend/app/lib/autofillRules |

## 本目录文件

### `agentConfigExplanation.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/agentConfigExplanation.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：buildDetAgentExplanation、buildAgentExplanation。
- **规模**：约 105 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/configTemplate.js`

### `agentToolsExtract.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/agentToolsExtract.js`
- **角色**：后端工具库
- **作用**：后端工具库：agentToolsExtract.js
- **规模**：约 46 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/agentProxy.js`

### `apiCtxContent.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：DEFAULT_CONTENT_PATHS、extractResponseText、splitApiCtxResults。
- **规模**：约 60 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/lib/apiCtxSemantic.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`

### `apiCtxPoll.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/apiCtxPoll.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：POLL_ALIAS_GROUPS、normalizePollUntilValue、resolvePollUntilMatchers、resolveTerminalFailStatuses、pollStatusMatchesUntil、normalizePollConfig。
- **规模**：约 139 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`

### `apiCtxSemantic.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/apiCtxSemantic.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：DEFAULT_SEMANTIC_THRESHOLD、RESPONSE_EXCERPT_LEN、resolveSemanticThreshold、normalizeSemanticScore、formatConfidencePercent、excerptText、resolveSemanticPass、resolveInjectMessage、resolveAgentResponseText、applyApiCtxSemanticPresentation。
- **规模**：约 186 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`

### `apiTemplateGenerationMapper.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/apiTemplateGenerationMapper.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：normalizeTemplate、normalizeAndDedupe、isApprovedTemplate、collectTemplatesFromOutput。
- **规模**：约 84 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`

### `apiTemplateParamBind.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/apiTemplateParamBind.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：BIND_TO、inferParamBindTo、applyInputParamBindings、applyStepInputParams、schemaFromInputParams、setJsonPath、appendQueryToPath。
- **规模**：约 187 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/apiTemplateRender.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`

### `apiTemplateRender.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/apiTemplateRender.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：renderApiRequest、resolveInjectValues、expandApiTemplateMatrix、renderApiTemplateCases、expandApiTemplateRuns、resolveInputParams、normalizeInjectJsonPath、setJsonPath。
- **规模**：约 172 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/lib/apiTemplateParamBind.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`

### `cliWorkspacePrep.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/cliWorkspacePrep.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：ensureCliWorkspaceDeps、needsDependencyInstall。
- **规模**：约 147 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runners/cliRunner.js`

### `configCompletenessGate.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/configCompletenessGate.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：assessDetCompleteness、assessConfigCompleteness、buildAutofillBlockedEnvelope、throwAutofillBlocked。
- **规模**：约 270 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/extractRuntimeNote.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`、`project-sub/testgen-sub/backend/app/lib/configFieldLabels.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/scripts/phase-0-smoke.js`、`project-sub/testgen-sub/backend/scripts/phase-2-pipeline-smoke.js`

### `configFieldLabels.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/configFieldLabels.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：CONFIG_FIELD_LABELS、configFieldLabel、formatMissingFieldLine。
- **规模**：约 58 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/configCompletenessGate.js`、`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`

### `configTemplateRegistry.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：MIXED_TS_MAJORS、SCHEME_TO_TEMPLATE、SCHEME_TEMPLATE_ALTERNATIVES、TEMPLATE_TO_SCHEME、CHAIN_ENGINE_SCHEMES、TEMPLATE_TABLES、TEMPLATE_NAMES、API_CTX_TEMPLATE、API_CTX_SCHEME、CHAIN_SCHEME 等。
- **规模**：约 217 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`、`project-sub/testgen-sub/backend/app/lib/itemSchemeMigrate.js`、`project-sub/testgen-sub/backend/app/lib/runExplainBuilder.js`、`project-sub/testgen-sub/backend/app/lib/templateOutputFormats.js`、`project-sub/testgen-sub/backend/app/lib/validationDefaults.js`、`project-sub/testgen-sub/backend/app/service/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`

### `detAssertions.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/detAssertions.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：parseExpectRulesFromText、buildDetAssertions、evalJsonPathRule、coerceExpect。
- **规模**：约 145 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/executionEngine.js`

### `detLaunchGuard.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/detLaunchGuard.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：EXTRACT_RUNTIME_NOTE、validateDetLaunchPreconditions。
- **规模**：约 62 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`、`project-sub/testgen-sub/backend/app/lib/extractRuntimeNote.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/scripts/phase-p-smoke.js`

### `envProjectScope.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/envProjectScope.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：requireProjectCode、assertEnvBelongsToProject、pickDefaultEnvForProject。
- **规模**：约 62 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/scripts/phase-p-smoke.js`

### `extractRuntimeNote.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/extractRuntimeNote.js`
- **角色**：后端工具库
- **作用**：后端工具库：extractRuntimeNote.js
- **规模**：约 8 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/configCompletenessGate.js`、`project-sub/testgen-sub/backend/app/lib/detLaunchGuard.js`、`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`

### `fitnessAgentRoot.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/fitnessAgentRoot.js`
- **角色**：后端工具库
- **作用**：解析 FITNESS_AGENT_ROOT，定位被测 fitness-agent。
- **规模**：约 46 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runners/cliRunner.js`

### `fitnessDisplay.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/fitnessDisplay.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：loadDisplayLabels、getTableMeta、getColumnLabel、getDisplayColumns、enrichRowsWithFkNames、paginateRows、resolveDatabaseDir、preferNameOnlyColumns、resolveNameField。
- **规模**：约 127 行
- **引用了**：`project-sub/testgen-sub/backend/scripts/lib/display-field-rules.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`

### `fitnessRunEvents.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：bus、subscribe、unsubscribe、emitProgress。
- **规模**：约 50 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/controller/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/lib/runStepTracker.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts02BndEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts03RepEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts06PairEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`

### `generationItemMapper.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/generationItemMapper.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：mapAgentCaseToItemDetail、isApprovedCase、auditItemDetailFields、normalizeCaseFields、buildItemId。
- **规模**：约 125 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/itemDetailFieldSchema.js`、`project-sub/testgen-sub/backend/app/lib/inferHttpFields.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/generationItemWriter.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `generationTemplateHelper.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：loadMajorContext、loadMajorGenerationProfile、resolveTemplateCodeForGeneration、buildSchemeTargetsFromMajors、buildTemplateDefaults、seedTemplateConfigs、MIXED_TS_MAJORS。
- **规模**：约 279 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`、`project-sub/testgen-sub/backend/app/lib/inferHttpFields.js`
- **被引用**：`project-sub/testgen-sub/backend/app/lib/itemSchemeMigrate.js`、`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`、`project-sub/testgen-sub/backend/app/service/generationItemWriter.js`、`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `globalRequestContext.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：loadGlobalRequestContext、mergeRequestHeaders。
- **规模**：约 90 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/envProjectScope.js`、`project-sub/testgen-sub/backend/app/lib/extractRuntimeNote.js`、`project-sub/testgen-sub/backend/app/model/project_request_header.js`、`project-sub/testgen-sub/backend/app/model/project_env_variable.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`

### `httpRequestBody.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：METHODS_WITH_BODY、methodNeedsBody、isEmptyBodyValue、tryParseJsonBody、resolveHttpBody、normalizeDetConfigJson。
- **规模**：约 76 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/autofillRules/proposePatch.js`、`project-sub/testgen-sub/backend/app/service/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts09LoadEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`

### `inferHttpFields.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/inferHttpFields.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：inferHttpFields、resolveDetHttpTarget、extractFromText。
- **规模**：约 119 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/generationItemMapper.js`、`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`

### `internalAuth.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/internalAuth.js`
- **角色**：后端工具库
- **作用**：后端工具库：internalAuth.js
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/controller/internalFitness.js`

### `itemDetailFieldSchema.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/itemDetailFieldSchema.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：ITEM_DETAIL_FIELDS、FIELD_ALIASES、REQUIRED_AFTER_ALIAS、PLATFORM_FILLED_FIELDS、normalizeCaseFields、auditItemDetailFields、isApprovedCase。
- **规模**：约 138 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/generationItemMapper.js`、`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`

### `itemSchemeMigrate.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/itemSchemeMigrate.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：resolveTemplateForSchemeChange、upsertTemplateConfig、migrateItemPrimaryScheme。
- **规模**：约 241 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`、`project-sub/testgen-sub/backend/app/lib/generationTemplateHelper.js`、`project-sub/testgen-sub/backend/app/lib/validationDefaults.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`

### `itemSchemeResolve.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/itemSchemeResolve.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：ITEM_SCHEME_FALLBACK_JOINS、ITEM_SCHEME_FALLBACK_SELECT、applyMinorSchemeFallback、applyMinorSchemeFallbackAll。
- **规模**：约 49 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`

### `k6ScriptBuilder.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/k6ScriptBuilder.js`
- **角色**：后端工具库
- **作用**：后端工具库：k6ScriptBuilder.js
- **规模**：约 53 行
- **导出**：`options`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/scripts/e6-smoke.js`

### `projectEnvProbe.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/projectEnvProbe.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：MASK、buildApiUrl、probeEnvironment、sanitizeEnv、pickEnvFields。
- **规模**：约 159 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/projectEnv.js`

### `projectEnvToExecution.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/projectEnvToExecution.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：SYNC_MARKER、mapTemplateToExecutionFields、upsertExecutionEnvFromTemplate、deleteSyncedExecutionEnv、ensureProjectTemplatesSynced。
- **规模**：约 206 行
- **引用了**：`project-sub/testgen-sub/backend/app/model/ft_execution_env.js`、`project-sub/testgen-sub/backend/app/model/project_env_template.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/projectEnv.js`

### `runExplainBuilder.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/runExplainBuilder.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：truncateExplainText、pickConfigBundle、buildExplainObservationFromResult、buildRunExplainContext、buildExplainTriadTexts。
- **规模**：约 318 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

### `runStepTracker.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/runStepTracker.js`
- **角色**：后端工具库
- **作用**：后端工具库：runStepTracker.js
- **规模**：约 105 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/model/ft_run_step.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`

### `schemaSync.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/schemaSync.js`
- **角色**：后端工具库
- **作用**：@file schemaSync.js | @description 启动时校验 ORM 模型与数据库差异：执行 init.sql/migrations、Fitness 表 DDL、Sequelize alter、删除孤儿表。 | /
- **规模**：约 264 行
- **引用了**：`project-sub/testgen-sub/backend/scripts/lib/schema-column-sync.js`、`project-sub/testgen-sub/backend/scripts/lib/schema-bootstrap.js`
- **被引用**：`project-sub/testgen-sub/backend/app.js`、`project-sub/testgen-sub/backend/scripts/lib/db-reset.js`、`project-sub/testgen-sub/backend/scripts/lib/schema-bootstrap.js`

### `schemePhaseHelper.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/schemePhaseHelper.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：PHASE_STATUS_LABELS、buildSchemePhases。
- **规模**：约 66 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

### `templateOutputFormats.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/templateOutputFormats.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：TEMPLATE_OUTPUT_FORMATS、buildTemplateOutputFormatText、buildFitnessPrimaryContextText、buildExistingCasesContextText。
- **规模**：约 160 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `tieredCaseEstimate.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/tieredCaseEstimate.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：ESTIMATE_MAX_TOTAL、applyEstimateBounds、distributeEstimateEvenly、classifyTargetKind、casesForTarget、softCoverageFloor、tieredCoverageEstimate、coverageEstimateFromEndpoints、scaleBreakdownToTotal。
- **规模**：约 188 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `touchItemLatestFtRunId.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/touchItemLatestFtRunId.js`
- **角色**：后端工具库
- **作用**：后端工具库：touchItemLatestFtRunId.js
- **规模**：约 28 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`

### `traceIdExtract.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/traceIdExtract.js`
- **角色**：后端工具库
- **作用**：后端工具库：traceIdExtract.js
- **规模**：约 25 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`

### `validationDefaults.js`

- **路径**：`project-sub/testgen-sub/backend/app/lib/validationDefaults.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：resolveDefaultValidationId、isValidationCompatibleWithScheme、TEMPLATE_TABLES。
- **规模**：约 88 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configTemplateRegistry.js`
- **被引用**：`project-sub/testgen-sub/backend/app/lib/itemSchemeMigrate.js`、`project-sub/testgen-sub/backend/app/service/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
