# project-sub/precheck-sub

> 知识库索引。源码路径：`project-sub/precheck-sub/`

## 目录职责

ComfyUI 预检，5104/5204/5304，precheck_db。

上级索引：[project-sub](../project-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `backend/` | [backend.md](./precheck-sub/backend.md) | Egg.js BFF：路由、控制器、服务、模型、启动同步。 |
| `database/` | [database.md](./precheck-sub/database.md) | init.sql、migrations，以及可选 tables 种子。 |
| `deploy/` | [deploy.md](./precheck-sub/deploy.md) | docker-compose 与 ams-* CLI。 |
| `docs/` | [docs.md](./precheck-sub/docs.md) | 本应用架构、变更与设计说明。 |
| `frontend/` | [frontend.md](./precheck-sub/frontend.md) | Vue 3 + Vite 前端，可独立运行或被 Qiankun 加载。 |

## 本目录文件

### `.dockerignore`

- **路径**：`project-sub/precheck-sub/.dockerignore`
- **角色**：源文件
- **作用**：源文件：.dockerignore
- **规模**：约 4 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.gitignore`

- **路径**：`project-sub/precheck-sub/.gitignore`
- **角色**：源文件
- **作用**：源文件：.gitignore
- **规模**：约 10 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/precheck-sub/README.md`
- **角色**：文档
- **作用**：precheck-sub
- **规模**：约 49 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `subapp.manifest.json`

- **路径**：`project-sub/precheck-sub/subapp.manifest.json`
- **角色**：子应用清单
- **作用**：子应用接入清单：端口、菜单名、Qiankun 入口，由 sync-subapps.mjs 扫描。
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
