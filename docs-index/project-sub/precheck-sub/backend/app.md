# project-sub/precheck-sub/backend/app

> 知识库索引。源码路径：`project-sub/precheck-sub/backend/app/`

## 目录职责

目录 project-sub/precheck-sub/backend/app

上级索引：[project-sub/precheck-sub/backend](../backend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `controller/` | [controller.md](./app/controller.md) | HTTP 控制器目录。 |
| `lib/` | [lib.md](./app/lib.md) | 目录 project-sub/precheck-sub/backend/app/lib |
| `middleware/` | [middleware.md](./app/middleware.md) | 目录 project-sub/precheck-sub/backend/app/middleware |
| `model/` | [model.md](./app/model.md) | ORM 模型目录。 |
| `service/` | [service.md](./app/service.md) | 业务服务目录。 |

## 本目录文件

### `router.js`

- **路径**：`project-sub/precheck-sub/backend/app/router.js`
- **角色**：路由表
- **作用**：运行时登记、模型目录、工作流预检/预览、参考图包。
- **规模**：约 42 行
- **路由/路径**：`GET /api/health`、`GET /api/runtimes`、`GET /api/models/:folder`、`GET /api/refmods`、`POST /api/refmods`、`GET /api/refmods/:id/files/:name`、`DELETE /api/refmods/:id`、`GET /api/runtimes/:id/probe`、`POST /api/runtimes/:id/start`、`GET /api/comfy/progress`、`GET /api/comfy/widgets`、`GET /api/visual-styles`、`GET /api/workflows`、`POST /api/workflows`、`POST /api/workflows/inspect`、`POST /api/workflows/fields`、`POST /api/workflows/drafts/:key/preview`、`POST /api/workflows/drafts/:key/preview/stop`、`GET /api/workflows/drafts/:key/preview`、`GET /api/workflows/drafts/:key/file` …共 36 条
- **引用了**：`project-sub/precheck-sub/backend/app/controller/health.js`、`project-sub/precheck-sub/backend/app/controller/runtime.js`、`project-sub/precheck-sub/backend/app/controller/modelCatalog.js`、`project-sub/precheck-sub/backend/app/controller/refmod.js`、`project-sub/precheck-sub/backend/app/controller/workflow.js`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
