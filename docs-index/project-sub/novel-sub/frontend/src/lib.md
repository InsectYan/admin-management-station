# project-sub/novel-sub/frontend/src/lib

> 知识库索引。源码路径：`project-sub/novel-sub/frontend/src/lib/`

## 目录职责

目录 project-sub/novel-sub/frontend/src/lib

上级索引：[project-sub/novel-sub/frontend/src](../src.md)

## 本目录文件

### `markdown.js`

- **路径**：`project-sub/novel-sub/frontend/src/lib/markdown.js`
- **角色**：源文件
- **作用**：源文件：markdown.js
- **规模**：约 42 行
- **导出**：`renderMarkdown`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/markdown/NovelMarkdown.vue`

### `publicHost.js`

- **路径**：`project-sub/novel-sub/frontend/src/lib/publicHost.js`
- **角色**：源文件
- **作用**：公网访问时把 localhost / 127.0.0.1 换成当前页面 hostname（端口保留）。 | /
- **规模**：约 23 行
- **导出**：`coverImageSrc`、`rewriteLoopbackHost`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/components/novel/CoverGenerateField.vue`、`project-sub/novel-sub/frontend/src/components/novel/NovelDetailDrawer.vue`、`project-sub/novel-sub/frontend/src/components/novel/create/StepBasicInfo.vue`、`project-sub/novel-sub/frontend/src/components/novel/detail/NovelDetailShell.vue`、`project-sub/novel-sub/frontend/src/services/apiConfig.js`、`project-sub/novel-sub/frontend/src/views/NovelListPage.vue`

### `qiankunStyleKeeper.js`

- **路径**：`project-sub/novel-sub/frontend/src/lib/qiankunStyleKeeper.js`
- **角色**：源文件
- **作用**：Vite + qiankun experimentalStyleIsolation： | 1. 首次 mount 注入的 style/link 会在 unmount 时被摘掉；二次 mount 不会重跑 CSS import。 | 2. Docker 下各应用 Vite id 都是 `/app/src/...`，后一个子应用会按同一 data-vite-de
- **规模**：约 150 行
- **导出**：`AMS_STYLE_NS`、`createQiankunStyleKeeper`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/main.js`

### `subappScope.js`

- **路径**：`project-sub/novel-sub/frontend/src/lib/subappScope.js`
- **角色**：源文件
- **作用**：子应用样式作用域：独立 dev 时标记 html；嵌入态依赖 #subapp-container 高度链。 | /
- **规模**：约 28 行
- **导出**：`SUBAPP_ROOT_CLASS`、`SUBAPP_STANDALONE_HTML_CLASS`、`isEmbeddedMode`、`bindStandaloneScope`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/frontend/src/App.vue`、`project-sub/novel-sub/frontend/src/main.js`

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
