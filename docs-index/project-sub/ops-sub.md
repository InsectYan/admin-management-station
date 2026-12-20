# project-sub/ops-sub

> 知识库索引。源码路径：`project-sub/ops-sub/`

## 目录职责

运维管理平台，5103/5203/5303，ops_db。

上级索引：[project-sub](../project-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `backend/` | [backend.md](./ops-sub/backend.md) | Egg.js BFF：路由、控制器、服务、模型、启动同步。 |
| `database/` | [database.md](./ops-sub/database.md) | init.sql、migrations，以及可选 tables 种子。 |
| `deploy/` | [deploy.md](./ops-sub/deploy.md) | docker-compose 与 ams-* CLI。 |
| `docs/` | [docs.md](./ops-sub/docs.md) | 本应用架构、变更与设计说明。 |
| `frontend/` | [frontend.md](./ops-sub/frontend.md) | Vue 3 + Vite 前端，可独立运行或被 Qiankun 加载。 |

## 本目录文件

### `_extract_fc_client.js`

- **路径**：`project-sub/ops-sub/_extract_fc_client.js`
- **角色**：源文件
- **作用**：一次性调试脚本：从本机 AgentRun 部署产物里抽取 FC 客户端相关片段并打印。无业务引用。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.dockerignore`

- **路径**：`project-sub/ops-sub/.dockerignore`
- **角色**：源文件
- **作用**：Docker build context is the whole ops-sub/ folder. | Keep it to source + lockfiles; never send logs or node_modules. | /node_modules | /dist | /logs | /run
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.gitignore`

- **路径**：`project-sub/ops-sub/.gitignore`
- **角色**：源文件
- **作用**：源文件：.gitignore
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/ops-sub/README.md`
- **角色**：文档
- **作用**：ops-sub — 运维管理平台
- **规模**：约 122 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `subapp.manifest.json`

- **路径**：`project-sub/ops-sub/subapp.manifest.json`
- **角色**：子应用清单
- **作用**：子应用接入清单：端口、菜单名、Qiankun 入口，由 sync-subapps.mjs 扫描。
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
