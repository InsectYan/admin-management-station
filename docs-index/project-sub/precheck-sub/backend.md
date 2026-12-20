# project-sub/precheck-sub/backend

> 知识库索引。源码路径：`project-sub/precheck-sub/backend/`

## 目录职责

Egg.js BFF：路由、控制器、服务、模型、启动同步。

上级索引：[project-sub/precheck-sub](../precheck-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `app/` | [app.md](./backend/app.md) | 目录 project-sub/precheck-sub/backend/app |
| `config/` | [config.md](./backend/config.md) | 目录 project-sub/precheck-sub/backend/config |

## 本目录文件

### `app.js`

- **路径**：`project-sub/precheck-sub/backend/app.js`
- **角色**：源文件
- **作用**：Egg 启动：schemaSync，并确保默认 Comfy 运行时。
- **规模**：约 14 行
- **引用了**：`project-sub/precheck-sub/backend/app/lib/schemaSync.js`、`project-sub/precheck-sub/backend/app/service/runtime.js`、`project-sub/precheck-sub/backend/app/service/workflow.js`、`project-sub/precheck-sub/backend/app/service/workflowPreview.js`
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`project-sub/precheck-sub/backend/package.json`
- **角色**：源文件
- **作用**：npm 包与脚本。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
