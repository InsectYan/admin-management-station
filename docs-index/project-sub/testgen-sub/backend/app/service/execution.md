# project-sub/testgen-sub/backend/app/service/execution

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/service/execution/`

## 目录职责

业务服务目录。

上级索引：[project-sub/testgen-sub/backend/app/service](../service.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `engines/` | [engines.md](./execution/engines.md) | 业务服务目录。 |
| `runners/` | [runners.md](./execution/runners.md) | 业务服务目录。 |
| `validators/` | [validators.md](./execution/validators.md) | 业务服务目录。 |

## 本目录文件

### `agentHook.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`
- **角色**：Service
- **作用**：业务服务，方法：shouldApplyAgentJudge、shouldApplyApiCtxContentJudge、applyPostSubRunJudge、applyApiCtxContentJudge、runPreExecute、planExploreStep。
- **规模**：约 328 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxSemantic.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsAgentJudge.js`

### `autofillPipeline.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`
- **角色**：Service
- **作用**：业务服务，方法：_envCatalog、_classify、_resolve、_structure、_maybeSample、_loadApiTemplates、run。
- **规模**：约 373 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/configCompletenessGate.js`、`project-sub/testgen-sub/backend/app/lib/autofillRules/classifyIntent.js`、`project-sub/testgen-sub/backend/app/lib/autofillRules/resolveFixed.js`、`project-sub/testgen-sub/backend/app/lib/autofillRules/proposePatch.js`、`project-sub/testgen-sub/backend/app/lib/configFieldLabels.js`、`project-sub/testgen-sub/backend/app/service/agentProxy.js`、`project-sub/testgen-sub/backend/app/model/ft_api_template.js`、`project-sub/testgen-sub/backend/app/model/ft_run_config.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`

### `engineRegistry.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`
- **角色**：Service
- **作用**：EngineRegistry 业务服务：编排模型、外部调用与事务。
- **规模**：约 49 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts02BndEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts03RepEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts06PairEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts09LoadEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts10ManEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/baseTsEngine.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`

### `jobQueue.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/jobQueue.js`
- **角色**：Service
- **作用**：业务服务，方法：drain。
- **规模**：约 34 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`

### `planBatchRunner.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`
- **角色**：Service
- **作用**：业务服务，方法：launchPlan、getPlanRunSummary。
- **规模**：约 238 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`、`project-sub/testgen-sub/backend/app/model/ft_run.js`、`project-sub/testgen-sub/backend/app/model/test_plan_item_result.js`、`project-sub/testgen-sub/backend/app/model/test_plan.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `runOrchestrator.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`
- **角色**：Service
- **作用**：单次/计划执行编排：预检、引擎、验证器、步骤事件。
- **规模**：约 849 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/lib/envProjectScope.js`、`project-sub/testgen-sub/backend/app/lib/detLaunchGuard.js`、`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`、`project-sub/testgen-sub/backend/app/lib/configCompletenessGate.js`、`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/lib/schemePhaseHelper.js`、`project-sub/testgen-sub/backend/app/lib/runStepTracker.js`、`project-sub/testgen-sub/backend/app/service/execution/engineRegistry.js`、`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`、`project-sub/testgen-sub/backend/app/service/execution/jobQueue.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、…共 24 项
- **被引用**：`project-sub/testgen-sub/backend/app/lib/apiCtxContent.js`、`project-sub/testgen-sub/backend/app/lib/apiCtxSemantic.js`、`project-sub/testgen-sub/backend/app/service/execution/agentHook.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts01DetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts02BndEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts03RepEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts04SetEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts05ChainEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts06PairEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts07NegEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts08ObsEngine.js`、`project-sub/testgen-sub/backend/app/service/execution/engines/ts09LoadEngine.js`、…共 30 项

### `vsRegistry.js`

- **路径**：`project-sub/testgen-sub/backend/app/service/execution/vsRegistry.js`
- **角色**：Service
- **作用**：VsRegistry 业务服务：编排模型、外部调用与事务。
- **规模**：约 109 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/execution/validators/vsContract.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsRate.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsPassK.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsChain.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsObs.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsZero.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsBlockRate.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsAgentJudge.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsMajority.js`、`project-sub/testgen-sub/backend/app/service/execution/validators/vsSlo.js`
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
