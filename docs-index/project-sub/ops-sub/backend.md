# project-sub/ops-sub/backend

> 知识库索引。源码路径：`project-sub/ops-sub/backend/`

## 目录职责

Egg.js BFF：路由、控制器、服务、模型、启动同步。

上级索引：[project-sub/ops-sub](../ops-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `app/` | [app.md](./backend/app.md) | 目录 project-sub/ops-sub/backend/app |
| `config/` | [config.md](./backend/config.md) | 目录 project-sub/ops-sub/backend/config |
| `scripts/` | [scripts.md](./backend/scripts.md) | 目录 project-sub/ops-sub/backend/scripts |

## 本目录文件

### `.env.example`

- **路径**：`project-sub/ops-sub/backend/.env.example`
- **角色**：源文件
- **作用**：环境变量模板（不含密钥值）。
- **规模**：约 45 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `app.js`

- **路径**：`project-sub/ops-sub/backend/app.js`
- **角色**：源文件
- **作用**：Egg 启动钩子：执行 schemaSync，恢复排队中的部署任务，并按间隔触发内容运维巡检。
- **规模**：约 21 行
- **引用了**：`project-sub/ops-sub/backend/app/lib/schemaSync.js`、`project-sub/ops-sub/backend/app/service/deploy_dispatch.js`
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`project-sub/ops-sub/backend/package.json`
- **角色**：源文件
- **作用**：npm 包与脚本。
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
