# deploy/compose

> 知识库索引。源码路径：`deploy/compose/`

## 目录职责

目录 deploy/compose

上级索引：[deploy](../deploy.md)

## 本目录文件

### `infra.yml`

- **路径**：`deploy/compose/infra.yml`
- **角色**：源文件
- **作用**：共享基础设施：PostgreSQL + Redis + 网络 ams-net | ⚠️ 已废弃 — 各应用 deploy/docker-compose.yml 自管 Postgres/Redis。 | 见 .cursor/rules/app-self-contained.mdc 与 deploy/README.md | 勿在新 compose 中 inclu
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
