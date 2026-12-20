# menu-master/backend/app/controller

> 知识库索引。源码路径：`menu-master/backend/app/controller/`

## 目录职责

主应用 HTTP 控制器。

上级索引：[menu-master/backend/app](../app.md)

## 本目录文件

### `audit.js`

- **路径**：`menu-master/backend/app/controller/audit.js`
- **角色**：Controller
- **作用**：管理操作审计日志查询。
- **规模**：约 19 行
- **引用了**：`menu-master/backend/app/service/audit.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/audit.js`

### `auth.js`

- **路径**：`menu-master/backend/app/controller/auth.js`
- **角色**：Controller
- **作用**：注册、登录、MFA、改密、密码提示、GitHub/阿里云凭据读写。
- **规模**：约 172 行
- **引用了**：`menu-master/backend/app/service/auth.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/auth.js`

### `execution.js`

- **路径**：`menu-master/backend/app/controller/execution.js`
- **角色**：Controller
- **作用**：代理查询 Agent 平台执行轨迹。
- **规模**：约 31 行
- **引用了**：`menu-master/backend/app/service/execution.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/execution.js`

### `health.js`

- **路径**：`menu-master/backend/app/controller/health.js`
- **角色**：Controller
- **作用**：返回 app_key 与 ok，供探活。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/router.js`

### `llm.js`

- **路径**：`menu-master/backend/app/controller/llm.js`
- **角色**：Controller
- **作用**：代理 Agent 平台文本模型配置列表。
- **规模**：约 24 行
- **引用了**：`menu-master/backend/app/service/llm.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/llm.js`

### `media.js`

- **路径**：`menu-master/backend/app/controller/media.js`
- **角色**：Controller
- **作用**：代理 Agent 平台多模态 media_profile 列表。
- **规模**：约 24 行
- **引用了**：`menu-master/backend/app/service/media.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/media.js`

### `menu.js`

- **路径**：`menu-master/backend/app/controller/menu.js`
- **角色**：Controller
- **作用**：菜单树、根菜单（Qiankun 注册用）、菜单增删改。
- **规模**：约 89 行
- **引用了**：`menu-master/backend/app/service/menu.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/menu.js`

### `projectMember.js`

- **路径**：`menu-master/backend/app/controller/projectMember.js`
- **角色**：Controller
- **作用**：项目成员绑定查询与增删。
- **规模**：约 42 行
- **引用了**：`menu-master/backend/app/service/projectMember.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/projectMember.js`

### `role.js`

- **路径**：`menu-master/backend/app/controller/role.js`
- **角色**：Controller
- **作用**：角色 CRUD、给用户换角色、开放角色列表。
- **规模**：约 66 行
- **引用了**：`menu-master/backend/app/service/role.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/role.js`

### `user.js`

- **路径**：`menu-master/backend/app/controller/user.js`
- **角色**：Controller
- **作用**：管理员用户列表、开通/禁用、重置密码、关闭 MFA。
- **规模**：约 63 行
- **引用了**：`menu-master/backend/app/service/user.js`
- **被引用**：`menu-master/backend/app/router.js`
- **对应服务**：`menu-master/backend/app/service/user.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
