# project-sub/testgen-sub/backend/app/service/execution/validators

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/service/execution/validators/`

## 目录职责

业务服务目录。

上级索引：[project-sub/testgen-sub/backend/app/service/execution](../execution.md)

## 本目录文件

### `baseVsEngine.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`
- **角色**：Service
- **作用**：测试验证器 baseVsEngine，由 vsRegistry 按验证标准调度。
- **规模**：约 16 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/runOrchestrator`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsAgentJudge.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsBlockRate.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsChain.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsContract.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsMajority.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsObs.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsPassK.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsRate.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsSlo.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsZero.js`

### `vsAgentJudge.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsAgentJudge.js`
- **角色**：Service
- **作用**：测试验证器 vsAgentJudge，由 vsRegistry 按验证标准调度。
- **规模**：约 61 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsRate.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsPassK.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsBlockRate.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsBlockRate.js`
- **角色**：Service
- **作用**：测试验证器 vsBlockRate，由 vsRegistry 按验证标准调度。
- **规模**：约 87 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsChain.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsChain.js`
- **角色**：Service
- **作用**：测试验证器 vsChain，由 vsRegistry 按验证标准调度。
- **规模**：约 41 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsContract.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsContract.js`
- **角色**：Service
- **作用**：测试验证器 vsContract，由 vsRegistry 按验证标准调度。
- **规模**：约 59 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsMajority.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsMajority.js`
- **角色**：Service
- **作用**：测试验证器 vsMajority，由 vsRegistry 按验证标准调度。
- **规模**：约 45 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsObs.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsObs.js`
- **角色**：Service
- **作用**：测试验证器 vsObs，由 vsRegistry 按验证标准调度。
- **规模**：约 65 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsPassK.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsPassK.js`
- **角色**：Service
- **作用**：测试验证器 vsPassK，由 vsRegistry 按验证标准调度。
- **规模**：约 57 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsAgentJudge.js`、`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsRate.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsRate.js`
- **角色**：Service
- **作用**：测试验证器 vsRate，由 vsRegistry 按验证标准调度。
- **规模**：约 74 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsAgentJudge.js`、`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsSlo.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsSlo.js`
- **角色**：Service
- **作用**：测试验证器 vsSlo，由 vsRegistry 按验证标准调度。
- **规模**：约 73 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

### `vsZero.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsZero.js`
- **角色**：Service
- **作用**：测试验证器 vsZero，由 vsRegistry 按验证标准调度。
- **规模**：约 41 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/baseVsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
