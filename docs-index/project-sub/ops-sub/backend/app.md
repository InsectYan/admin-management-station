# project-sub/ops-sub/backend/app

> 知识库索引。源码路径：`project-sub/ops-sub/backend/app/`

## 目录职责

目录 project-sub/ops-sub/backend/app

上级索引：[project-sub/ops-sub/backend](../backend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `controller/` | [controller.md](./app/controller.md) | HTTP 控制器目录。 |
| `lib/` | [lib.md](./app/lib.md) | 目录 project-sub/ops-sub/backend/app/lib |
| `middleware/` | [middleware.md](./app/middleware.md) | 目录 project-sub/ops-sub/backend/app/middleware |
| `model/` | [model.md](./app/model.md) | ORM 模型目录。 |
| `service/` | [service.md](./app/service.md) | 业务服务目录。 |

## 本目录文件

### `router.js`

- **路径**：`project-sub/ops-sub/backend/app/router.js`
- **角色**：路由表
- **作用**：运维项目、导入生成、部署任务 SSE、内容运维、合规、用量、内部接口。
- **规模**：约 84 行
- **路由/路径**：`GET /api/health`、`POST /api/internal/audit`、`GET /api/internal/compliance/rules`、`POST /api/internal/compliance/check`、`POST /api/internal/compliance/rules`、`PUT /api/internal/compliance/rules/:id`、`POST /api/internal/usage`、`GET /api/internal/usage`、`GET /api/content/usage`、`GET /api/content/models`、`PUT /api/content/models/:catalog/:id`、`POST /api/internal/models/check`、`PUT /api/internal/models/:catalog/:id`、`GET /api/content/compliance`、`POST /api/content/compliance`、`PUT /api/content/compliance/:id`、`GET /api/content/overview`、`GET /api/content/board`、`GET /api/internal/board`、`GET /api/internal/jobs` …共 78 条
- **引用了**：`project-sub/ops-sub/backend/app/controller/health.js`、`project-sub/ops-sub/backend/app/controller/content.js`、`project-sub/ops-sub/backend/app/controller/compliance.js`、`project-sub/ops-sub/backend/app/controller/usage.js`、`project-sub/ops-sub/backend/app/controller/modelGate.js`、`project-sub/ops-sub/backend/app/controller/publish.js`、`project-sub/ops-sub/backend/app/controller/profile.js`、`project-sub/ops-sub/backend/app/controller/project.js`、`project-sub/ops-sub/backend/app/controller/deploy.js`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
