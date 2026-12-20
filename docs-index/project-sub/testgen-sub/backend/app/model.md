# project-sub/testgen-sub/backend/app/model

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/model/`

## 目录职责

ORM 模型目录。

上级索引：[project-sub/testgen-sub/backend/app](../app.md)

## 本目录文件

### `api_template_generation_job.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/api_template_generation_job.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `api_template_generation_jobs`（Egg 按文件名自动加载）。
- **规模**：约 43 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`

### `document.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/document.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `documents`（Egg 按文件名自动加载）。
- **规模**：约 34 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/document.js`

### `env_config.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/env_config.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `env_configs`（Egg 按文件名自动加载）。
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/envConfig.js`、`project-sub/testgen-sub/backend/app/service/testRun.js`

### `ft_agent_audit_log.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_agent_audit_log.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_agent_audit_log`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/agentAudit.js`

### `ft_api_template.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_api_template.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_api_template`（Egg 按文件名自动加载）。
- **规模**：约 27 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/apiTemplate.js`、`project-sub/testgen-sub/backend/app/service/apiTemplateGenerationJob.js`、`project-sub/testgen-sub/backend/app/service/configTemplate.js`、`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/execution/runners/detPreflightRunner.js`

### `ft_execution_env.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_execution_env.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_execution_env`（Egg 按文件名自动加载）。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/projectEnvToExecution.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/projectEnv.js`

### `ft_run_config.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_run_config.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_run_config`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/autofillPipeline.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

### `ft_run_result.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_run_result.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_run_result`（Egg 按文件名自动加载）。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `ft_run_step.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_run_step.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_run_step`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/runStepTracker.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`

### `ft_run.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_run.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_run`（Egg 按文件名自动加载）。
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`、`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `ft_sample_item.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_sample_item.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_sample_item`（Egg 按文件名自动加载）。
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/runOrchestrator.js`、`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`

### `ft_sample_set.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/ft_sample_set.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `ft_sample_set`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessExecution.js`、`project-sub/testgen-sub/backend/app/service/internalFitness.js`

### `func_result.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/func_result.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `func_results`（Egg 按文件名自动加载）。
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/executionEngine.js`、`project-sub/testgen-sub/backend/app/service/testRun.js`

### `generation_job_queue.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/generation_job_queue.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `generation_job_queue`（Egg 按文件名自动加载）。
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app.js`、`project-sub/testgen-sub/backend/app/service/generationQueue.js`

### `generation_job.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/generation_job.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `generation_jobs`（Egg 按文件名自动加载）。
- **规模**：约 41 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/generationJob.js`、`project-sub/testgen-sub/backend/app/service/generationQueue.js`

### `generation_task_registry.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/generation_task_registry.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `generation_task_registry`（Egg 按文件名自动加载）。
- **规模**：约 27 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/generationJob.js`

### `knowledge_entry.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/knowledge_entry.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `knowledge_entries`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/knowledge.js`

### `module.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/module.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `modules`（Egg 按文件名自动加载）。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/module.js`

### `perf_result.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/perf_result.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `perf_results`（Egg 按文件名自动加载）。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/executionEngine.js`、`project-sub/testgen-sub/backend/app/service/testRun.js`

### `project_env_template.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/project_env_template.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `project_env_template`（Egg 按文件名自动加载）。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/projectEnvToExecution.js`、`project-sub/testgen-sub/backend/app/service/projectEnv.js`

### `project_env_variable.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/project_env_variable.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `project_env_variable`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/service/projectEnv.js`

### `project_request_header.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/project_request_header.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `project_request_header`（Egg 按文件名自动加载）。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/lib/globalRequestContext.js`、`project-sub/testgen-sub/backend/app/service/projectEnv.js`

### `test_plan_item_result.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_plan_item_result.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_plan_item_result`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `test_plan_item.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_plan_item.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_plan_item`（Egg 按文件名自动加载）。
- **规模**：约 12 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `test_plan_report.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_plan_report.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_plan_report`（Egg 按文件名自动加载）。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `test_plan_scope.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_plan_scope.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_plan_scope`（Egg 按文件名自动加载）。
- **规模**：约 12 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `test_plan_threshold.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_plan_threshold.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_plan_threshold`（Egg 按文件名自动加载）。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `test_plan.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_plan.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_plan`（Egg 按文件名自动加载）。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/execution/planBatchRunner.js`、`project-sub/testgen-sub/backend/app/service/fitnessPlan.js`

### `test_project.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_project.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_project`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/projectEnv.js`、`project-sub/testgen-sub/backend/app/service/testProject.js`

### `test_run.js`

- **路径**：`project-sub/testgen-sub/backend/app/model/test_run.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `test_runs`（Egg 按文件名自动加载）。
- **规模**：约 54 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/testgen-sub/backend/app/service/executionEngine.js`、`project-sub/testgen-sub/backend/app/service/testRun.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
