# project-sub/cartoon-sub/deploy/scripts

> 知识库索引。源码路径：`project-sub/cartoon-sub/deploy/scripts/`

## 目录职责

启动、停栈、数据库同步和种子脚本。

上级索引：[project-sub/cartoon-sub/deploy](../deploy.md)

## 本目录文件

### `_utf8.ps1`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/_utf8.ps1`
- **角色**：部署
- **作用**：把 PowerShell 控制台切到 UTF-8。
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `compose.ps1`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/compose.ps1`
- **角色**：部署
- **作用**：Unified Docker Compose entry for ams-cartoon CLI. | $args keeps switches such as -d. A param() block would bind them away.
- **规模**：约 40 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `compose.sh`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/compose.sh`
- **角色**：部署
- **作用**：Linux 下的 Docker Compose 入口。
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/README.md`
- **角色**：部署
- **作用**：CLI 命令（漫剧子应用）
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `reset-dev.ps1`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/reset-dev.ps1`
- **角色**：部署
- **作用**：Windows 下清掉卷并重新拉起本地栈。
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `reset-dev.sh`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/reset-dev.sh`
- **角色**：部署
- **作用**：Linux 下清掉卷并重新拉起本地栈。
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `run.mjs`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/run.mjs`
- **角色**：部署
- **作用**：漫剧子应用（自包含）任务调度。日常：ams-cartoon <命令> | /
- **规模**：约 105 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local.ps1`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/start-local.ps1`
- **角色**：部署
- **作用**：Local stack: postgres + api + frontend
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local.sh`

- **路径**：`project-sub/cartoon-sub/deploy/scripts/start-local.sh`
- **角色**：部署
- **作用**：Linux 下构建并启动本地栈。
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
