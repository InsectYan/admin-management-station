# menu-master/backend/app

> 知识库索引。源码路径：`menu-master/backend/app/`

## 目录职责

目录 menu-master/backend/app

上级索引：[menu-master/backend](../backend.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `controller/` | [controller.md](./app/controller.md) | 主应用 HTTP 控制器。 |
| `lib/` | [lib.md](./app/lib.md) | 主应用启动同步、缓存、TOTP。 |
| `middleware/` | [middleware.md](./app/middleware.md) | 目录 menu-master/backend/app/middleware |
| `model/` | [model.md](./app/model.md) | 主应用 ORM 模型。 |
| `service/` | [service.md](./app/service.md) | 主应用业务服务。 |

## 本目录文件

### `router.js`

- **路径**：`menu-master/backend/app/router.js`
- **角色**：路由表
- **作用**：主应用全部 HTTP 路由：健康检查、登录注册 MFA、用户角色审计、菜单、LLM/媒体配置、项目成员。
- **规模**：约 49 行
- **路由/路径**：`GET /api/health`、`POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/login/mfa`、`POST /api/auth/logout`、`GET /api/auth/me`、`GET /api/auth/password-hint`、`PUT /api/auth/github-token`、`DELETE /api/auth/github-token`、`GET /api/auth/github-token`、`PUT /api/auth/aliyun-credentials`、`DELETE /api/auth/aliyun-credentials`、`GET /api/internal/github-credential`、`POST /api/auth/password`、`POST /api/auth/mfa/setup`、`POST /api/auth/mfa/confirm`、`POST /api/auth/mfa/disable`、`GET /api/open/roles`、`GET /api/roles`、`POST /api/roles` …共 41 条
- **引用了**：`menu-master/backend/app/controller/health.js`、`menu-master/backend/app/controller/auth.js`、`menu-master/backend/app/controller/role.js`、`menu-master/backend/app/controller/user.js`、`menu-master/backend/app/controller/audit.js`、`menu-master/backend/app/controller/execution.js`、`menu-master/backend/app/controller/projectMember.js`、`menu-master/backend/app/controller/menu.js`、`menu-master/backend/app/controller/llm.js`、`menu-master/backend/app/controller/media.js`
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
