# project-sub/cartoon-sub/frontend/src/lib

> 知识库索引。源码路径：`project-sub/cartoon-sub/frontend/src/lib/`

## 目录职责

前端工具：登录令牌、权限、图集参考图、分页、提示词和区域加载。

上级索引：[project-sub/cartoon-sub/frontend/src](../src.md)

## 本目录文件

### `amsAuth.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/amsAuth.js`
- **角色**：源文件
- **作用**：读取主应用令牌，改写回环地址，未登录时跳转登录。
- **规模**：约 40 行
- **导出**：`rewriteLoopbackHost`、`consumeHandedToken`、`getAccessToken`、`redirectToLogin`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/AssetImageField.vue`、`project-sub/cartoon-sub/frontend/src/components/AssetThumb.vue`、`project-sub/cartoon-sub/frontend/src/components/LibraryGallery.vue`、`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`、`project-sub/cartoon-sub/frontend/src/main.js`、`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`

### `appAccess.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/appAccess.js`
- **角色**：源文件
- **作用**：读取当前用户在 AI 视频里的角色，判断能否制作。
- **规模**：约 83 行
- **导出**：`accessState`、`canMake`、`refreshAccess`
- **引用了**：`project-sub/cartoon-sub/frontend/src/lib/amsAuth.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/BatchPanel.vue`、`project-sub/cartoon-sub/frontend/src/components/CaptionBoard.vue`、`project-sub/cartoon-sub/frontend/src/components/CopyBlocks.vue`、`project-sub/cartoon-sub/frontend/src/components/ExportSpecs.vue`、`project-sub/cartoon-sub/frontend/src/components/MainLayout.vue`、`project-sub/cartoon-sub/frontend/src/components/ReviewBox.vue`、`project-sub/cartoon-sub/frontend/src/components/TypePanel.vue`、`project-sub/cartoon-sub/frontend/src/components/edit/ClipInspector.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ProjectDialogs.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ScriptChapterPane.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`、`project-sub/cartoon-sub/frontend/src/components/project/SnapshotPane.vue`、…共 27 项

### `autoRunMark.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/autoRunMark.js`
- **角色**：源文件
- **作用**：记下全自动和自动生成视频这一轮的进度标记。
- **规模**：约 60 行
- **导出**：`rememberAutoRun`、`autoRunMark`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`

### `contentTypes.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/contentTypes.js`
- **角色**：源文件
- **作用**：内容类型、是否绑定故事包、专题和面板开关。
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
- **作用**：让表格占满剩余高度，分页器留在底部。
- **规模**：约 127 行
- **导出**：`installFitTable`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/main.js`

### `formTips.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/formTips.js`
- **角色**：源文件
- **作用**：修脸、尾帧、视频高密度提示词和首尾帧高密度提示词开关的表单说明。
- **规模**：约 7 行
- **导出**：`TIP_FACE`、`TIP_TAIL`、`TIP_DENSE_VIDEO`、`TIP_DENSE_FRAME`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/PromptDraftForm.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ProjectDialogs.vue`、`project-sub/cartoon-sub/frontend/src/components/shot/ShotVideoText.vue`

### `framePrompt.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/framePrompt.js`
- **角色**：源文件
- **作用**：拼首尾帧提示词，去掉重复风格，并写参考图用法。
- **规模**：约 80 行
- **导出**：`framePromptText`、`hasPromptSet`、`stripEmbeddedStyle`、`collapseFrameStyle`、`withReferenceUse`、`referenceUseLine`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part4.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`、`project-sub/cartoon-sub/frontend/src/views/ProjectOverviewPage.vue`

### `galleryRefs.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/galleryRefs.js`
- **角色**：源文件
- **作用**：判断当前工作流是否应挂图集参考图，并计算生图参考图上限。
- **规模**：约 33 行
- **导出**：`imageSlots`、`takesImageGallery`、`takesVideoGallery`、`imageGalleryCap`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`

### `h3ImageSize.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/h3ImageSize.js`
- **角色**：源文件
- **作用**：MiniMax 生图分辨率选项。
- **规模**：约 31 行
- **导出**：`H3_IMAGE_SIZES`、`H3_IMAGE_FOLLOW`、`h3ImageSizeOptions`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`

### `liveWork.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/liveWork.js`
- **角色**：源文件
- **作用**：记录项目里正在跑的剧本、分镜、提示词和自动任务。
- **规模**：约 63 行
- **导出**：`liveWork`、`markLoop`、`loopAlive`、`rememberAuto`、`forgetAuto`、`storedAuto`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `markdown.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/markdown.js`
- **角色**：源文件
- **作用**：把可读文本渲染成 Markdown HTML。
- **规模**：约 86 行
- **导出**：`renderMarkdown`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/CartoonMarkdown.vue`

