# project-sub/novel-sub/backend/app

> 知识库索引。源码路径：`project-sub/novel-sub/backend/app/`

## 目录职责

目录 project-sub/novel-sub/backend/app

上级索引：[project-sub/novel-sub/backend](../backend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `controller/` | [controller.md](./app/controller.md) | HTTP 控制器目录。 |
| `lib/` | [lib.md](./app/lib.md) | 目录 project-sub/novel-sub/backend/app/lib |
| `model/` | [model.md](./app/model.md) | ORM 模型目录。 |
| `public/` | [public.md](./app/public.md) | 目录 project-sub/novel-sub/backend/app/public |
| `service/` | [service.md](./app/service.md) | 业务服务目录。 |

## 本目录文件

### `router.js`

- **路径**：`project-sub/novel-sub/backend/app/router.js`
- **角色**：路由表
- **作用**：小说 CRUD、章节、AI 会话、封面、验收、异常报告、故事台内部接口。
- **规模**：约 103 行
- **路由/路径**：`GET /api/health`、`GET /api/novel-enums`、`GET /api/story-templates`、`GET /api/style-presets`、`GET /api/novels`、`POST /api/novels/from-template`、`POST /api/novels/import-txt`、`POST /api/novels`、`POST /api/novels/batch-delete`、`GET /api/novels/:id`、`PUT /api/novels/:id`、`PUT /api/novels/:id/style`、`DELETE /api/novels/:id`、`GET /api/novels/:id/generation-records`、`GET /api/novels/:id/setting`、`PUT /api/novels/:id/setting`、`GET /api/novels/:id/chapters`、`GET /api/novels/:id/chapters/empty`、`GET /api/novels/:id/reader`、`GET /api/novels/:id/chapters/:chapterId` …共 91 条
- **引用了**：`project-sub/novel-sub/backend/app/controller/health.js`、`project-sub/novel-sub/backend/app/controller/novelEnum.js`、`project-sub/novel-sub/backend/app/controller/novel.js`、`project-sub/novel-sub/backend/app/controller/collaboration.js`、`project-sub/novel-sub/backend/app/controller/dialogue.js`、`project-sub/novel-sub/backend/app/controller/snapshot.js`、`project-sub/novel-sub/backend/app/controller/storyDesk.js`、`project-sub/novel-sub/backend/app/controller/aiSession.js`、`project-sub/novel-sub/backend/app/controller/aiCover.js`、`project-sub/novel-sub/backend/app/controller/aiReview.js`、`project-sub/novel-sub/backend/app/controller/novelAnomaly.js`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
