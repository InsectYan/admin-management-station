# project-sub/cartoon-sub/frontend/src/services

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/services/`

## 目录职责

业务服务目录。

上级索引：[project-sub/cartoon-sub/frontend/src](../src.md)

## 本目录文件

### `apiConfig.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`
- **角色**：前端 API 封装
- **作用**：前端请求封装 apiConfig.js，经 apiConfig/api.js 访问本应用 BFF。
- **规模**：约 88 行
- **导出**：`resolveApiBase`、`isQiankunEmbedded`、`api`、`request`
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/amsAuth.js`、`project-sub/cartoon-sub/frontend/src/utils/llmProfileSession.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/AssetImageField.vue`、`project-sub/cartoon-sub/frontend/src/components/AssetThumb.vue`、`project-sub/cartoon-sub/frontend/src/components/BatchPanel.vue`、`project-sub/cartoon-sub/frontend/src/components/CaptionBoard.vue`、`project-sub/cartoon-sub/frontend/src/components/CharacterVoiceField.vue`、`project-sub/cartoon-sub/frontend/src/components/CopyBlocks.vue`、`project-sub/cartoon-sub/frontend/src/components/ExportSpecs.vue`、`project-sub/cartoon-sub/frontend/src/components/LibraryGallery.vue`、`project-sub/cartoon-sub/frontend/src/components/MainLayout.vue`、`project-sub/cartoon-sub/frontend/src/components/PromptDraftForm.vue`、`project-sub/cartoon-sub/frontend/src/components/PromptTracePanel.vue`、`project-sub/cartoon-sub/frontend/src/components/ReelBoard.vue`、…共 50 项

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
