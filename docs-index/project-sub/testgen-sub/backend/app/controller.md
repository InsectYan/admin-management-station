# project-sub/testgen-sub/backend/app/controller

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/controller/`

## 目录职责

HTTP 控制器目录。

上级索引：[project-sub/testgen-sub/backend/app](../app.md)

## 本目录文件

### `apiTemplate.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/apiTemplate.js`
- **角色**：Controller
- **作用**：接口模板。
- **规模**：约 41 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/apiTemplate.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/apiTemplate.js`

### `apiTemplateGenerationJob.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/apiTemplateGenerationJob.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：create、show、cancel、retry、confirmImport、_checkInternalToken、updateAgentContext。
- **规模**：约 101 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`

### `configTemplate.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/configTemplate.js`
- **角色**：Controller
- **作用**：配置模板 TPL-*。
- **规模**：约 84 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/configTemplate.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/configTemplate.js`

### `document.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/document.js`
- **角色**：Controller
- **作用**：测试文档上传、预览、列表。
- **规模**：约 105 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/document.js`、`project-sub/testgen-sub/backend/app/service/documentStaging.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/document.js`

### `envConfig.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/envConfig.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、show、create、update、destroy。
- **规模**：约 54 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/envConfig.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/envConfig.js`

### `fitnessAsset.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/fitnessAsset.js`
- **角色**：Controller
- **作用**：用例库、方案、枚举、视图、风险。
- **规模**：约 164 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/fitnessAsset.js`

### `fitnessExecution.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/fitnessExecution.js`
- **角色**：Controller
- **作用**：执行环境、样本、启动运行、引擎执行。
- **规模**：约 433 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/fitnessRunEvents.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

### `fitnessPlan.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/fitnessPlan.js`
- **角色**：Controller
- **作用**：测试计划与报告摘要。
- **规模**：约 141 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `generationJob.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/generationJob.js`
- **角色**：Controller
- **作用**：用例生成任务；内部接口给 Skill 回写 agent-context。
- **规模**：约 132 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/generationJob.js`、`project-sub/testgen-sub/backend/app/service/generationQueue.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `generationQueue.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/generationQueue.js`
- **角色**：Controller
- **作用**：生成队列。
- **规模**：约 43 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/generationQueue.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/generationQueue.js`

### `generationTask.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/generationTask.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、sync。
- **规模**：约 19 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/generationTask.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/generationTask.js`

### `health.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/health.js`
- **角色**：Controller
- **作用**：健康检查。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`

### `internalFitness.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/internalFitness.js`
- **角色**：Controller
- **作用**：Skill 回调：建议用例、批量样本、dry-run。
- **规模**：约 60 行
- **引用了**：`project-sub/testgen-sub/backend/app/lib/internalAuth.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/internalFitness.js`

### `knowledge.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/knowledge.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index、show、create、update、destroy。
- **规模**：约 63 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/knowledge.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/knowledge.js`

### `module.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/module.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：index。
- **规模**：约 13 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/module.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/module.js`

### `observability.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/observability.js`
- **角色**：Controller
- **作用**：运行轨迹、步骤、Jaeger 查询。
- **规模**：约 92 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/otelTraceQuery.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`

### `testProject.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/testProject.js`
- **角色**：Controller
- **作用**：测试项目、环境、变量、请求头。
- **规模**：约 171 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/testProject.js`、`project-sub/testgen-sub/backend/app/service/projectEnv.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/testProject.js`

### `testRun.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/testRun.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：create、index、show、cancel、results。
- **规模**：约 58 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/testRun.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`
- **对应服务**：`project-sub/testgen-sub/backend/app/service/testRun.js`

### `tools.js`

- **路径**：`project-sub/testgen-sub/backend/app/controller/tools.js`
- **角色**：Controller
- **作用**：HTTP 控制器，方法：_checkInternalToken、parseDocument、knowledge。
- **规模**：约 67 行
- **引用了**：`project-sub/testgen-sub/backend/app/service/document.js`、`project-sub/testgen-sub/backend/app/service/knowledge.js`
- **被引用**：`project-sub/testgen-sub/backend/app/router.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
