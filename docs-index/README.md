# docs-index — 项目知识库

给人和 AI 用的**目录/文件索引**。排查问题或改代码前，先在这里定位文件，再打开源码。

设计文档仍在 [`docs-project/`](../docs-project/README.md)，开发规范在 [`.cursor/rules/`](../.cursor/rules/development-standards.mdc)。本目录只回答三件事：

1. 这个目录/文件做什么
2. 它引用了谁
3. 谁引用了它

## AI 怎么用

1. 先读本页和 [`问题排查索引.md`](./问题排查索引.md)，按症状跳到应用与目录。
2. 再打开对应目录索引，例如登录问题看 [`menu-master/backend/app/service.md`](./menu-master/backend/app/service.md) 里的 `auth.js`。
3. 跨应用问题看 [`跨应用调用关系.md`](./跨应用调用关系.md)。
4. 改完代码后，按 [`.cursor/rules/docs-index-sync.mdc`](../.cursor/rules/docs-index-sync.mdc) 更新对应索引文件。

路径对照：源码目录 `A/B/C/` 的索引是 `docs-index/A/B/C.md`。仓库根是 [`_root.md`](./_root.md)。

## 应用入口

| 应用 | 源码 | 索引 | 前端 | API | PG |
|------|------|------|------|-----|----|
| 主应用 | `menu-master/` | [menu-master.md](./menu-master.md) | 5100 | 5200 | 5300 / `admin_platform` |
| 小说 | `project-sub/novel-sub/` | [novel-sub.md](./project-sub/novel-sub.md) | 5101 | 5201 | 5301 / `novel_db` |
| AI 测试 | `project-sub/testgen-sub/` | [testgen-sub.md](./project-sub/testgen-sub.md) | 5102 | 5202 | 5302 / `testgen_db` |
| 运维 | `project-sub/ops-sub/` | [ops-sub.md](./project-sub/ops-sub.md) | 5103 | 5203 | 5303 / `ops_db` |
| 预检 | `project-sub/precheck-sub/` | [precheck-sub.md](./project-sub/precheck-sub.md) | 5104 | 5204 | 5304 / `precheck_db` |
| AI 视频 | `project-sub/cartoon-sub/` | [cartoon-sub.md](./project-sub/cartoon-sub.md) | 5105 | 5205 | 5305 / `cartoon_db` |

Agent 平台在独立仓库 `agent-management-master`（API 4001），不在本仓库实现 Skill。

## 工作区目录

| 路径 | 索引 | 说明 |
|------|------|------|
| 仓库根 | [_root.md](./_root.md) | README、gitignore |
| `.cursor/rules/` | [rules.md](./.cursor/rules.md) | 开发规则 |
| `docs-project/` | [docs-project.md](./docs-project.md) | 设计文档 |
| `skills/` | [skills.md](./skills.md) | 开发流程 Skill |
| `deploy/` | [deploy.md](./deploy.md) | 已废弃的共享 infra |
| `menu-master/` | [menu-master.md](./menu-master.md) | 主应用 |
| `project-sub/` | [project-sub.md](./project-sub.md) | 子应用聚合 |

## 每个应用里先看这些

子应用骨架相同：

| 层 | 源码 | 先看 |
|----|------|------|
| 路由 | `{app}/backend/app/router.js` | `{app}/backend/app.md` |
| 控制器 | `{app}/backend/app/controller/` | `{app}/backend/app/controller.md` |
| 服务 | `{app}/backend/app/service/` | `{app}/backend/app/service.md` |
| 模型 | `{app}/backend/app/model/` | `{app}/backend/app/model.md` |
| 库表 | `{app}/database/` | `{app}/database.md` |
| 页面 | `{app}/frontend/src/views/` | `{app}/frontend/src/views.md` |
| 前端路由 | `{app}/frontend/src/router/index.js` | `{app}/frontend/src/router.md` |
| 部署 | `{app}/deploy/` | `{app}/deploy.md` |

主应用没有 `subapp.manifest.json`。子应用清单在各 `{app}-sub/subapp.manifest.json`，由 `menu-master/deploy/scripts/sync-subapps.mjs` 扫描。

## 维护

- 人工维护说明：[`维护说明.md`](./维护说明.md)
- 可选刷新引用图：`node docs-index/_tools/analyze.mjs` 然后 `node docs-index/_tools/generate.mjs`
- 生成器会覆盖各目录索引正文；总入口、排查索引、跨应用关系是手写文件，不要删。
