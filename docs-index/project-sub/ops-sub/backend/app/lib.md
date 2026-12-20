# project-sub/ops-sub/backend/app/lib

> 知识库索引。源码路径：`project-sub/ops-sub/backend/app/lib/`

## 目录职责

目录 project-sub/ops-sub/backend/app/lib

上级索引：[project-sub/ops-sub/backend/app](../app.md)

## 本目录文件

### `agentProxy.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/agentProxy.js`
- **角色**：后端工具库
- **作用**：调用 Agent 平台 Skill。invokeSkill 给项目生成等流程用；invokeDeploySkill 已导出但当前没有调用方。
- **规模**：约 82 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/project.js`

### `agentrunOpenApi.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/agentrunOpenApi.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：listRuntime、getRuntime、updateRuntime、waitReady、runtimeIdOf、statusOf、envMapOf、languageOf、pickRuntime。
- **规模**：约 192 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/lib/agentrunRuntimeOps.js`

### `agentrunRuntimeOps.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/agentrunRuntimeOps.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：readCloudStatus、switchLlmProfile、syncBindingAfterDeploy、buildBinding、hasUsableKey。
- **规模**：约 271 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/agentrunOpenApi.js`、`project-sub/ops-sub/backend/app/lib/deployLlmCatalog.js`、`project-sub/ops-sub/backend/app/lib/deployProducts.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `cartoonClient.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/cartoonClient.js`
- **角色**：后端工具库
- **作用**：后端工具库：cartoonClient.js
- **规模**：约 47 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`

### `deployAgentrun.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployAgentrun.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：resolveSourcePath、liftToAgentrunRoot、hasAgentrunRunScript、resolveAgentrunSource、resolveLocalPackageDir、resolveLocalArtifactZip、artifactZipName、artifactZipTarget、placeArtifactZip、resolveDeployOnlyArgv 等。
- **规模**：约 304 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployProducts.js`、`project-sub/ops-sub/backend/app/lib/deployLlmCatalog.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `deployCommand.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployCommand.js`
- **角色**：后端工具库
- **作用**：后端工具库：deployCommand.js
- **规模**：约 66 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `deployEvents.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployEvents.js`
- **角色**：后端工具库
- **作用**：后端工具库：deployEvents.js
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/controller/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy.js`

### `deployLlmCatalog.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployLlmCatalog.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：AGENTRUN_LLM_PROFILES、DEFAULT_LLM_PROFILE_ID、PROVIDER_KEY_LABELS、findLlmProfile、resolveLlmProfile、applyLlmProfileToRuntime、requiredApiKeyEnv、listLlmProfilesPublic。
- **规模**：约 188 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/lib/agentrunRuntimeOps.js`、`project-sub/ops-sub/backend/app/lib/deployAgentrun.js`、`project-sub/ops-sub/backend/app/lib/deployProducts.js`

### `deployLogRedact.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployLogRedact.js`
- **角色**：后端工具库
- **作用**：后端工具库：deployLogRedact.js
- **规模**：约 25 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `deployNetwork.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployNetwork.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：probeFcTls、probeHostRunner、resolveFcHost、resolveDeployExecutor、mapContainerPathToHost、egressEnabled、truthy、falsey。
- **规模**：约 172 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/lib/deployOssPreflight.js`、`project-sub/ops-sub/backend/app/lib/hostDeployClient.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `deployOssPreflight.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployOssPreflight.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：runOssPreflight、agentrunNetworkEnv、hostEgressProxyUrl、hostEgressPort、ACCELERATE_HOST、REGIONAL_HOST、FC_SAMPLE_HOST。
- **规模**：约 483 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployNetwork.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `deployProcesses.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployProcesses.js`
- **角色**：后端工具库
- **作用**：后端工具库：deployProcesses.js
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `deployProducts.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/deployProducts.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：PRODUCTS、AGENTRUN_PREREQS、AGENTRUN_CODE_LANGUAGES、DEFAULT_CODE_LANGUAGE、emptyDeployConfig、normalizeDeployConfig、normalizeCodeLanguage、findProduct、isDemoProduct、isAgentrun 等。
- **规模**：约 332 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/gitSource.js`、`project-sub/ops-sub/backend/app/lib/deployLlmCatalog.js`
- **被引用**：`project-sub/ops-sub/backend/app/controller/deploy.js`、`project-sub/ops-sub/backend/app/lib/agentrunRuntimeOps.js`、`project-sub/ops-sub/backend/app/lib/deployAgentrun.js`、`project-sub/ops-sub/backend/app/lib/projectTemplate.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `gitHostMirror.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/gitHostMirror.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：isEnabled、mirrorRoot、repoNameFromUrl、mirrorRepoDir、ensureMirror、resolveUnderMirror、assertMirrorRootWritable、assertMirrorMountSane、listDirHint。
- **规模**：约 225 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/gitSource.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `githubPathPackage.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/githubPathPackage.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：downloadGithubPathPackage、downloadGithubFile、resolveGithubZipFilePath、createLightweightTag、resolveCommitSha、LARGE_FILE_BYTES。
- **规模**：约 357 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/gitSource.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `gitSource.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/gitSource.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：parseGithubRepo、parseGithubHttps、resolveGitProtocol、formatGithubCloneUrl、publicCloneUrl、cloneUrlWithToken、defaultSshDir、resolveSshKeyPath、resolveSshKnownHostsPath、assertSshReady 等。
- **规模**：约 337 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/lib/deployProducts.js`、`project-sub/ops-sub/backend/app/lib/gitHostMirror.js`、`project-sub/ops-sub/backend/app/lib/githubPathPackage.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `hostDeployClient.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/hostDeployClient.js`
- **角色**：后端工具库
- **作用**：后端工具库：hostDeployClient.js
- **规模**：约 105 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployNetwork.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `hostEgressAgent.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/hostEgressAgent.js`
- **角色**：后端工具库
- **作用**：后端工具库：hostEgressAgent.js
- **规模**：约 215 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `importEvents.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/importEvents.js`
- **角色**：后端工具库
- **作用**：后端工具库：importEvents.js
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/controller/project.js`、`project-sub/ops-sub/backend/app/service/import_job.js`

