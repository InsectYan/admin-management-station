# menu-master/frontend/src/composables

> 知识库索引。源码路径：`menu-master/frontend/src/composables/`

## 目录职责

目录 menu-master/frontend/src/composables

上级索引：[menu-master/frontend/src](../src.md)

## 本目录文件

### `useLlmMaxTokens.js`

- **路径**：`menu-master/frontend/src/composables/useLlmMaxTokens.js`
- **角色**：组合式函数
- **作用**：sessionStorage 键名 — 与子应用 llmProfileSession 保持一致
- **规模**：约 44 行
- **导出**：`LLM_MAX_TOKENS_KEY`、`LLM_MAX_TOKEN_OPTIONS_K`、`tokensFromK`、`formatTokenLabel`、`parseStoredMaxTokens`、`readLlmMaxTokens`、`writeLlmMaxTokens`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/components/LlmProfileSelector.vue`

### `useLlmProfile.js`

- **路径**：`menu-master/frontend/src/composables/useLlmProfile.js`
- **角色**：组合式函数
- **作用**：sessionStorage 键名 — 与子应用 utils/llmProfileSession.js 保持一致
- **规模**：约 66 行
- **导出**：`LLM_PROFILE_ID_KEY`、`LLM_PROFILE_BY_MENU_KEY`、`readLlmProfileId`、`writeLlmProfileId`、`syncProfileForMenuChange`、`persistProfileForMenu`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/components/LlmProfileSelector.vue`

### `useMediaProfile.js`

- **路径**：`menu-master/frontend/src/composables/useMediaProfile.js`
- **角色**：组合式函数
- **作用**：sessionStorage 键名 — 与子应用 utils/mediaProfileSession.js 保持一致
- **规模**：约 62 行
- **导出**：`MEDIA_PROFILE_ID_KEY`、`MEDIA_PROFILE_BY_MENU_KEY`、`readMediaProfileId`、`writeMediaProfileId`、`syncMediaProfileForMenuChange`、`persistMediaProfileForMenu`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/components/MediaProfileSelector.vue`

### `useMenus.js`

- **路径**：`menu-master/frontend/src/composables/useMenus.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useMenus.js。
- **规模**：约 28 行
- **导出**：`useMenus`
- **引用了**：`menu-master/frontend/src/services/menuService.js`
- **被引用**：`menu-master/frontend/src/components/MainLayout.vue`

### `useNavCollapse.js`

- **路径**：`menu-master/frontend/src/composables/useNavCollapse.js`
- **角色**：组合式函数
- **作用**：前端组合式逻辑 useNavCollapse.js。
- **规模**：约 32 行
- **导出**：`useNavCollapse`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`menu-master/frontend/src/components/AppSider.vue`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
