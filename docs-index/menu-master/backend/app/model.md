# menu-master/backend/app/model

> 知识库索引。源码路径：`menu-master/backend/app/model/`

## 目录职责

主应用 ORM 模型。

上级索引：[menu-master/backend/app](../app.md)

## 本目录文件

### `menu_item.js`

- **路径**：`menu-master/backend/app/model/menu_item.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `menu_items`（Egg 按文件名自动加载）。
- **规模**：约 61 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/menu.js`

### `platform_audit_log.js`

- **路径**：`menu-master/backend/app/model/platform_audit_log.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `platform_audit_logs`（Egg 按文件名自动加载）。
- **规模**：约 50 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/audit.js`

### `platform_project_member.js`

- **路径**：`menu-master/backend/app/model/platform_project_member.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `platform_project_members`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/projectMember.js`

### `platform_role.js`

- **路径**：`menu-master/backend/app/model/platform_role.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `platform_roles`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/role.js`

### `platform_user_role.js`

- **路径**：`menu-master/backend/app/model/platform_user_role.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `platform_user_roles`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/role.js`

### `platform_user.js`

- **路径**：`menu-master/backend/app/model/platform_user.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `platform_users`（Egg 按文件名自动加载）。
- **规模**：约 89 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/auth.js`、`menu-master/backend/app/service/projectMember.js`、`menu-master/backend/app/service/role.js`、`menu-master/backend/app/service/user.js`

### `subapp_registry.js`

- **路径**：`menu-master/backend/app/model/subapp_registry.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `subapp_registry`（Egg 按文件名自动加载）。
- **规模**：约 64 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/backend/app/service/menu.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
