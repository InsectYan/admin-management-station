# project-sub/testgen-sub/backend/app/service/execution/engines

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/service/execution/engines/`

## 目录职责

业务服务目录。

上级索引：[project-sub/testgen-sub/backend/app/service/execution](../execution.md)

## 本目录文件

### `baseTsEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 baseTsEngine，由 engineRegistry 按方案码调度。
- **规模**：约 26 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/engines/runOrchestrator`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts02BndEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts03RepEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts06PairEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts09LoadEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts10ManEngine.js`

### `ts01DetEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts01DetEngine，由 engineRegistry 按方案码调度。
- **规模**：约 254 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/lib/inferHttpFields.js`、`project-sub/testgen-sub/backend/app/lib/apiTemplateRender.js`、`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/cliRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`、`project-sub/testgen-sub/backend/app/lib/detAssertions.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/executionEngine.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts02BndEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts02BndEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts02BndEngine，由 engineRegistry 按方案码调度。
- **规模**：约 50 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts03RepEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts03RepEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts03RepEngine，由 engineRegistry 按方案码调度。
- **规模**：约 78 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts04SetEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts04SetEngine，由 engineRegistry 按方案码调度。
- **规模**：约 124 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts05ChainEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts05ChainEngine，由 engineRegistry 按方案码调度。
- **规模**：约 193 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/matrixRowRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/apiTemplateContextRunner.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts06PairEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts06PairEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts06PairEngine，由 engineRegistry 按方案码调度。
- **规模**：约 51 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/pairArmRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts07NegEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts07NegEngine，由 engineRegistry 按方案码调度。
- **规模**：约 111 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/forbiddenScan.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts08ObsEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts08ObsEngine，由 engineRegistry 按方案码调度。
- **规模**：约 156 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/journeyRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/varPool.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts09LoadEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts09LoadEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts09LoadEngine，由 engineRegistry 按方案码调度。
- **规模**：约 126 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/lib/httpRequestBody.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/httpRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

### `ts10ManEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts10ManEngine.js`
- **角色**：Service
- **作用**：测试执行引擎 ts10ManEngine，由 engineRegistry 按方案码调度。
- **规模**：约 40 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
