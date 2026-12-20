# project-sub/cartoon-sub/frontend/src/lib

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/lib/`

## 目录职责

目录 project-sub/cartoon-sub/frontend/src/lib

上级索引：[project-sub/cartoon-sub/frontend/src](../src.md)

## 本目录文件

### `amsAuth.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/amsAuth.js`
- **角色**：源文件
- **作用**：源文件：amsAuth.js
- **规模**：约 40 行
- **导出**：`rewriteLoopbackHost`、`consumeHandedToken`、`getAccessToken`、`redirectToLogin`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/AssetImageField.vue`、`project-sub/cartoon-sub/frontend/src/components/AssetThumb.vue`、`project-sub/cartoon-sub/frontend/src/components/LibraryGallery.vue`、`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/main.js`、`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`

### `appAccess.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`
- **角色**：源文件
- **作用**：源文件：appAccess.js
- **规模**：约 83 行
- **导出**：`accessState`、`canMake`、`refreshAccess`
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/amsAuth.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/BatchPanel.vue`、`project-sub/cartoon-sub/frontend/src/components/CaptionBoard.vue`、`project-sub/cartoon-sub/frontend/src/components/CopyBlocks.vue`、`project-sub/cartoon-sub/frontend/src/components/ExportSpecs.vue`、`project-sub/cartoon-sub/frontend/src/components/MainLayout.vue`、`project-sub/cartoon-sub/frontend/src/components/ReviewBox.vue`、`project-sub/cartoon-sub/frontend/src/components/TypePanel.vue`、`project-sub/cartoon-sub/frontend/src/components/edit/ClipInspector.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ProjectDialogs.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ScriptChapterPane.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`、`project-sub/cartoon-sub/frontend/src/components/project/SnapshotPane.vue`、…共 27 项

### `autoRunMark.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/autoRunMark.js`
- **角色**：源文件
- **作用**：源文件：autoRunMark.js
- **规模**：约 60 行
- **导出**：`rememberAutoRun`、`autoRunMark`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`

### `contentTypes.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/contentTypes.js`
- **角色**：源文件
- **作用**：源文件：contentTypes.js
- **规模**：约 59 行
- **导出**：`CONTENT_TYPES`、`typeOf`、`isLocalType`、`isOptionalType`、`supportsAv`、`TOPIC_OPTIONS`、`topicsOfProject`、`hasPanel`、`typeLabel`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part2.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part1.js`、`project-sub/cartoon-sub/frontend/src/views/AgentPage.vue`、`project-sub/cartoon-sub/frontend/src/views/PipelinePage.vue`、`project-sub/cartoon-sub/frontend/src/views/ProjectDetailPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ProjectListPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ProjectOverviewPage.vue`、`project-sub/cartoon-sub/frontend/src/views/RulePage.vue`、`project-sub/cartoon-sub/frontend/src/views/TemplateListPage.vue`

### `dataPulse.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/dataPulse.js`
- **角色**：源文件
- **作用**：与后端 app/lib/dataPulse.js 的种类一致。同一种连续成功合并成一次刷新。
- **规模**：约 41 行
- **导出**：`DATA_KINDS`、`createPulseGate`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part2.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part2.js`

### `fitTable.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/fitTable.js`
- **角色**：源文件
- **作用**：源文件：fitTable.js
- **规模**：约 127 行
- **导出**：`installFitTable`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/main.js`

### `formTips.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/formTips.js`
- **角色**：源文件
- **作用**：源文件：formTips.js
- **规模**：约 4 行
- **导出**：`TIP_FACE`、`TIP_TAIL`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/project/ProjectDialogs.vue`、`project-sub/cartoon-sub/frontend/src/components/shot/ShotVideoText.vue`

### `framePrompt.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/framePrompt.js`
- **角色**：源文件
- **作用**：源文件：framePrompt.js
- **规模**：约 80 行
- **导出**：`framePromptText`、`hasPromptSet`、`stripEmbeddedStyle`、`collapseFrameStyle`、`withReferenceUse`、`referenceUseLine`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part4.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`、`project-sub/cartoon-sub/frontend/src/views/ProjectOverviewPage.vue`

### `h3ImageSize.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/h3ImageSize.js`
- **角色**：源文件
- **作用**：源文件：h3ImageSize.js
- **规模**：约 31 行
- **导出**：`H3_IMAGE_SIZES`、`H3_IMAGE_FOLLOW`、`h3ImageSizeOptions`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`

