# menu-master/backend/app/service

> 知识库索引。源码路径：`menu-master/backend/app/service/`

## 目录职责

主应用业务服务。

上级索引：[menu-master/backend/app](../app.md)

## 本目录文件

### `audit.js`

- **路径**：`menu-master/backend/app/service/audit.js`
- **角色**：Service
- **作用**：写/查 platform_audit_logs。
- **规模**：约 45 行
- **引用了**：`menu-master/backend/app/model/platform_audit_log.js`
- **被引用**：`menu-master/backend/app/controller/audit.js`、`menu-master/backend/app/service/auth.js`、`menu-master/backend/app/service/user.js`
- **对应控制器**：`menu-master/backend/app/controller/audit.js`

### `auth.js`

- **路径**：`menu-master/backend/app/service/auth.js`
- **角色**：Service
- **作用**：账号注册登录、JWT、MFA、引导管理员、GitHub/阿里云凭据；内部接口给运维子应用取 GitHub token。
- **规模**：约 419 行
- **引用了**：`menu-master/backend/app/lib/totp.js`、`menu-master/backend/app/service/role.js`、`menu-master/backend/app/service/audit.js`、`menu-master/backend/app/model/platform_user.js`
- **被引用**：`menu-master/backend/app.js`、`menu-master/backend/app/controller/auth.js`
- **对应控制器**：`menu-master/backend/app/controller/auth.js`

### `execution.js`

- **路径**：`menu-master/backend/app/service/execution.js`
- **角色**：Service
- **作用**：HTTP 转发 Agent 平台 /api/executions。
- **规模**：约 49 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/controller/execution.js`
- **对应控制器**：`menu-master/backend/app/controller/execution.js`

### `llm.js`

- **路径**：`menu-master/backend/app/service/llm.js`
- **角色**：Service
- **作用**：HTTP 转发 AGENT_PLATFORM_URL /api/llm/profiles。
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/controller/llm.js`
- **对应控制器**：`menu-master/backend/app/controller/llm.js`

### `media.js`

- **路径**：`menu-master/backend/app/service/media.js`
- **角色**：Service
- **作用**：HTTP 转发 Agent 平台媒体模型目录。
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/controller/media.js`
- **对应控制器**：`menu-master/backend/app/controller/media.js`

### `menu.js`

- **路径**：`menu-master/backend/app/service/menu.js`
- **角色**：Service
- **作用**：菜单树组装、子应用 entry  enrichment、缓存失效。
- **规模**：约 176 行
- **引用了**：`menu-master/backend/app/model/menu_item.js`、`menu-master/backend/app/model/subapp_registry.js`
- **被引用**：`menu-master/backend/app/controller/menu.js`
- **对应控制器**：`menu-master/backend/app/controller/menu.js`

### `projectMember.js`

- **路径**：`menu-master/backend/app/service/projectMember.js`
- **角色**：Service
- **作用**：项目成员表读写。
- **规模**：约 72 行
- **引用了**：`menu-master/backend/app/model/platform_project_member.js`、`menu-master/backend/app/model/platform_user.js`
- **被引用**：`menu-master/backend/app/controller/projectMember.js`
- **对应控制器**：`menu-master/backend/app/controller/projectMember.js`

### `role.js`

- **路径**：`menu-master/backend/app/service/role.js`
- **角色**：Service
- **作用**：角色与用户角色关系。
- **规模**：约 120 行
- **引用了**：`menu-master/backend/app/model/platform_role.js`、`menu-master/backend/app/model/platform_user_role.js`、`menu-master/backend/app/model/platform_user.js`
- **被引用**：`menu-master/backend/app/controller/role.js`、`menu-master/backend/app/service/auth.js`、`menu-master/backend/app/service/user.js`
- **对应控制器**：`menu-master/backend/app/controller/role.js`

### `user.js`

- **路径**：`menu-master/backend/app/service/user.js`
- **角色**：Service
- **作用**：用户管理与状态流转。
- **规模**：约 255 行
- **引用了**：`menu-master/backend/app/service/role.js`、`menu-master/backend/app/service/audit.js`、`menu-master/backend/app/model/platform_user.js`
- **被引用**：`menu-master/backend/app/controller/user.js`
- **对应控制器**：`menu-master/backend/app/controller/user.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
