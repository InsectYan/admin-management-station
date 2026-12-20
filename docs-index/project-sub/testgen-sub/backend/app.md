# project-sub/testgen-sub/backend/app

> 知识库索引。源码路径：`project-sub/testgen-sub/backend/app/`

## 目录职责

目录 project-sub/testgen-sub/backend/app

上级索引：[project-sub/testgen-sub/backend](../backend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `controller/` | [controller.md](./app/controller.md) | HTTP 控制器目录。 |
| `lib/` | [lib.md](./app/lib.md) | 目录 project-sub/testgen-sub/backend/app/lib |
| `model/` | [model.md](./app/model.md) | ORM 模型目录。 |
| `service/` | [service.md](./app/service.md) | 业务服务目录。 |

## 本目录文件

### `router.js`

- **路径**：`project-sub/testgen-sub/backend/app/router.js`
- **角色**：路由表
- **作用**：测试项目、文档、生成任务、Fitness 用例/计划/执行、接口模板、可观测。
- **规模**：约 186 行
- **路由/路径**：`GET /api/health`、`GET /api/projects`、`POST /api/projects`、`GET /api/projects/:projectCode`、`PUT /api/projects/:projectCode`、`DELETE /api/projects/:projectCode`、`GET /api/projects/:projectCode/environments`、`POST /api/projects/:projectCode/environments`、`PUT /api/projects/:projectCode/environments/:envId`、`DELETE /api/projects/:projectCode/environments/:envId`、`POST /api/projects/:projectCode/environments/sync`、`GET /api/projects/:projectCode/variables`、`PUT /api/projects/:projectCode/variables`、`GET /api/projects/:projectCode/request-headers`、`PUT /api/projects/:projectCode/request-headers`、`GET /api/projects/:projectCode/health`、`GET /api/documents`、`POST /api/documents`、`POST /api/documents/upload`、`POST /api/documents/preview` …共 156 条
- **引用了**：`project-sub/testgen-sub/backend/app/controller/health.js`、`project-sub/testgen-sub/backend/app/controller/testProject.js`、`project-sub/testgen-sub/backend/app/controller/document.js`、`project-sub/testgen-sub/backend/app/controller/knowledge.js`、`project-sub/testgen-sub/backend/app/controller/module.js`、`project-sub/testgen-sub/backend/app/controller/generationQueue.js`、`project-sub/testgen-sub/backend/app/controller/generationJob.js`、`project-sub/testgen-sub/backend/app/controller/generationTask.js`、`project-sub/testgen-sub/backend/app/controller/internalFitness.js`、`project-sub/testgen-sub/backend/app/controller/apiTemplate.js`、`project-sub/testgen-sub/backend/app/controller/apiTemplateGenerationJob.js`、`project-sub/testgen-sub/backend/app/controller/envConfig.js`、…共 19 项
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
