# project-sub/cartoon-sub/backend/app

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/app/`

## 目录职责

Egg 应用代码：路由、控制器、服务、模型、中间件和工具库。

上级索引：[project-sub/cartoon-sub/backend](../backend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `controller/` | [controller.md](./app/controller.md) | HTTP 控制器：校验入参并调用对应服务。 |
| `lib/` | [lib.md](./app/lib.md) | 后端工具库，含图集参考图判断、场景外观和媒体路径。 |
| `middleware/` | [middleware.md](./app/middleware.md) | 接口错误、登录会话、角色门禁和 LLM 会话。 |
| `model/` | [model.md](./app/model.md) | Sequelize 模型，映射 cartoon_db 表。 |
| `service/` | [service.md](./app/service.md) | 业务服务：项目、生成、全自动、剪辑、素材和运维内部接口。 |

## 本目录文件

### `router.js`

- **路径**：`project-sub/cartoon-sub/backend/app/router.js`
- **角色**：路由表
- **作用**：漫剧项目、分镜、出图出视频、剪辑、素材库、全自动、导演台、内部运维接口。
- **规模**：约 223 行
- **路由/路径**：`GET /api/health`、`GET /api/internal/ops/projects`、`GET /api/internal/ops/summary`、`GET /api/internal/ops/tasks`、`GET /api/internal/ops/tasks/:id`、`GET /api/internal/ops/outputs/:id/lineage`、`POST /api/internal/ops/tasks/:id/retry`、`POST /api/internal/ops/tasks/:id/cancel`、`GET /api/meta`、`GET /api/enums`、`GET /api/enums/:key`、`POST /api/enums/:key`、`PUT /api/enums/:key/:id`、`GET /api/novel-catalog`、`GET /api/novel-catalog/:novelId/chapters`、`GET /api/novel-catalog/:novelId/packages`、`GET /api/summary`、`GET /api/novel-enums`、`GET /api/novel-catalog/:novelId`、`PUT /api/novel-catalog/:novelId`、`GET /api/task-status` …共 217 条
- **引用了**：`project-sub/cartoon-sub/backend/app/controller/health.js`、`project-sub/cartoon-sub/backend/app/controller/ops_internal.js`、`project-sub/cartoon-sub/backend/app/controller/project.js`、`project-sub/cartoon-sub/backend/app/controller/enumCatalog.js`、`project-sub/cartoon-sub/backend/app/controller/library.js`、`project-sub/cartoon-sub/backend/app/controller/trash.js`、`project-sub/cartoon-sub/backend/app/controller/caption.js`、`project-sub/cartoon-sub/backend/app/controller/rule.js`、`project-sub/cartoon-sub/backend/app/controller/pipeline.js`、`project-sub/cartoon-sub/backend/app/controller/refmod.js`、`project-sub/cartoon-sub/backend/app/controller/customNode.js`、`project-sub/cartoon-sub/backend/app/controller/delivery.js`、…共 19 项
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
