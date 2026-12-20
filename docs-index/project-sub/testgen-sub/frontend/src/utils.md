# project-sub/testgen-sub/frontend/src/utils

> 知识库索引。源码路径：`project-sub/testgen-sub/frontend/src/utils/`

## 目录职责

目录 project-sub/testgen-sub/frontend/src/utils

上级索引：[project-sub/testgen-sub/frontend/src](../src.md)

## 本目录文件

### `apiCtxSemanticRow.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/apiCtxSemanticRow.js`
- **角色**：源文件
- **作用**：源文件：apiCtxSemanticRow.js
- **规模**：约 125 行
- **导出**：`parseApiCtxSemanticRow`、`mapApiCtxSemanticRows`、`formatSemanticTooltip`
- **引用了**：`project-sub/testgen-sub/frontend/src/utils/runResultDetail.js`
- **被引用**：无（或仅被框架按约定加载）

### `apiTemplateParamBind.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/apiTemplateParamBind.js`
- **角色**：源文件
- **作用**：@typedef {'context'|'query'|'body'|'path'|'header'} ParamBindTo
- **规模**：约 235 行
- **导出**：`PARAM_BIND_OPTIONS`、`inferParamBindTo`、`bindToLabel`、`schemaFromInputParams`、`API_TEMPLATE_CONFIG_FORMAT`、`API_TEMPLATE_CONFIG_VERSION`、`buildApiTemplateConfigJson`、`parseApiTemplateImportJson`、`normalizeImportedInputParamsSchema`、`toApiTemplatePayload`、`parseInputParamsImportJson`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `chainExtractUtils.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/chainExtractUtils.js`
- **角色**：源文件
- **作用**：将 extract 对象序列化为 UI 文本：var:$.path，多组换行
- **规模**：约 68 行
- **导出**：`extractToText`、`parseExtractText`、`defaultChainStep`、`serializeChainStep`、`normalizeChainStep`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `fitnessExport.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/fitnessExport.js`
- **角色**：源文件
- **作用**：下载 JSON 文件
- **规模**：约 28 行
- **导出**：`downloadJson`、`downloadCsvText`、`downloadBlob`
- **引用了**：`project-sub/testgen-sub/frontend/src/utils/fitnessStatusTags.js`
- **被引用**：无（或仅被框架按约定加载）

### `fitnessItemTags.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/fitnessItemTags.js`
- **角色**：源文件
- **作用**：@typedef {'success'|'info'|'warning'|'danger'|''} ElTagType
- **规模**：约 115 行
- **导出**：`dimensionTagProps`、`categoryMajorTagProps`、`priorityTagProps`、`execEnvTagProps`、`envTierTagProps`、`itemTagLabel`
- **引用了**：`project-sub/testgen-sub/frontend/src/utils/testCategoryDisplay.js`
- **被引用**：无（或仅被框架按约定加载）