### `liveWork.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/liveWork.js`
- **角色**：源文件
- **作用**：源文件：liveWork.js
- **规模**：约 63 行
- **导出**：`liveWork`、`markLoop`、`loopAlive`、`rememberAuto`、`forgetAuto`、`storedAuto`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `markdown.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/markdown.js`
- **角色**：源文件
- **作用**：源文件：markdown.js
- **规模**：约 86 行
- **导出**：`renderMarkdown`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/CartoonMarkdown.vue`

### `pager.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/pager.js`
- **角色**：源文件
- **作用**：源文件：pager.js
- **规模**：约 4 行
- **导出**：`PAGE_SIZES`、`DEFAULT_PAGE_SIZE`、`PAGER_LAYOUT`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/project/ScriptChapterPane.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`、`project-sub/cartoon-sub/frontend/src/components/workbench/PreviewPane.vue`、`project-sub/cartoon-sub/frontend/src/components/workbench/VoicePane.vue`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part1.js`、`project-sub/cartoon-sub/frontend/src/views/FullAutoPage.vue`、`project-sub/cartoon-sub/frontend/src/views/LibraryPage.vue`、`project-sub/cartoon-sub/frontend/src/views/OutputsPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ProjectOverviewPage.vue`、`project-sub/cartoon-sub/frontend/src/views/TrashPage.vue`、`project-sub/cartoon-sub/frontend/src/views/VoiceTrackPage.vue`

### `promptDuration.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/promptDuration.js`
- **角色**：源文件
- **作用**：源文件：promptDuration.js
- **规模**：约 62 行
- **导出**：`fitDurationSec`、`promptCoveredMs`、`formatCoveredSeconds`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`、`project-sub/cartoon-sub/frontend/src/views/DirectorPage.vue`

### `sceneMaster.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/sceneMaster.js`
- **角色**：源文件
- **作用**：源文件：sceneMaster.js
- **规模**：约 11 行
- **导出**：`isSceneMasterNote`、`defaultRefNames`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/director/DirectorPicturePick.vue`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`、`project-sub/cartoon-sub/frontend/src/views/DirectorPage.vue`

### `sceneSpace.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/sceneSpace.js`
- **角色**：源文件
- **作用**：源文件：sceneSpace.js
- **规模**：约 48 行
- **导出**：`assetLook`、`sceneSubmitText`、`assetSubmitText`、`scenePromptText`、`sceneSpaceText`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`

### `subappScope.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/subappScope.js`
- **角色**：源文件
- **作用**：源文件：subappScope.js
- **规模**：约 14 行
- **导出**：`SUBAPP_STANDALONE_HTML_CLASS`、`bindStandaloneScope`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/main.js`

### `taskKind.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/taskKind.js`
- **角色**：源文件
- **作用**：源文件：taskKind.js
- **规模**：约 29 行
- **导出**：`taskKindLabel`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/OutputsPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ShotOutputsPage.vue`

### `useRegionLoad.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/useRegionLoad.js`
- **角色**：源文件
- **作用**：源文件：useRegionLoad.js
- **规模**：约 24 行
- **导出**：`useRegionLoad`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/BatchPanel.vue`、`project-sub/cartoon-sub/frontend/src/components/CopyBlocks.vue`、`project-sub/cartoon-sub/frontend/src/components/ExportSpecs.vue`、`project-sub/cartoon-sub/frontend/src/components/RefModPacks.vue`、`project-sub/cartoon-sub/frontend/src/components/ReviewBox.vue`、`project-sub/cartoon-sub/frontend/src/components/TypePanel.vue`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/views/AgentPage.vue`、`project-sub/cartoon-sub/frontend/src/views/EnumDetailPage.vue`、`project-sub/cartoon-sub/frontend/src/views/EnumListPage.vue`、`project-sub/cartoon-sub/frontend/src/views/LibraryPage.vue`、…共 20 项

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