### `importPayloads.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/importPayloads.js`
- **角色**：后端工具库
- **作用**：后端工具库：importPayloads.js
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/import_job.js`

### `menuMaster.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/menuMaster.js`
- **角色**：后端工具库
- **作用**：向主应用取 GitHub 凭据等。
- **规模**：约 108 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/controller/profile.js`、`project-sub/ops-sub/backend/app/service/deploy.js`、`project-sub/ops-sub/backend/app/service/deploy_runner.js`

### `novelClient.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/novelClient.js`
- **角色**：后端工具库
- **作用**：后端工具库：novelClient.js
- **规模**：约 47 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/backend/app/service/content.js`

### `projectTemplate.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/projectTemplate.js`
- **角色**：后端工具库
- **作用**：后端工具库，导出：SCHEMA_ID、TEMPLATE_VERSION、PROJECT_TYPES、PROJECT_STATUSES、NODE_TYPES、NODE_SEVERITIES、EDGE_TYPES、FIELD_GUIDE、emptyDirectoryNode、emptyRoute 等。
- **规模**：约 461 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/deployProducts.js`
- **被引用**：`project-sub/ops-sub/backend/app/service/import_job.js`、`project-sub/ops-sub/backend/app/service/project.js`

### `schemaSync.js`

- **路径**：`project-sub/ops-sub/backend/app/lib/schemaSync.js`
- **角色**：后端工具库
- **作用**：启动时执行 init.sql/migrations，并对齐 ORM 与库表。
- **规模**：约 92 行
- **引用了**：`project-sub/ops-sub/backend/app/service/project.js`
- **被引用**：`project-sub/ops-sub/backend/app.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