### `pager.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/pager.js`
- **角色**：源文件
- **作用**：表格分页的页大小和布局。
- **规模**：约 4 行
- **导出**：`PAGE_SIZES`、`DEFAULT_PAGE_SIZE`、`PAGER_LAYOUT`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/project/ScriptChapterPane.vue`、`project-sub/cartoon-sub/frontend/src/components/project/ShotBoardPane.vue`、`project-sub/cartoon-sub/frontend/src/components/workbench/PreviewPane.vue`、`project-sub/cartoon-sub/frontend/src/components/workbench/VoicePane.vue`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part1.js`、`project-sub/cartoon-sub/frontend/src/views/FullAutoPage.vue`、`project-sub/cartoon-sub/frontend/src/views/LibraryPage.vue`、`project-sub/cartoon-sub/frontend/src/views/OutputsPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ProjectOverviewPage.vue`、`project-sub/cartoon-sub/frontend/src/views/TrashPage.vue`、`project-sub/cartoon-sub/frontend/src/views/VoiceTrackPage.vue`

### `promptDuration.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/promptDuration.js`
- **角色**：源文件
- **作用**：从提示词时间轴算出覆盖时长，并限制视频秒数。
- **规模**：约 62 行
- **导出**：`fitDurationSec`、`promptCoveredMs`、`formatCoveredSeconds`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part3.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`、`project-sub/cartoon-sub/frontend/src/views/DirectorPage.vue`

### `sceneMaster.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/sceneMaster.js`
- **角色**：源文件
- **作用**：识别场景参考图备注，并给出默认勾选的图集文件名。
- **规模**：约 11 行
- **导出**：`isSceneMasterNote`、`defaultRefNames`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/director/DirectorPicturePick.vue`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part3.js`、`project-sub/cartoon-sub/frontend/src/views/DirectorPage.vue`

### `sceneSpace.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/sceneSpace.js`
- **角色**：源文件
- **作用**：场景外观文案：有图集用图集说明，否则用描述，最后用场景设定。
- **规模**：约 48 行
- **导出**：`assetLook`、`sceneSubmitText`、`assetSubmitText`、`scenePromptText`、`sceneSpaceText`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`

### `subappScope.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/subappScope.js`
- **角色**：源文件
- **作用**：独立运行时给 html 加上子应用作用域 class。
- **规模**：约 14 行
- **导出**：`SUBAPP_STANDALONE_HTML_CLASS`、`bindStandaloneScope`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/main.js`

### `taskStatus.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/taskStatus.js`
- **角色**：源文件
- **作用**：订阅 `GET /api/task-status`。有页面在等任务时才轮询，状态变化或任务完成后再通知页面刷新。
- **规模**：约 95 行
- **导出**：`peekTaskStatus`、`watchTaskStatus`、`projectWork`、`frameWorkOf`、`captionWorkOf`、`claimRunsOf`、`workStamp`
- **引用了**：`project-sub/cartoon-sub/frontend/src/services/apiConfig.js`
- **被引用**：`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part2.js`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part5.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/workbench/part2.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part2.js`、`project-sub/cartoon-sub/frontend/src/views/CaptionPage.vue`、`project-sub/cartoon-sub/frontend/src/views/DirectorPage.vue`、`project-sub/cartoon-sub/frontend/src/views/FullAutoPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ProjectEditPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ShotOutputsPage.vue`、`project-sub/cartoon-sub/frontend/src/components/CaptionBoard.vue`

### `taskKind.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/taskKind.js`
- **角色**：源文件
- **作用**：把生成任务种类显示成文生图、文生视频等名称。
- **规模**：约 29 行
- **导出**：`taskKindLabel`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/views/OutputsPage.vue`、`project-sub/cartoon-sub/frontend/src/views/ShotOutputsPage.vue`

### `useRegionLoad.js`

- **路径**：`project-sub/cartoon-sub/frontend/src/lib/useRegionLoad.js`
- **角色**：源文件
- **作用**：区域加载状态，有父级跟踪时交给父级。
- **规模**：约 24 行
- **导出**：`useRegionLoad`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/cartoon-sub/frontend/src/components/BatchPanel.vue`、`project-sub/cartoon-sub/frontend/src/components/CopyBlocks.vue`、`project-sub/cartoon-sub/frontend/src/components/ExportSpecs.vue`、`project-sub/cartoon-sub/frontend/src/components/RefModPacks.vue`、`project-sub/cartoon-sub/frontend/src/components/ReviewBox.vue`、`project-sub/cartoon-sub/frontend/src/components/TypePanel.vue`、`project-sub/cartoon-sub/frontend/src/composables/projectDetail/part1.js`、`project-sub/cartoon-sub/frontend/src/composables/shotGenerate/part1.js`、`project-sub/cartoon-sub/frontend/src/views/AgentPage.vue`、`project-sub/cartoon-sub/frontend/src/views/EnumDetailPage.vue`、`project-sub/cartoon-sub/frontend/src/views/EnumListPage.vue`、`project-sub/cartoon-sub/frontend/src/views/LibraryPage.vue`、…共 20 项

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
