# project-sub/ops-sub/deploy/scripts

> 知识库索引。源码路径：`project-sub/ops-sub/deploy/scripts/`

## 目录职责

目录 project-sub/ops-sub/deploy/scripts

上级索引：[project-sub/ops-sub/deploy](../deploy.md)

## 本目录文件

### `_utf8.ps1`

- **路径**：`project-sub/ops-sub/deploy/scripts/_utf8.ps1`
- **角色**：部署
- **作用**：部署：_utf8.ps1
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `compose.ps1`

- **路径**：`project-sub/ops-sub/deploy/scripts/compose.ps1`
- **角色**：部署
- **作用**：Unified Docker Compose entry for ams-novel CLI.
- **规模**：约 42 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `compose.sh`

- **路径**：`project-sub/ops-sub/deploy/scripts/compose.sh`
- **角色**：部署
- **作用**：部署：compose.sh
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `host-deploy-runner.cjs`

- **路径**：`project-sub/ops-sub/deploy/scripts/host-deploy-runner.cjs`
- **角色**：部署
- **作用**：Host deploy runner — 在 Windows 宿主机网络栈上执行 AgentRun / s deploy。 | 解决 Docker Desktop 容器无法 TLS 到阿里云 FC/OSS 的问题（与 fitness-cli 同路径）。 | ams-ops local 自动启动；容器经 host.docker.internal:1329 调用
- **规模**：约 142 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `host-egress-proxy.cjs`

- **路径**：`project-sub/ops-sub/deploy/scripts/host-egress-proxy.cjs`
- **角色**：部署
- **作用**：Host-side HTTPS CONNECT proxy for Docker→Aliyun. | Must run on Windows host (not in container) so TLS uses the host network stack. | Only CONNECT is supported for tunneling. Plain 
- **规模**：约 58 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/ops-sub/deploy/scripts/README.md`
- **角色**：部署
- **作用**：CLI 命令（运维子应用）
- **规模**：约 10 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `reset-dev.ps1`

- **路径**：`project-sub/ops-sub/deploy/scripts/reset-dev.ps1`
- **角色**：部署
- **作用**：部署：reset-dev.ps1
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `reset-dev.sh`

- **路径**：`project-sub/ops-sub/deploy/scripts/reset-dev.sh`
- **角色**：部署
- **作用**：部署：reset-dev.sh
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `run.mjs`

- **路径**：`project-sub/ops-sub/deploy/scripts/run.mjs`
- **角色**：部署
- **作用**：运维管理平台子应用（自包含）任务调度。日常：ams-ops <命令> | /
- **规模**：约 137 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local.ps1`

- **路径**：`project-sub/ops-sub/deploy/scripts/start-local.ps1`
- **角色**：部署
- **作用**：Local stack: postgres + api + frontend + host deploy runner (Windows network = fitness-cli)
- **规模**：约 68 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local.sh`

- **路径**：`project-sub/ops-sub/deploy/scripts/start-local.sh`
- **角色**：部署
- **作用**：部署：start-local.sh
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `stop-local.ps1`

- **路径**：`project-sub/ops-sub/deploy/scripts/stop-local.ps1`
- **角色**：部署
- **作用**：Stop ops stack + host deploy runner (+ optional legacy egress)
- **规模**：约 40 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
