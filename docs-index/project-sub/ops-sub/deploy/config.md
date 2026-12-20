# project-sub/ops-sub/deploy/config

> 知识库索引。源码路径：`project-sub/ops-sub/deploy/config/`

## 目录职责

目录 project-sub/ops-sub/deploy/config

上级索引：[project-sub/ops-sub/deploy](../deploy.md)

## 本目录文件

### `.env.local.example`

- **路径**：`project-sub/ops-sub/deploy/config/.env.local.example`
- **角色**：部署
- **作用**：复制为 .env.local 后按需修改（或直接改仓库内已提交的 .env.local） | 路径一律优先用「相对 deploy/」的写法，保证 Linux / ECS 可 docker compose up
- **规模**：约 58 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `Dockerfile.backend`

- **路径**：`project-sub/ops-sub/deploy/config/Dockerfile.backend`
- **角色**：部署
- **作用**：容器镜像构建文件。
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `Dockerfile.frontend`

- **路径**：`project-sub/ops-sub/deploy/config/Dockerfile.frontend`
- **角色**：部署
- **作用**：容器镜像构建文件。
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `github_known_hosts`

- **路径**：`project-sub/ops-sub/deploy/config/github_known_hosts`
- **角色**：部署
- **作用**：部署：github_known_hosts
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/ops-sub/deploy/config/README.md`
- **角色**：部署
- **作用**：运维子应用部署配置
- **规模**：约 8 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
