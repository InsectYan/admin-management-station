# menu-master/deploy/scripts

> 知识库索引。源码路径：`menu-master/deploy/scripts/`

## 目录职责

目录 menu-master/deploy/scripts

上级索引：[menu-master/deploy](../deploy.md)

## 本目录文件

### `_utf8.ps1`

- **路径**：`menu-master/deploy/scripts/_utf8.ps1`
- **角色**：部署
- **作用**：Shared UTF-8 console init for deploy/scripts (ASCII-only source; safe without BOM).
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.editorconfig`

- **路径**：`menu-master/deploy/scripts/.editorconfig`
- **角色**：部署
- **作用**：部署：.editorconfig
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `compose.ps1`

- **路径**：`menu-master/deploy/scripts/compose.ps1`
- **角色**：部署
- **作用**：Unified Docker Compose entry（对齐 cartoon-agent deploy/scripts/compose.ps1）
- **规模**：约 37 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `compose.sh`

- **路径**：`menu-master/deploy/scripts/compose.sh`
- **角色**：部署
- **作用**：统一 Docker Compose 入口（对齐 cartoon-agent deploy/scripts/compose.sh）
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `post-link.mjs`

- **路径**：`menu-master/deploy/scripts/post-link.mjs`
- **角色**：部署
- **作用**：npm link 后删除全局 bin 目录中的 .ps1 shim。 | PowerShell 会优先执行 .ps1，在 Restricted 执行策略下会导致 ams-* 无法运行。 | /
- **规模**：约 33 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`menu-master/deploy/scripts/README.md`
- **角色**：部署
- **作用**：CLI 命令（主应用）
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `reset-dev.ps1`

- **路径**：`menu-master/deploy/scripts/reset-dev.ps1`
- **角色**：部署
- **作用**：Reset dev: down volumes + up main stack
- **规模**：约 12 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `reset-dev.sh`

- **路径**：`menu-master/deploy/scripts/reset-dev.sh`
- **角色**：部署
- **作用**：部署：reset-dev.sh
- **规模**：约 8 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `run.mjs`

- **路径**：`menu-master/deploy/scripts/run.mjs`
- **角色**：部署
- **作用**：ams-main 命令分发：local / infra / reset / sync:subapps。
- **规模**：约 149 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local-frontend.ps1`

- **路径**：`menu-master/deploy/scripts/start-local-frontend.ps1`
- **角色**：部署
- **作用**：Frontend only (Docker container; no infra / api-main) | API proxy: frontend/.env.local VITE_PROXY_TARGET
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local-frontend.sh`

- **路径**：`menu-master/deploy/scripts/start-local-frontend.sh`
- **角色**：部署
- **作用**：部署：start-local-frontend.sh
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local.ps1`

- **路径**：`menu-master/deploy/scripts/start-local.ps1`
- **角色**：部署
- **作用**：Local stack: infra + API + Frontend (Vite dev，对齐 cartoon local)
- **规模**：约 49 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `start-local.sh`

- **路径**：`menu-master/deploy/scripts/start-local.sh`
- **角色**：部署
- **作用**：部署：start-local.sh
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `sync-subapps.mjs`

- **路径**：`menu-master/deploy/scripts/sync-subapps.mjs`
- **角色**：部署
- **作用**：扫描 project-sub/*/subapp.manifest.json，写入 subapp_registry 与一级 menu_items。
- **规模**：约 352 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
