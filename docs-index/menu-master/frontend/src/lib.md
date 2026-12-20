# menu-master/frontend/src/lib

> 知识库索引。源码路径：`menu-master/frontend/src/lib/`

## 目录职责

目录 menu-master/frontend/src/lib

上级索引：[menu-master/frontend/src](../src.md)

## 本目录文件

### `amsAuth.js`

- **路径**：`menu-master/frontend/src/lib/amsAuth.js`
- **角色**：源文件
- **作用**：localStorage token/用户、管理员判断、登录跳转。
- **规模**：约 51 行
- **导出**：`TOKEN_KEY`、`USER_KEY`、`getAccessToken`、`getCachedUser`、`setSession`、`clearSession`、`isSuperAdmin`、`isAdmin`、`loginPath`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`、`menu-master/frontend/src/main.js`、`menu-master/frontend/src/router/index.js`、`menu-master/frontend/src/services/api.js`、`menu-master/frontend/src/views/LoginPage.vue`、`menu-master/frontend/src/views/SettingsPage.vue`

### `publicHost.js`

- **路径**：`menu-master/frontend/src/lib/publicHost.js`
- **角色**：源文件
- **作用**：公网访问时把 localhost 换成当前 hostname。
- **规模**：约 21 行
- **导出**：`rewriteLoopbackHost`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/qiankun/config.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