### `fitnessStatusTags.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/fitnessStatusTags.js`
- **角色**：源文件
- **作用**：测试平台表格状态字段：中文标签 + el-tag 配色（单一数据源） | 覆盖：执行/计划/结果状态、覆盖与发版信号、自动化、判定、布尔标志、风险关系等 | /
- **规模**：约 276 行
- **导出**：`EXECUTION_STATUS`、`PLAN_STATUS`、`RUN_STATUS`、`UNIFIED_STATUS`、`RESULT_STATUS`、`VERDICT_STATUS`、`COVERAGE_STATUS`、`COVERAGE_NOTE`、`RELEASE_SIGNAL`、`AUTOMATION_STATUS`、`RISK_RELATION_TAG`、`isStatusColumn`、`statusCellLabel`、`statusTagProps`、`executionStatusTagType`、`planStatusTagType`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/frontend/src/utils/fitnessExport.js`、`project-sub/testgen-sub/frontend/src/utils/fitnessTableColumns.js`

### `fitnessTableColumns.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/fitnessTableColumns.js`
- **角色**：源文件
- **作用**：表格展示：有名称列时隐藏 id/code 列；单元格优先展示纯名称；状态列走 fitnessStatusTags | /
- **规模**：约 83 行
- **导出**：`resolveNameField`、`preferNameOnlyColumns`、`cellDisplayValue`、`cellTooltipValue`、`inferColumnsFromRow`
- **引用了**：`project-sub/testgen-sub/frontend/src/utils/fitnessStatusTags.js`
- **被引用**：无（或仅被框架按约定加载）

### `httpRequestBody.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/httpRequestBody.js`
- **角色**：源文件
- **作用**：源文件：httpRequestBody.js
- **规模**：约 80 行
- **导出**：`METHODS_WITH_BODY`、`methodNeedsBody`、`parseJsonBodyText`、`isEmptyBodyValue`、`bodyTextFromConfig`、`headersTextFromConfig`、`bodyHintForMethod`、`bodyPlaceholderForPath`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `itemListQuery.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/itemListQuery.js`
- **角色**：源文件
- **作用**：用例库列表筛选默认值（与 URL query 同步）
- **规模**：约 111 行
- **导出**：`FILTER_DEFAULTS`、`FILTER_KEYS`、`NAV_QUERY_KEYS`、`parseQueryFilters`、`parseListQuery`、`pickListQuery`、`buildListQuery`、`buildItemDetailRoute`、`isFromRunConsole`、`buildRunConsoleRoute`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `llmProfileSession.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/llmProfileSession.js`
- **角色**：源文件
- **作用**：与主应用 menu-master/frontend/src/composables/useLlmProfile.js 键名一致
- **规模**：约 43 行
- **导出**：`LLM_PROFILE_ID_KEY`、`LLM_MAX_TOKENS_KEY`、`getLlmProfileId`、`getLlmMaxTokens`、`withLlmSession`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/frontend/src/components/AgentConfigPanel.vue`、`project-sub/testgen-sub/frontend/src/services/apiTemplateGenService.js`、`project-sub/testgen-sub/frontend/src/services/generationService.js`

### `mediaProfileSession.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/mediaProfileSession.js`
- **角色**：源文件
- **作用**：与主应用 menu-master/frontend/src/composables/useMediaProfile.js 键名一致
- **规模**：约 12 行
- **导出**：`MEDIA_PROFILE_ID_KEY`、`getMediaProfileId`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `navActivePath.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/navActivePath.js`
- **角色**：源文件
- **作用**：源文件：navActivePath.js
- **规模**：约 56 行
- **导出**：`resolveNavActivePath`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `runResultDetail.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/runResultDetail.js`
- **角色**：源文件
- **作用**：解析 ft_run_result.assertion_detail（兼容数组 / 包装对象 / assertions 对象）
- **规模**：约 79 行
- **导出**：`normalizeAssertionDetail`、`truncateLogText`、`buildRunFailurePanel`、`buildRunFailurePanels`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/frontend/src/utils/apiCtxSemanticRow.js`

### `templateTableImport.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/templateTableImport.js`
- **角色**：源文件
- **作用**：从 JSON 文本解析模板表格行数组。 | 支持：直接数组、[arrayKey] 对象、或含 config_json 的完整配置。 | /
- **规模**：约 62 行
- **导出**：`parseTemplateTableJson`、`parseTemplateConfigRoot`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `testCategoryDisplay.js`

- **路径**：`project-sub/testgen-sub/frontend/src/utils/testCategoryDisplay.js`
- **角色**：源文件
- **作用**：测试分类 / 执行方案 / 判定方式 — 前端展示层文案与三端分组。 | 三端 ↔ 现有大类（T1–T12）仅为展示挂靠，不改库、不影响筛选/提交字段语义。 | /
- **规模**：约 157 行
- **导出**：`ENDPOINT_GROUPS`、`MAJOR_TO_ENDPOINT`、`SCHEME_HUMAN_LABELS`、`VALIDATION_HUMAN_LABELS`、`endpointIdForMajor`、`endpointLabelForMajor`、`formatCategoryDisplay`、`formatSchemeLabel`、`formatValidationLabel`、`buildCategoryCascaderOptions`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/frontend/src/components/AgentConfigPanel.vue`、`project-sub/testgen-sub/frontend/src/utils/fitnessItemTags.js`、`project-sub/testgen-sub/frontend/src/views/GenerationProgressPage.vue`、`project-sub/testgen-sub/frontend/src/views/TestScopePage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
