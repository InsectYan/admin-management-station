# menu-master/frontend/src/services

> 知识库索引。源码路径：`menu-master/frontend/src/services/`

## 目录职责

业务服务目录。

上级索引：[menu-master/frontend/src](../src.md)

## 本目录文件

### `api.js`

- **路径**：`menu-master/frontend/src/services/api.js`
- **角色**：前端 API 封装
- **作用**：带 JWT 的 fetch 封装，401 清会话并跳登录。
- **规模**：约 38 行
- **引用了**：`menu-master/frontend/src/lib/amsAuth.js`
- **被引用**：`menu-master/frontend/src/services/authService.js`、`menu-master/frontend/src/services/llmService.js`、`menu-master/frontend/src/services/mediaService.js`、`menu-master/frontend/src/services/menuService.js`、`menu-master/frontend/src/services/userService.js`、`menu-master/frontend/src/views/ProjectMembersPage.vue`、`menu-master/frontend/src/views/RolesPage.vue`、`menu-master/frontend/src/views/UsersPage.vue`

### `authService.js`

- **路径**：`menu-master/frontend/src/services/authService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 authService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 102 行
- **导出**：`login`、`register`、`fetchMe`、`loginMfa`、`changePassword`、`fetchPasswordHint`、`setupMfa`、`confirmMfa`、`disableMfa`、`saveGithubToken`、`clearGithubToken`、`saveAliyunCredentials`、`clearAliyunCredentials`、`logout`
- **引用了**：`menu-master/frontend/src/services/api.js`
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`、`menu-master/frontend/src/main.js`、`menu-master/frontend/src/views/LoginPage.vue`、`menu-master/frontend/src/views/RegisterPage.vue`、`menu-master/frontend/src/views/SettingsPage.vue`

### `llmService.js`

- **路径**：`menu-master/frontend/src/services/llmService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 llmService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 7 行
- **导出**：`fetchLlmProfiles`
- **引用了**：`menu-master/frontend/src/services/api.js`
- **被引用**：`menu-master/frontend/src/components/LlmProfileSelector.vue`

### `mediaService.js`

- **路径**：`menu-master/frontend/src/services/mediaService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 mediaService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 7 行
- **导出**：`fetchMediaProfiles`
- **引用了**：`menu-master/frontend/src/services/api.js`
- **被引用**：`menu-master/frontend/src/components/MediaProfileSelector.vue`

### `menuService.js`

- **路径**：`menu-master/frontend/src/services/menuService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 menuService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 52 行
- **导出**：`fetchMenus`、`fetchRootMenus`、`clearMenuCache`、`createMenu`、`updateMenu`、`deleteMenu`
- **引用了**：`menu-master/frontend/src/services/api.js`
- **被引用**：`menu-master/frontend/src/composables/useMenus.js`

### `userService.js`

- **路径**：`menu-master/frontend/src/services/userService.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 userService.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 67 行
- **导出**：`fetchUsers`、`fetchUser`、`updateUser`、`resetUserPassword`、`disableUserMfa`、`fetchAuditLogs`、`fetchExecutions`、`fetchExecutionSkills`、`fetchExecution`
- **引用了**：`menu-master/frontend/src/services/api.js`
- **被引用**：`menu-master/frontend/src/views/AuditLogPage.vue`、`menu-master/frontend/src/views/UsersPage.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
