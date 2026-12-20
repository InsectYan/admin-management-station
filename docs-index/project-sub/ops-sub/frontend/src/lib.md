# project-sub/ops-sub/frontend/src/lib

> 知识库索引。源码路径：`project-sub/ops-sub/frontend/src/lib/`

## 目录职责

目录 project-sub/ops-sub/frontend/src/lib

上级索引：[project-sub/ops-sub/frontend/src](../src.md)

## 本目录文件

### `amsAuth.js`

- **路径**：`project-sub/ops-sub/frontend/src/lib/amsAuth.js`
- **角色**：源文件
- **作用**：源文件：amsAuth.js
- **规模**：约 69 行
- **导出**：`TOKEN_KEY`、`USER_KEY`、`consumeHandedToken`、`getAccessToken`、`getCachedUser`、`clearSession`、`loginUrl`、`redirectToLogin`
- **引用了**：`project-sub/ops-sub/frontend/src/lib/publicHost.js`
- **被引用**：`project-sub/ops-sub/frontend/src/components/NavMenu.vue`、`project-sub/ops-sub/frontend/src/main.js`、`project-sub/ops-sub/frontend/src/router/index.js`、`project-sub/ops-sub/frontend/src/services/apiConfig.js`、`project-sub/ops-sub/frontend/src/services/opsDeployService.js`、`project-sub/ops-sub/frontend/src/services/opsService.js`

### `publicHost.js`

- **路径**：`project-sub/ops-sub/frontend/src/lib/publicHost.js`
- **角色**：源文件
- **作用**：公网访问时把 localhost / 127.0.0.1 换成当前页面 hostname（端口保留）。 | /
- **规模**：约 19 行
- **导出**：`rewriteLoopbackHost`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/lib/amsAuth.js`、`project-sub/ops-sub/frontend/src/services/apiConfig.js`

### `qiankunStyleKeeper.js`

- **路径**：`project-sub/ops-sub/frontend/src/lib/qiankunStyleKeeper.js`
- **角色**：源文件
- **作用**：Vite + qiankun experimentalStyleIsolation： | 1. 首次 mount 注入的 style/link 会在 unmount 时被摘掉；二次 mount 不会重跑 CSS import。 | 2. Docker 下各应用 Vite id 都是 `/app/src/...`，后一个子应用会按同一 data-vite-de
- **规模**：约 150 行
- **导出**：`AMS_STYLE_NS`、`createQiankunStyleKeeper`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/main.js`

### `subappScope.js`

- **路径**：`project-sub/ops-sub/frontend/src/lib/subappScope.js`
- **角色**：源文件
- **作用**：子应用样式作用域：独立 dev 时标记 html；嵌入态依赖 #subapp-container 高度链。 | /
- **规模**：约 28 行
- **导出**：`SUBAPP_ROOT_CLASS`、`SUBAPP_STANDALONE_HTML_CLASS`、`isEmbeddedMode`、`bindStandaloneScope`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/ops-sub/frontend/src/App.vue`、`project-sub/ops-sub/frontend/src/main.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
