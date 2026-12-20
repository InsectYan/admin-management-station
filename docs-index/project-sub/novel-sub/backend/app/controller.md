# project-sub/novel-sub/backend/app/controller

> 知识库索引。源码路径：`project-sub/novel-sub/backend/app/controller/`

## 目录职责

HTTP 控制器目录。

上级索引：[project-sub/novel-sub/backend/app](../app.md)

## 本目录文件

### `aiCover.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/aiCover.js`
- **角色**：Controller
- **作用**：封面工作流/任务/生成；直接调 lib/aiCover，外呼预检与 ComfyUI。
- **规模**：约 45 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/aiCover.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`

### `aiReview.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/aiReview.js`
- **角色**：Controller
- **作用**：验收模块列表、发起核检、读报告、忽略项。
- **规模**：约 93 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/novelQa.js`、`project-sub/novel-sub/backend/app/lib/llmSession.js`、`project-sub/novel-sub/backend/app/service/aiReview.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/aiReview.js`

### `aiSession.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/aiSession.js`
- **角色**：Controller
- **作用**：AI 会话、消息、回合、流式、apply、dispatch。
- **规模**：约 143 行
- **引用了**：`project-sub/novel-sub/backend/app/service/aiSession.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/aiDispatch.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/aiSession.js`

### `collaboration.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/collaboration.js`
- **角色**：Controller
- **作用**：协作成员、章锁、动态，以及向主应用取壳成员名单。
- **规模**：约 60 行
- **引用了**：`project-sub/novel-sub/backend/app/service/collaboration.js`、`project-sub/novel-sub/backend/app/service/shellRoster.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/collaboration.js`

### `dialogue.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/dialogue.js`
- **角色**：Controller
- **作用**：章节对白 CRUD 与分支选项。
- **规模**：约 48 行
- **引用了**：`project-sub/novel-sub/backend/app/service/dialogue.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/dialogue.js`

### `health.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/health.js`
- **角色**：Controller
- **作用**：GET /api/health 健康检查。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/router.js`

### `novel.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/novel.js`
- **角色**：Controller
- **作用**：小说 CRUD、设定、章节、读者、模板、风格、TXT 导入。
- **规模**：约 229 行
- **引用了**：`project-sub/novel-sub/backend/app/lib/storyTemplates.js`、`project-sub/novel-sub/backend/app/lib/stylePresets.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/service/generationRecord.js`、`project-sub/novel-sub/backend/app/service/collaboration.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/novel.js`

### `novelAnomaly.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/novelAnomaly.js`
- **角色**：Controller
- **作用**：异常登记表 CRUD 与任务执行。
- **规模**：约 79 行
- **引用了**：`project-sub/novel-sub/backend/app/service/novelAnomaly.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/novelAnomaly.js`

### `novelEnum.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/novelEnum.js`
- **角色**：Controller
- **作用**：GET /api/novel-enums，返回题材等枚举树。
- **规模**：约 13 行
- **引用了**：`project-sub/novel-sub/backend/app/service/novelEnum.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/novelEnum.js`

### `snapshot.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/snapshot.js`
- **角色**：Controller
- **作用**：故事快照列表、创建、恢复。
- **规模**：约 33 行
- **引用了**：`project-sub/novel-sub/backend/app/service/snapshot.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/snapshot.js`

### `storyDesk.js`

- **路径**：`project-sub/novel-sub/backend/app/controller/storyDesk.js`
- **角色**：Controller
- **作用**：发布包、伏笔、脚本、意向镜头、术语、晋升、下游与运维内部接口。
- **规模**：约 284 行
- **引用了**：`project-sub/novel-sub/backend/app/service/storyDesk.js`
- **被引用**：`project-sub/novel-sub/backend/app/router.js`
- **对应服务**：`project-sub/novel-sub/backend/app/service/storyDesk.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
