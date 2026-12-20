# menu-master/frontend/src/components

> 知识库索引。源码路径：`menu-master/frontend/src/components/`

## 目录职责

主应用布局与侧栏组件。

上级索引：[menu-master/frontend/src](../src.md)

## 本目录文件

### `AppSider.vue`

- **路径**：`menu-master/frontend/src/components/AppSider.vue`
- **角色**：前端组件
- **作用**：品牌、折叠、LLM/多模态选择器、动态菜单、登录态。
- **规模**：约 267 行
- **引用了**：`menu-master/frontend/src/qiankun/config.js`、`menu-master/frontend/src/composables/useNavCollapse.js`、`menu-master/frontend/src/lib/amsAuth.js`、`menu-master/frontend/src/services/authService.js`、`menu-master/frontend/src/components/LlmProfileSelector.vue`、`menu-master/frontend/src/components/MediaProfileSelector.vue`、`menu-master/frontend/src/components/AppVineDecor.vue`
- **被引用**：`menu-master/frontend/src/components/MainLayout.vue`

### `AppVineDecor.vue`

- **路径**：`menu-master/frontend/src/components/AppVineDecor.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 AppVineDecor。
- **规模**：约 98 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`

### `HomeWelcome.vue`

- **路径**：`menu-master/frontend/src/components/HomeWelcome.vue`
- **角色**：前端组件
- **作用**：主应用首页：根菜单就绪后跳到第一个启用菜单；若没有可用菜单则提示去配置 menu_items。
- **规模**：约 45 行
- **引用了**：`menu-master/frontend/src/qiankun/config.js`
- **被引用**：`menu-master/frontend/src/router/index.js`

### `LlmProfileSelector.vue`

- **路径**：`menu-master/frontend/src/components/LlmProfileSelector.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 LlmProfileSelector。
- **规模**：约 218 行
- **引用了**：`menu-master/frontend/src/services/llmService.js`、`menu-master/frontend/src/composables/useLlmProfile.js`、`menu-master/frontend/src/composables/useLlmMaxTokens.js`
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`

### `MainLayout.vue`

- **路径**：`menu-master/frontend/src/components/MainLayout.vue`
- **角色**：前端组件
- **作用**：侧栏 + 内容区；根菜单就绪后 registerSubApps。
- **规模**：约 32 行
- **引用了**：`menu-master/frontend/src/components/AppSider.vue`、`menu-master/frontend/src/composables/useMenus.js`、`menu-master/frontend/src/qiankun/registerApps.js`
- **被引用**：`menu-master/frontend/src/router/index.js`

### `MediaProfileSelector.vue`

- **路径**：`menu-master/frontend/src/components/MediaProfileSelector.vue`
- **角色**：前端组件
- **作用**：可复用界面组件 MediaProfileSelector。
- **规模**：约 215 行
- **引用了**：`menu-master/frontend/src/services/mediaService.js`、`menu-master/frontend/src/composables/useMediaProfile.js`
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`

### `SubAppContainer.vue`

- **路径**：`menu-master/frontend/src/components/SubAppContainer.vue`
- **角色**：前端组件
- **作用**：Qiankun 挂载点 #subapp-container。
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/router/index.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
