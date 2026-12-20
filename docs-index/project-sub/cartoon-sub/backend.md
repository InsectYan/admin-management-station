# project-sub/cartoon-sub/backend

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/`

## 目录职责

Egg.js BFF：路由、控制器、服务、模型、启动同步。

上级索引：[project-sub/cartoon-sub](../cartoon-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `app/` | [app.md](./backend/app.md) | 目录 project-sub/cartoon-sub/backend/app |
| `config/` | [config.md](./backend/config.md) | 目录 project-sub/cartoon-sub/backend/config |
| `fixtures/` | [fixtures.md](./backend/fixtures.md) | 目录 project-sub/cartoon-sub/backend/fixtures |
| `scripts/` | [scripts.md](./backend/scripts.md) | 目录 project-sub/cartoon-sub/backend/scripts |

## 本目录文件

### `app.js`

- **路径**：`project-sub/cartoon-sub/backend/app.js`
- **角色**：源文件
- **作用**：Egg 启动钩子：缓存、schemaSync、种子账号等。
- **规模**：约 66 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/schemaSync.js`、`project-sub/cartoon-sub/backend/app/service/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/service/edit_export.js`、`project-sub/cartoon-sub/backend/app/service/autoJob.js`、`project-sub/cartoon-sub/backend/app/service/fullAuto.js`、`project-sub/cartoon-sub/backend/app/service/caption.js`、`project-sub/cartoon-sub/backend/app/service/generate.js`、`project-sub/cartoon-sub/backend/app/service/localQueue.js`
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`project-sub/cartoon-sub/backend/package.json`
- **角色**：源文件
- **作用**：npm 包与脚本。
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
