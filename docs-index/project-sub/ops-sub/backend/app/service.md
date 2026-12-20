# project-sub/ops-sub/backend/app/service

> 知识库索引。源码路径：`project-sub/ops-sub/backend/app/service/`

## 目录职责

业务服务目录。

上级索引：[project-sub/ops-sub/backend/app](../app.md)

## 本目录文件

### `compliance.js`

- **路径**：`project-sub/ops-sub/backend/app/service/compliance.js`
- **角色**：Service
- **作用**：业务服务，方法：state、bump、normalize、list、create、update、check。
- **规模**：约 92 行
- **引用了**：`project-sub/ops-sub/backend/app/model/opsComplianceState.js`、`project-sub/ops-sub/backend/app/model/opsComplianceRule.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/compliance.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/compliance.js`

### `content.js`

- **路径**：`project-sub/ops-sub/backend/app/service/content.js`
- **角色**：Service
- **作用**：聚合小说/漫剧内部运维接口，做看板、任务、审计。
- **规模**：约 757 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/cartoonClient.js`、`project-sub/ops-sub/backend/app/lib/novelClient.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/usage.js`、`project-sub/ops-sub/backend/app/model/opsAuditLog.js`、`project-sub/ops-sub/backend/app/model/opsRuntimeConfig.js`、`project-sub/ops-sub/backend/app/model/opsAlertRule.js`、`project-sub/ops-sub/backend/app/model/opsAlert.js`、`project-sub/ops-sub/backend/app/model/opsPublishJob.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/content.js`、`project-sub/ops-sub/backend/app/service/publish.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/content.js`

### `deploy_dispatch.js`

- **路径**：`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`
- **角色**：Service
- **作用**：业务服务，方法：productOf、useMock、kick、resumeQueued、run。
- **规模**：约 54 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployProducts.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_mock.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`、`project-sub/ops-sub/backend/app/model/opsDeployJob.js`
- **被引用**：`project-sub/ops-sub/backend/app.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`

### `deploy_mock.js`

- **路径**：`project-sub/ops-sub/backend/app/service/deploy_mock.js`
- **角色**：Service
- **作用**：业务服务，方法：enabled、kick、resumeQueued、run。
- **规模**：约 88 行
- **引用了**：`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/model/opsDeployJob.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`、`project-sub/ops-sub/backend/app/service/deploy_mock.js`

### `deploy_runner.js`

- **路径**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`
- **角色**：Service
- **作用**：真正执行部署：Git 取包、AgentRun、宿主机 runner。
- **规模**：约 826 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployCommand.js`、`project-sub/ops-sub/backend/app/lib/deployProcesses.js`、`project-sub/ops-sub/backend/app/lib/deployProducts.js`、`project-sub/ops-sub/backend/app/lib/deployAgentrun.js`、`project-sub/ops-sub/backend/app/lib/deployLogRedact.js`、`project-sub/ops-sub/backend/app/lib/menuMaster.js`、`project-sub/ops-sub/backend/app/lib/gitSource.js`、`project-sub/ops-sub/backend/app/lib/gitHostMirror.js`、`project-sub/ops-sub/backend/app/lib/deployOssPreflight.js`、`project-sub/ops-sub/backend/app/lib/deployNetwork.js`、`project-sub/ops-sub/backend/app/lib/hostDeployClient.js`、`project-sub/ops-sub/backend/app/lib/githubPathPackage.js`、…共 16 项
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`

### `deploy.js`

- **路径**：`project-sub/ops-sub/backend/app/service/deploy.js`
- **角色**：Service
- **作用**：业务服务，方法：actorName、requireProject、toPublicJob、findActive、createJob、jobInclude、loadJobRow、claimRunning、getJob、buildJobWhere、summarize、listJobs 等。
- **规模**：约 484 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployLogRedact.js`、`project-sub/ops-sub/backend/app/lib/deployEvents.js`、`project-sub/ops-sub/backend/app/lib/deployProducts.js`、`project-sub/ops-sub/backend/app/lib/deployAgentrun.js`、`project-sub/ops-sub/backend/app/lib/menuMaster.js`、`project-sub/ops-sub/backend/app/lib/gitSource.js`、`project-sub/ops-sub/backend/app/service/project.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`、`project-sub/ops-sub/backend/app/model/opsDeployJob.js`、`project-sub/ops-sub/backend/app/model/opsProject.js`、`project-sub/ops-sub/backend/app/model/opsDeployLogLine.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/deploy.js`、`project-sub/ops-sub/backend/app/service/content.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`、`project-sub/ops-sub/backend/app/service/deploy_mock.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/deploy.js`

### `import_job.js`

- **路径**：`project-sub/ops-sub/backend/app/service/import_job.js`
- **角色**：Service
- **作用**：业务服务，方法：actorName、toPublic、getJob、patch、emitPhase、create、run。
- **规模**：约 116 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/projectTemplate.js`、`project-sub/ops-sub/backend/app/lib/importEvents.js`、`project-sub/ops-sub/backend/app/lib/importPayloads.js`、`project-sub/ops-sub/backend/app/service/project.js`、`project-sub/ops-sub/backend/app/model/opsImportJob.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/project.js`、`project-sub/ops-sub/backend/app/service/import_job.js`

### `modelGate.js`

- **路径**：`project-sub/ops-sub/backend/app/service/modelGate.js`
- **角色**：Service
- **作用**：业务服务，方法：bases、agentJson、gates、present、list、setEnabled、enabled。
- **规模**：约 74 行
- **引用了**：`project-sub/ops-sub/backend/app/model/opsModelGate.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/modelGate.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/modelGate.js`

### `project.js`

- **路径**：`project-sub/ops-sub/backend/app/service/project.js`
- **角色**：Service
- **作用**：业务服务，方法：toRow、list、findById、create、update、destroy、importDocument、exportDocument、template、extractDocument、generateConfig、generateAndApply 等。
- **规模**：约 237 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/projectTemplate.js`、`project-sub/ops-sub/backend/app/lib/agentProxy.js`、`project-sub/ops-sub/backend/app/model/opsProject.js`、`project-sub/ops-sub/backend/app/model/opsDeployJob.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/project.js`、`project-sub/ops-sub/backend/app/lib/schemaSync.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`、`project-sub/ops-sub/backend/app/service/import_job.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/project.js`

### `publish.js`

- **路径**：`project-sub/ops-sub/backend/app/service/publish.js`
- **角色**：Service
- **作用**：业务服务，方法：present、channels、createChannel、records、schedule、result、counts、takedown。
- **规模**：约 133 行
- **引用了**：`project-sub/ops-sub/backend/app/service/content.js`、`project-sub/ops-sub/backend/app/model/opsChannel.js`、`project-sub/ops-sub/backend/app/model/opsPublishJob.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/publish.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/publish.js`

### `usage.js`

- **路径**：`project-sub/ops-sub/backend/app/service/usage.js`
- **角色**：Service
- **作用**：业务服务，方法：number、record、summary。
- **规模**：约 45 行
- **引用了**：`project-sub/ops-sub/backend/app/model/opsUsageEvent.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/usage.js`、`project-sub/ops-sub/backend/app/service/content.js`
- **对应控制器**：`project-sub/ops-sub/backend/app/controller/usage.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
