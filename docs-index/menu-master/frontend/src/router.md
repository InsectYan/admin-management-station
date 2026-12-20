# menu-master/frontend/src/router

> 知识库索引。源码路径：`menu-master/frontend/src/router/`

## 目录职责

目录 menu-master/frontend/src/router

上级索引：[menu-master/frontend/src](../src.md)

## 本目录文件

### `index.js`

- **路径**：`menu-master/frontend/src/router/index.js`
- **角色**：源文件
- **作用**：登录注册、用户/角色/审计/设置/成员页；/media/* 交给 Qiankun 容器；旧路径重定向。
- **规模**：约 63 行
- **路由/路径**：`/login`、`/register`、`/`、`users`、`roles`、`audit`、`settings`、`members`、`media/video/:pathMatch(.*)*`、`media/narrative/:pathMatch(.*)*`、`media/:pathMatch(.*)*`、`/video/:pathMatch(.*)*`、`/narrative/:pathMatch(.*)*`、`/ops/:pathMatch(.*)*`、`/:pathMatch(.*)*`
- **引用了**：`menu-master/frontend/src/components/MainLayout.vue`、`menu-master/frontend/src/components/SubAppContainer.vue`、`menu-master/frontend/src/components/HomeWelcome.vue`、`menu-master/frontend/src/lib/amsAuth.js`、`menu-master/frontend/src/views/LoginPage.vue`、`menu-master/frontend/src/views/RegisterPage.vue`、`menu-master/frontend/src/views/UsersPage.vue`、`menu-master/frontend/src/views/RolesPage.vue`、`menu-master/frontend/src/views/AuditLogPage.vue`、`menu-master/frontend/src/views/SettingsPage.vue`、`menu-master/frontend/src/views/ProjectMembersPage.vue`
- **被引用**：`menu-master/frontend/src/main.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
