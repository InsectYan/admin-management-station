# project-sub/testgen-sub/backend/app/service/execution/runners

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/service/execution/runners/`

## 目录职责

业务服务目录。

上级索引：[project-sub/testgen-sub/backend/app/service/execution](../execution.md)

## 本目录文件

### `apiCtxCaseRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`
- **角色**：Service
- **作用**：执行期 runner apiCtxCaseRunner，被引擎或编排器调用。
- **规模**：约 286 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/forbiddenScan.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxPoll.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`

### `apiTemplateContextRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`
- **角色**：Service
- **作用**：执行期 runner apiTemplateContextRunner，被引擎或编排器调用。
- **规模**：约 127 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/lib/apiTemplateRender.js`、`project-sub/testgen-sub/backend/app/lib/apiTemplateParamBind.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxPoll.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`

### `cliRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/cliRunner.js`
- **角色**：Service
- **作用**：执行期 runner cliRunner，被引擎或编排器调用。
- **规模**：约 174 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessAgentRoot.js`、`project-sub/testgen-sub/backend/app/lib/cliWorkspacePrep.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`

### `detPreflightRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`
- **角色**：Service
- **作用**：执行期 runner detPreflightRunner，被引擎或编排器调用。
- **规模**：约 180 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/apiTemplateRender.js`、`project-sub/testgen-sub/backend/app/lib/apiTemplateParamBind.js`、`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/model/ft_api_template.js`
- **被引用**：`project-sub/testgen-sub/backend/app/lib/configCompletenessGate.js`、`project-sub/testgen-sub/backend/app/lib/detLaunchGuard.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`

### `forbiddenScan.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/forbiddenScan.js`
- **角色**：Service
- **作用**：执行期 runner forbiddenScan，被引擎或编排器调用。
- **规模**：约 30 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/pairArmRunner.js`

### `httpRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`
- **角色**：Service
- **作用**：执行期 runner httpRunner，被引擎或编排器调用。
- **规模**：约 48 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`
- **被引用**：`project-sub/testgen-sub/backend/app/lib/projectEnvProbe.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts09LoadEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/pairArmRunner.js`

### `journeyRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/journeyRunner.js`
- **角色**：Service
- **作用**：执行期 runner journeyRunner，被引擎或编排器调用。
- **规模**：约 61 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`

### `matrixRowRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`
- **角色**：Service
- **作用**：执行期 runner matrixRowRunner，被引擎或编排器调用。
- **规模**：约 147 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/lib/traceIdExtract.js`、`project-sub/testgen-sub/backend/app/lib/runStepTracker.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/cliRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts02BndEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts03RepEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`

### `pairArmRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/pairArmRunner.js`
- **角色**：Service
- **作用**：执行期 runner pairArmRunner，被引擎或编排器调用。
- **规模**：约 86 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/forbiddenScan.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts06PairEngine.js`

### `varPool.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`
- **角色**：Service
- **作用**：执行期 runner varPool，被引擎或编排器调用。
- **规模**：约 66 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxPoll.js`、`project-sub/testgen-sub/backend/app/lib/apiTemplateRender.js`、`project-sub/testgen-sub/backend/app/lib/detAssertions.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiCtxCaseRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
