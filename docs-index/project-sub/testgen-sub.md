# project-sub/testgen-sub

> 知识库索引。源码路径：`project-sub/testgen-sub/`

## 目录职责

AI 智能测试平台，5102/5202/5302，testgen_db。

上级索引：[project-sub](../project-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `backend/` | [backend.md](./testgen-sub/backend.md) | Egg.js BFF：路由、控制器、服务、模型、启动同步。 |
| `database/` | [database.md](./testgen-sub/database.md) | init.sql、migrations，以及可选 tables 种子。 |
| `deploy/` | [deploy.md](./testgen-sub/deploy.md) | docker-compose 与 ams-* CLI。 |
| `docs/` | [docs.md](./testgen-sub/docs.md) | 本应用架构、变更与设计说明。 |
| `frontend/` | [frontend.md](./testgen-sub/frontend.md) | Vue 3 + Vite 前端，可独立运行或被 Qiankun 加载。 |
| `test-project/` | [test-project.md](./testgen-sub/test-project.md) | 目录 project-sub/testgen-sub/test-project |

## 本目录文件

### `.dockerignore`

- **路径**：`project-sub/testgen-sub/.dockerignore`
- **角色**：源文件
- **作用**：源文件：.dockerignore
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.gitignore`

- **路径**：`project-sub/testgen-sub/.gitignore`
- **角色**：源文件
- **作用**：源文件：.gitignore
- **规模**：约 11 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/testgen-sub/README.md`
- **角色**：文档
- **作用**：testgen-sub · AI智能测试平台
- **规模**：约 106 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `subapp.manifest.json`

- **路径**：`project-sub/testgen-sub/subapp.manifest.json`
- **角色**：子应用清单
- **作用**：子应用接入清单：端口、菜单名、Qiankun 入口，由 sync-subapps.mjs 扫描。
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
