<template>
  <div v-if="!project" class="cartoon-workbench cartoon-workbench--boot">
    <LoadMask :loading="entryLoading" />
    <p v-if="error && !entryLoading" class="cartoon-module__hint is-error">{{ error }}</p>
  </div>
  <div v-else class="cartoon-workbench" :class="{ 'is-live-wide': liveWide }">
    <aside class="cartoon-workbench__nav">
      <el-button link type="primary" @click="router.push(`/projects/${projectId}`)">← 返回项目</el-button>
      <h1>{{ project.name }}</h1>
      <button
        v-for="item in nodes"
        :key="item.id"
        type="button"
        class="cartoon-workbench__node"
        :class="{ 'is-active': node === item.id }"
        @click="selectNode(item.id)"
      >
        <i class="cartoon-workbench__dot" :class="`is-${nodeMark(item.id)}`" />
        {{ item.title }}
      </button>
    </aside>
    <RegionLoad class="cartoon-workbench__main" :loading="entryLoading || voiceLoading">
      <div class="cartoon-pipeline-bar cartoon-local-bar">
        <button type="button" class="cartoon-local-bar__queue" @click="openLocalQueue">{{ localQueueText }}</button>
        <el-button size="small" type="danger" plain :disabled="!liveItems.length || stoppingAll" @click="stopAllWork">停止全部</el-button>
      </div>
      <section v-if="customNodes.length || episode?.warning" class="cartoon-module cartoon-workbench__note">
        <h3 class="cartoon-module__title">专项检查</h3>
        <p v-if="episode?.warning" class="cartoon-module__hint is-warning">{{ episode.warning }}</p>
        <div class="cartoon-toolbar">
          <el-button v-for="item in customNodes" :key="item.node_key" @click="runCustom(item)">运行{{ item.title }}</el-button>
        </div>
      </section>
      <ProjectDetailPage v-if="scriptStep" :key="projectId" :forced-step="scriptStep" :nav-target="navTarget" :launch-shot-id="launchShotId" :pipeline-running="pipelineRunning" :pipeline-run="pipeline" :stop-all-token="stopAllToken" :live-stop="liveStop" @saved="load(false)" />
      <DirectorPage v-else-if="node === 'director'" :stop-all-token="stopAllToken" />
      <FullAutoPage v-else-if="node === 'pipeline'" />
      <section v-else-if="node === 'assets'" class="cartoon-module cartoon-asset-page">
        <div class="cartoon-asset-head">
          <h3 class="cartoon-module__title">资产</h3>
          <div class="cartoon-asset-head__actions">
            <el-button-group>
              <el-button type="primary" plain @click="startAssetProfiles">生成资产描述</el-button>
              <el-button type="danger" plain :disabled="!profilesLive" @click="stopAssetProfiles">停止</el-button>
            </el-button-group>
            <el-button-group>
              <el-button type="primary" plain :disabled="!scriptImport" @click="openAssetGenerate(false)">自动生成</el-button>
              <el-button type="primary" plain :disabled="!scriptImport" @click="openAssetGenerate(true)">重置</el-button>
              <el-button type="danger" plain :disabled="!assetsLive" @click="stopAssetPictures">停止</el-button>
            </el-button-group>
            <el-button type="primary" @click="openAssetCreate">新增</el-button>
            <el-button type="danger" plain :disabled="!assets.length" @click="clearAssets">一键清除</el-button>
          </div>
        </div>
        <p class="cartoon-module__hint">自动生成只补还没有参考图的人物和场景。人物出面部特写和全身全景两张，场景出一张全景，都写入 RefMod，说明分别是【人脸、面部细节参考图】【全景人像参考图】【场景参考图】。重置会重画这一章的全部参考图并覆盖 RefMod。全流程不会重画已有图。点一行打开编辑。</p>
        <el-tabs v-model="assetTab" class="cartoon-asset-tabs">
          <el-tab-pane label="资产清单" name="list">
        <el-empty v-if="!assets.length" description="还没有资产" />
        <el-table v-else :data="assets" size="small" highlight-current-row class="cartoon-asset-table" @row-click="openAssetEdit">
          <el-table-column label="类型" width="80" fixed="left">
            <template #default="{ row }">{{ assetKind(row.kind) }}</template>
          </el-table-column>
          <el-table-column prop="name" label="名称" width="140" />
          <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />
          <el-table-column prop="consistency_note" label="设定说明" min-width="220" show-overflow-tooltip />
          <el-table-column prop="character_id" label="人物编号" width="120" />
          <el-table-column prop="scene_type" label="场景类型" width="100" />
          <el-table-column prop="angle_paths" label="多角度" min-width="140" />
          <el-table-column prop="prop_category" label="道具分类" width="100" />
          <el-table-column prop="voice_lang" label="语种" width="80" />
          <el-table-column prop="speaker_name" label="发音人" width="100" />
          <el-table-column label="三视图" min-width="160">
            <template #default="{ row }">{{ [ row.front_path, row.side_path, row.back_path ].filter(Boolean).join(' / ') }}</template>
          </el-table-column>
          <el-table-column label="参考图" width="88">
            <template #default="{ row }"><span @click.stop><AssetThumb :path="row.reference_path" /></span></template>
          </el-table-column>
          <el-table-column label="音色" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">{{ voiceLabel(row.voice_key) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">{{ row.disabled ? '已停用' : '使用中' }}</template>
          </el-table-column>
          <el-table-column label="" width="120">
            <template #default="{ row }">
              <el-button v-if="!row.disabled" link type="danger" @click.stop="disableAsset(row)">停用</el-button>
              <el-button link type="danger" @click.stop="removeAsset(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <p v-if="staleShots.length" class="cartoon-module__hint is-warning">资产已更新，这些镜头已经出过画面，不会自动重跑：{{ staleShots.map(item => item.shot_code || item.id).join('、') }}</p>
          </el-tab-pane>
          <el-tab-pane label="镜头绑定" name="bind">
        <div class="cartoon-toolbar">
          <el-input v-model="sharedAssetId" placeholder="共享资产编号" style="width: 180px" />
          <el-button @click="linkShared">引用共享资产</el-button>
          <el-button @click="matchAssets">同名匹配</el-button>
          <el-button @click="suggestAssets">请技能建议</el-button>
          <el-button type="primary" :disabled="!assetSuggestions.length" @click="applyAssets">写入绑定</el-button>
        </div>
        <el-table :data="bindingRows" size="small">
          <el-table-column prop="shot_code" label="镜头" width="120" fixed="left" />
          <el-table-column prop="asset_name" label="资产名称" width="160" />
          <el-table-column prop="asset_kind" label="类型" width="90" />
          <el-table-column prop="reason" label="原因" />
        </el-table>
        <el-table v-if="suggestionRows.length" :data="suggestionRows" size="small">
          <el-table-column prop="shot_code" label="镜头" width="120" fixed="left" />
          <el-table-column prop="asset_name" label="资产名称" width="160" />
          <el-table-column prop="reason" label="原因" />
        </el-table>
          </el-tab-pane>
        </el-tabs>
        <el-drawer v-model="assetDrawerOpen" :title="editingAssetId ? '编辑资产' : '新增资产'" size="640px" append-to-body>
        <RegionLoad pane>
        <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="editingAssetId ? saveAsset() : createAsset()">
          <div class="cartoon-entry-grid">
            <el-form-item label="名称"><el-input v-model="assetForm.name" /></el-form-item>
            <el-form-item label="类型">
              <el-select v-model="assetForm.kind" style="width: 100%">
                <el-option label="角色" value="character" />
                <el-option label="场景" value="scene" />
                <el-option label="道具" value="prop" />
                <el-option label="配音" value="voice" />
                <el-option label="背景音乐" value="bgm" />
                <el-option label="音效" value="sfx" />
                <el-option label="字幕样式" value="subtitle_style" />
                <el-option label="转场" value="transition" />
              </el-select>
            </el-form-item>
            <el-form-item class="is-wide" label="描述">
              <el-input v-model="assetForm.description" type="textarea" :rows="6" placeholder="这段文字就是生图提示词" />
              <p v-if="[ 'character', 'scene', 'prop' ].includes(assetForm.kind)" class="cartoon-module__hint">描述按项目画风生成，不写多视角。人物会另出两张：面部特写【人脸、面部细节参考图】、全身全景【全景人像参考图】。场景只出一张全景【场景参考图】，画面里不出现人物。</p>
            </el-form-item>
            <template v-if="assetForm.kind === 'character'">
              <p class="cartoon-entry-label">角色</p>
              <el-form-item v-if="editingAssetId" label="人物编号"><el-input v-model="assetForm.character_id" /></el-form-item>
              <el-form-item label="一致性备注"><el-input v-model="assetForm.consistency_note" /></el-form-item>
              <el-form-item label="正面图"><AssetImageField v-model="assetForm.front_path" :project-id="projectId" /></el-form-item>
              <el-form-item label="侧面图"><AssetImageField v-model="assetForm.side_path" :project-id="projectId" /></el-form-item>
              <el-form-item label="背面图"><AssetImageField v-model="assetForm.back_path" :project-id="projectId" /></el-form-item>
              <el-form-item class="is-wide" label="参考图">
                <AssetImageField v-model="assetForm.reference_path" :project-id="projectId" />
              </el-form-item>
              <el-form-item class="is-wide" label="音色">
                <CharacterVoiceField v-model="assetForm.voice_key" />
              </el-form-item>
              <el-form-item label="表情"><el-input v-model="assetForm.expression_note" /></el-form-item>
              <el-form-item label="服装"><el-input v-model="assetForm.costume_note" /></el-form-item>
              <el-form-item class="is-wide" label="LoRA 引用"><el-input v-model="assetForm.lora_ref" /></el-form-item>
            </template>
            <template v-else-if="assetForm.kind === 'scene'">
              <p class="cartoon-entry-label">场景</p>
              <el-form-item class="is-wide" label="设定说明">
                <el-input v-model="assetForm.consistency_note" type="textarea" :rows="3" />
              </el-form-item>
              <el-form-item label="场景类型">
                <el-select v-model="assetForm.scene_type" placeholder="选择类型" style="width: 100%">
                  <el-option v-for="item in sceneTypes" :key="item" :label="item" :value="item" />
                </el-select>
              </el-form-item>
              <el-form-item class="is-wide" label="参考图">
                <AssetImageField v-model="assetForm.reference_path" :project-id="projectId" />
              </el-form-item>
            </template>
            <template v-else-if="assetForm.kind === 'prop'">
              <p class="cartoon-entry-label">道具</p>
              <el-form-item label="道具分类">
                <el-select v-model="assetForm.prop_category" placeholder="选择分类" style="width: 100%">
                  <el-option v-for="item in propCategories" :key="item" :label="item" :value="item" />
                </el-select>
              </el-form-item>
            </template>
            <template v-else-if="assetForm.kind === 'voice'">
              <p class="cartoon-entry-label">配音</p>
              <el-form-item label="音色标识"><el-input v-model="assetForm.voice_key" /></el-form-item>
              <el-form-item label="语速"><el-input v-model="assetForm.speech_rate" /></el-form-item>
              <el-form-item label="情绪"><el-input v-model="assetForm.emotion" /></el-form-item>
              <el-form-item label="语种"><el-input v-model="assetForm.voice_lang" /></el-form-item>
              <el-form-item label="发音人"><el-input v-model="assetForm.speaker_name" /></el-form-item>
            </template>
            <template v-else-if="assetForm.kind === 'bgm' || assetForm.kind === 'sfx'">
              <el-form-item class="is-wide" label="文件路径"><el-input v-model="assetForm.reference_path" /></el-form-item>
            </template>
          </div>
          <el-form-item v-if="[ 'character', 'scene', 'prop' ].includes(assetForm.kind)" class="is-wide" label="RefMod 图集">
            <RefModPacks
              ref="refmodEditor"
              variant="editor"
              :project-id="projectId"
              :asset-id="editingAssetId"
              :asset-name="assetForm.name"
              :asset-kind="assetForm.kind"
            />
          </el-form-item>
        </el-form>
        </RegionLoad>
        <template #footer>
          <div class="cartoon-drawer-footer__actions">
            <el-button
              v-if="[ 'character', 'scene', 'prop' ].includes(assetForm.kind)"
              :disabled="!canMake() || !assetForm.name.trim()"
              :loading="describing"
              @click="describeAsset"
            >生成描述</el-button>
            <el-button v-if="!editingAssetId" type="primary" :disabled="!canMake()" @click="createAsset">创建</el-button>
            <el-button v-else type="primary" :disabled="!canMake()" @click="saveAsset">保存</el-button>
          </div>
        </template>
        </el-drawer>
      </section>
      <section v-else-if="node === 'voice'" class="cartoon-module cartoon-voice-page">
        <div class="cartoon-asset-head">
          <h3 class="cartoon-module__title cartoon-voice-switch">
            <button type="button" :class="{ 'is-on': voiceMode === 'dub' }" @click="voiceMode = 'dub'">配音</button>
            <span>|</span>
            <button type="button" :class="{ 'is-on': voiceMode === 'capture' }" @click="openCapture">收音</button>
          </h3>
          <div v-if="voiceMode === 'dub'" class="cartoon-asset-head__actions">
            <el-button type="primary" :disabled="!selectedVoice || !voicePicks.length" @click="assignLibraryVoice">用这个音色配音</el-button>
            <el-button :disabled="!shots.length" @click="openAddLine">新增对白</el-button>
          </div>
        </div>
        <template v-if="voiceMode === 'dub'">
        <p class="cartoon-module__hint">先在音色库里试听并选定一条，再勾选对白。点「用这个音色配音」后，勾选的对白就把这条音色记成关联音色，同一镜头里没勾选的对白保持原样。试听播放的是样本，不是这句台词的成片。AI 把多句写进一条时，用「拆分」或「新增对白」拆开。</p>
        <p v-if="voiceSkipped.length" class="cartoon-module__hint is-error">这些分组的文件名过长，读不到：{{ voiceSkipped.join('、') }}</p>
        <div class="cartoon-voice">
          <div class="cartoon-voice__library">
            <div class="cartoon-toolbar">
              <el-input v-model="voiceQuery" clearable placeholder="搜索音色" style="width: 180px" />
              <el-select v-model="voiceFolder" clearable placeholder="全部分组" style="width: 180px">
                <el-option v-for="folder in voiceFolders" :key="folder" :label="folder" :value="folder" />
              </el-select>
            </div>
            <el-table
              :data="voicePageRows"
              size="small"
              highlight-current-row
              class="cartoon-voice-table"
              @row-click="selectLibraryVoice"
            >
              <el-table-column prop="name" label="音色" min-width="140" fixed="left" />
              <el-table-column prop="folder" label="分组" width="140" show-overflow-tooltip />
              <el-table-column label="" width="72">
                <template #default="{ row }">
                  <el-button link type="primary" @click.stop="previewLibraryVoice(row)">试听</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="cartoon-voice-foot">
              <div class="cartoon-voice-foot__player">
                <audio ref="voiceAudio" class="cartoon-voice-player" controls></audio>
                <p v-if="selectedVoice" class="cartoon-module__hint">已选 {{ selectedVoice.folder }} / {{ selectedVoice.name }}</p>
              </div>
              <el-pagination
                v-model:current-page="voicePage"
                v-model:page-size="voicePageSize"
                class="cartoon-pager"
                :page-sizes="PAGE_SIZES"
                :total="voiceFiltered.length"
                :layout="'total, sizes, prev, next'"
                @size-change="voicePage = 1"
              />
            </div>
          </div>
          <div class="cartoon-voice__shots">
            <div class="cartoon-preview-filter">
              <span>快照</span>
              <el-select :model-value="voiceImportId" clearable placeholder="全部快照" style="width: 280px" @change="setVoiceImport">
                <el-option v-for="item in previewImports" :key="item.id" :label="previewImportLabel(item)" :value="String(item.id)" />
              </el-select>
              <el-input
                v-model="voiceSpeakerDraft"
                clearable
                placeholder="人物，回车筛选"
                style="width: 180px"
                @keyup.enter="applySpeakerFilter"
                @clear="applySpeakerFilter"
              />
            </div>
            <el-table v-loading="voiceLinesLoading" :data="voiceVisibleLines" size="small" row-key="key" @selection-change="voicePicks = $event">
              <el-table-column type="selection" width="42" fixed="left" />
              <el-table-column prop="shot_code" label="镜头" width="110" />
              <el-table-column prop="snapshot" label="快照" width="180" show-overflow-tooltip />
              <el-table-column label="人物" width="120">
                <template #default="{ row }">
                  <el-input :model-value="row.speaker" @change="value => saveLineSpeaker(row, value)" />
                </template>
              </el-table-column>
              <el-table-column label="对白" min-width="180">
                <template #default="{ row }">
                  <el-input :model-value="row.text" @change="value => saveLineText(row, value)" />
                </template>
              </el-table-column>
              <el-table-column label="当前音色" width="140">
                <template #default="{ row }">{{ voiceLabel(row.voice_key) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="openSplitLine(row)">拆分</el-button>
                  <el-button link type="danger" @click="removeLine(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-dialog v-model="lineDialog" :title="lineMode === 'split' ? '拆分对白' : '新增对白'" width="520px" append-to-body>
              <el-form label-position="top">
                <el-form-item v-if="lineMode === 'add'" label="镜头">
                  <el-select v-model="lineShotId" filterable style="width: 100%">
                    <el-option v-for="item in voiceShotOptions" :key="item.id" :label="item.shot_code || `镜头 ${item.id}`" :value="item.id" />
                  </el-select>
                </el-form-item>
                <el-form-item :label="lineMode === 'split' ? '一行一句' : '对白'">
                  <el-input v-model="lineText" type="textarea" :rows="5" />
                </el-form-item>
              </el-form>
              <template #footer>
                <el-button @click="lineDialog = false">取消</el-button>
                <el-button type="primary" @click="submitLineDialog">保存</el-button>
              </template>
            </el-dialog>
          </div>
        </div>
        </template>
        <template v-else>
          <p class="cartoon-module__hint">从这条镜头已经生成的视频里抽出音轨，不重新生成画面。没有成片的镜头不会出现在这里。</p>
          <el-table v-loading="audioLoading" :data="audioRows" size="small">
            <el-table-column prop="shot_code" label="镜头" width="120" />
            <el-table-column label="音轨" min-width="280">
              <template #default="{ row }">
                <audio v-if="row.audio_ready" :src="audioSrc(row)" controls></audio>
                <span v-else>还没有抽出</span>
              </template>
            </el-table-column>
            <el-table-column label="" width="120">
              <template #default="{ row }">
                <el-button link type="primary" :loading="audioBusy === row.shot_id" @click="extractAudio(row)">{{ row.audio_ready ? '重新提取' : '提取音轨' }}</el-button>
              </template>
            </el-table-column>
          </el-table>
          <p v-if="!audioLoading && !audioRows.length" class="cartoon-module__hint">还没有成片，生成视频后才能收音。</p>
        </template>
      </section>
      <section v-else-if="node === 'subtitle'" class="cartoon-module cartoon-workbench__note">
        <h3 class="cartoon-module__title">字幕</h3>
        <p class="cartoon-module__hint">用镜头台词和已登记的字幕样式排时间轴，不调用技能。节点未启用时不能排。</p>
        <div class="cartoon-toolbar">
          <el-button type="primary" @click="buildSubtitles">按台词排时间轴</el-button>
        </div>
      </section>
      <section v-else-if="node === 'review'" class="cartoon-module cartoon-workbench__note">
        <h3 class="cartoon-module__title">AI 初审</h3>
        <p class="cartoon-module__hint">初审只列出问题。通过或驳回仍在人工确认里完成。</p>
        <div class="cartoon-toolbar">
          <el-button @click="suggestReview">请技能建议</el-button>
          <el-button type="primary" :disabled="!reviewSuggestions.length" @click="applyReview">记下问题</el-button>
        </div>
        <el-table v-if="findings.length" :data="findings" size="small">
          <el-table-column prop="level" label="级别" width="90" fixed="left" />
          <el-table-column prop="message" label="问题" />
          <el-table-column prop="node" label="回到" width="100" />
        </el-table>
      </section>
      <template v-else-if="node === 'preview'">
        <section v-if="finalQuery && !shotQuery" class="cartoon-module">
          <el-button link type="primary" @click="backToReel">← 返回片库</el-button>
          <el-empty v-if="finalMissing" description="没有找到这条成片" />
          <article v-else-if="finalDetail" class="cartoon-final-detail">
            <header>
              <strong>{{ finalDetail.title || '成片' }}</strong>
              <span>记录 #{{ finalDetail.job_id || finalDetail.id }}</span>
            </header>
            <p class="cartoon-module__hint">{{ finalDetail.project_name || project.name }}<template v-if="finalDetail.width && finalDetail.height"> · {{ finalDetail.width }}×{{ finalDetail.height }}</template></p>
            <VideoWithRate :src="finalFileUrl" controls />
          </article>
        </section>
        <section v-else-if="!shotQuery" class="cartoon-module cartoon-workbench__note">
          <h3 class="cartoon-module__title">选择镜头</h3>
          <el-empty v-if="!shots.length" description="还没有镜头">
            <el-button type="primary" @click="selectNode('storyboard')">去镜头</el-button>
          </el-empty>
          <div v-else class="cartoon-preview-filter">
            <span>快照</span>
            <el-select :model-value="previewImportId" clearable placeholder="全部快照" style="width: 280px" @change="setPreviewImport">
              <el-option v-for="item in previewImports" :key="item.id" :label="previewImportLabel(item)" :value="String(item.id)" />
            </el-select>
          </div>
          <el-table v-if="previewShots.length" class="cartoon-preview-table" :data="previewPageRows" @row-click="pickShot">
            <el-table-column prop="shot_code" label="镜头" width="130" fixed="left" />
            <el-table-column prop="chapter_title" label="章节" width="220" show-overflow-tooltip />
            <el-table-column label="描述" width="560">
              <template #default="{ row }"><ClampText title="描述" :text="row.description || ''" /></template>
            </el-table-column>
            <el-table-column label="景别" width="160">
              <template #default="{ row }">{{ (row.shot_sizes || []).join('、') || row.shot_size || '—' }}</template>
            </el-table-column>
            <el-table-column label="运镜" width="180">
              <template #default="{ row }">{{ (row.camera_moves || []).join('、') || row.camera_move || '—' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="220" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click.stop="pickShot(row)">查看产物</el-button>
                <el-button link type="primary" :disabled="!workflowTasks(row).length" @click.stop="openWorkflow(row)">查看工作流</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="shots.length && !previewShots.length" description="这个快照还没有镜头" />
          <el-pagination
            v-if="previewShots.length"
            v-model:current-page="previewPage"
            v-model:page-size="previewPageSize"
            class="cartoon-pager"
            :page-sizes="PAGE_SIZES"
            :total="previewShots.length"
            :layout="PAGER_LAYOUT"
            @size-change="previewPage = 1"
          />
        </section>
        <ShotOutputsPage v-if="shotQuery" :key="`preview-${shotQuery}`" :reload-token="navTarget" />
      </template>
      <template v-else-if="node === 'compose'">
        <ProjectEditPage />
      </template>
      <template v-else-if="node === 'export'">
        <ExportSpecs class="cartoon-workbench__note" :project-id="projectId" />
        <p class="cartoon-module__hint cartoon-workbench__note">这里按规格重新编码已有成片。有台词时烧进画面，长版可以混入背景音乐。原来的成片在「合成」页点「导出成片」。</p>
      </template>
    </RegionLoad>
    <aside class="cartoon-workbench__side">
      <div class="cartoon-live__head">
        <h2>执行中</h2>
        <el-button link type="primary" @click="liveWide = !liveWide">{{ liveWide ? '收起' : '展开' }}</el-button>
      </div>
      <p v-if="!liveItems.length" class="cartoon-live__empty">没有正在执行的任务</p>
      <div v-else class="cartoon-live__list">
        <article v-for="item in liveItems" :key="item.key" class="cartoon-live-card">
          <el-tooltip placement="left" :content="item.project_name" :show-after="300">
            <p class="cartoon-live-card__title">{{ item.project_name }}</p>
          </el-tooltip>
          <el-tooltip v-if="item.snapshot_title" placement="left" :content="item.snapshot_title" :show-after="300">
            <p class="cartoon-live-card__snap">{{ item.snapshot_title }}</p>
          </el-tooltip>
          <el-tooltip placement="left" :content="item.category_label" :show-after="300">
            <p>{{ item.category_label }}</p>
          </el-tooltip>
          <el-tooltip placement="left" :content="liveProgress(item)" :show-after="300">
            <p>{{ liveProgress(item) }}</p>
          </el-tooltip>
          <el-tooltip placement="left" :content="liveElapsed(item) ? `已执行 ${liveElapsed(item)}` : '已执行'" :show-after="300">
            <p>{{ liveElapsed(item) ? `已执行 ${liveElapsed(item)}` : '已执行' }}</p>
          </el-tooltip>
          <el-tooltip v-if="liveClock(item)" placement="left" :content="liveClock(item)" :show-after="300">
            <p>{{ liveClock(item) }}</p>
          </el-tooltip>
          <el-button-group class="cartoon-live-card__actions">
            <el-button size="small" @click="openLiveDetail(item)">详情</el-button>
            <el-button size="small" type="danger" plain :loading="stoppingKey === item.key" @click="stopLive(item)">停止</el-button>
          </el-button-group>
        </article>
      </div>
    </aside>
    <el-dialog v-model="liveDetailOpen" title="任务详情" width="560px" append-to-body>
      <div v-loading="liveDetailLoading" class="cartoon-live-detail">
        <template v-if="liveDetail">
          <p><span>项目</span>{{ liveDetail.project_name }}</p>
          <p><span>任务</span>{{ liveDetail.task_label }}</p>
          <p><span>当前</span>{{ liveDetail.category_label }} · {{ liveProgress(liveDetail) }}</p>
          <h3>镜头</h3>
          <ul v-if="liveDetail.shots?.length">
            <li v-for="shot in liveDetail.shots" :key="`${shot.code}-${shot.label}`">
              {{ shot.code }}<em v-if="shot.label">{{ shot.label }}</em>
            </li>
          </ul>
          <p v-else class="cartoon-module__hint">这一步不针对某一镜</p>
          <p v-if="liveClock(liveDetail)"><span>开始</span>{{ liveClock(liveDetail).replace(/^开始\s*/, '') }}</p>
          <h3>章节</h3>
          <ul v-if="liveDetail.chapters.length">
            <li v-for="(chapter, index) in liveDetail.chapters" :key="`${chapter.title}-${index}`">
              {{ chapter.title }}<em v-if="chapter.current">当前</em>
            </li>
          </ul>
          <p v-else class="cartoon-module__hint">不涉及章节</p>
          <h3>功能</h3>
          <ul v-if="liveDetail.functions.length">
            <li v-for="name in liveDetail.functions" :key="name">{{ name }}</li>
          </ul>
          <p v-else class="cartoon-module__hint">没有记下勾选的功能</p>
          <h3>工作流</h3>
          <ul v-if="liveDetail.workflows.length">
            <li v-for="(row, index) in liveDetail.workflows" :key="`${row.role}-${index}`">
              <span>{{ row.role }}</span>{{ row.name }}
            </li>
          </ul>
          <p v-else class="cartoon-module__hint">这一步没有单独指定工作流</p>
        </template>
      </div>
    </el-dialog>
    <el-dialog v-model="assetGenerateOpen" :title="assetGenerateReset ? '重置设定图' : '自动生成资产'" width="560px" append-to-body :close-on-click-modal="false">
      <p v-if="assetGenerateReset" class="cartoon-module__hint">会重画这一章剧本里的全部人物和场景设定图。新图写入参考图，并覆盖 RefMod 里已有的图。</p>
      <p v-else class="cartoon-module__hint">只补还没有设定图的人物和场景。新图写入参考图。RefMod 没有图时复制一份过去，已有的不覆盖。</p>
      <el-form label-position="top">
        <el-form-item label="人物和场景设定图">
          <el-select v-model="assetGenerateWorkflowId" filterable placeholder="选择文生图工作流" style="width: 100%" :loading="assetGenerateLoading" @change="syncAssetGenerateSize">
            <el-option v-for="item in assetGenerateWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="assetGenerateWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="assetGenerateHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assetGenerateOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!assetGenerateReady" :loading="assetGenerateStarting" @click="submitAssetGenerate">{{ assetGenerateReset ? '开始重绘' : '开始生成' }}</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="workflowOpen" :title="workflowTitle" width="760px" append-to-body destroy-on-close>
      <div v-if="workflowChoices.length > 1" class="cartoon-workflow-pick">
        <span>记录</span>
        <el-select v-model="workflowTaskId" style="width: 220px" @change="loadWorkflow">
          <el-option v-for="item in workflowChoices" :key="item.id" :label="`记录 #${item.id}`" :value="item.id" />
        </el-select>
      </div>
      <div class="cartoon-workflow-body">
        <pre v-if="!workflowLoading" class="cartoon-workflow-json">{{ workflowText }}</pre>
        <LoadMask :loading="workflowLoading" />
      </div>
    </el-dialog>
    <el-dialog v-model="localQueueOpen" title="本地排队" width="920px" append-to-body>
      <el-table :data="localQueue.items || []" empty-text="没有本地任务" size="small">
        <el-table-column prop="project_name" label="项目" min-width="140" />
        <el-table-column prop="chain_label" label="工作流或单独任务" min-width="160" />
        <el-table-column prop="content" label="任务内容" min-width="120" />
        <el-table-column prop="focus" label="当前任务" min-width="180" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">{{ row.status === 'running' ? '执行中' : '排队' }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import ProjectDetailPage from './ProjectDetailPage.vue';
import ClampText from '../components/ClampText.vue';
import ShotOutputsPage from './ShotOutputsPage.vue';
import ProjectEditPage from './ProjectEditPage.vue';
import VideoWithRate from '../components/VideoWithRate.vue';
import ExportSpecs from '../components/ExportSpecs.vue';
import RefModPacks from '../components/RefModPacks.vue';
import AssetImageField from '../components/AssetImageField.vue';
import AssetThumb from '../components/AssetThumb.vue';
import CharacterVoiceField from '../components/CharacterVoiceField.vue';
import RegionLoad from '../components/RegionLoad.vue';
import LoadMask from '../components/LoadMask.vue';
import FullAutoPage from './FullAutoPage.vue';
import DirectorPage from './DirectorPage.vue';
import { request, resolveApiBase } from '../services/apiConfig.js';
import { canMake } from '../lib/appAccess.js';
import { createPulseGate } from '../lib/dataPulse.js';
import { isLocalType } from '../lib/contentTypes.js';
import { PAGE_SIZES, PAGER_LAYOUT } from '../lib/pager.js';

const nodes = [
  { id: 'input', title: '输入与绑定' },
  { id: 'script', title: '剧本' },
  { id: 'storyboard', title: '镜头' },
  { id: 'director', title: '导演台' },
  { id: 'pipeline', title: '全自动' },
  { id: 'assets', title: '资产' },
  { id: 'voice', title: '配音 | 收音' },
  { id: 'subtitle', title: '字幕' },
  { id: 'review', title: '初审' },
  { id: 'compose', title: '合成' },
  { id: 'preview', title: '预览' },
  { id: 'export', title: '导出' },
];
const stepByNode = { input: 1, script: 2, storyboard: 4 };

const route = useRoute();
const router = useRouter();
const project = ref(null);
const entryLoading = ref(true);
const voiceLoading = ref(false);
let entryToken = 0;
const bundle = ref(null);
const episode = ref(null);
const shots = ref([]);
const error = ref('');
const sceneTypes = [ '室内', '室外', '城市', '自然', '古风', '品牌' ];
const propCategories = [ '服饰', '器物', '食物', '文书', '交通', '其他' ];
const editingAssetId = ref(null);
const assetDrawerOpen = ref(false);
const describing = ref(false);
const assetTab = ref('list');
const voiceRows = ref([]);
const voiceSkipped = ref([]);
const voiceMode = ref('dub');
const audioRows = ref([]);
const audioLoading = ref(false);
const audioBusy = ref(0);
const voiceFolders = ref([]);
const voiceQuery = ref('');
const voiceFolder = ref('');
const voicePage = ref(1);
const voicePageSize = ref(10);
const selectedVoice = ref(null);
const voicePreviewUrl = ref('');
const voiceAudio = ref(null);
const voicePicks = ref([]);
const lineDialog = ref(false);
const lineMode = ref('add');
const lineShotId = ref(null);
const lineIndex = ref(0);
const lineText = ref('');
const refmodEditor = ref(null);
const launchShotId = ref('');
const navTarget = ref('');
const assetForm = reactive({
  name: '', kind: 'character', description: '', reference_path: '', character_id: '', voice_key: '', speech_rate: '', emotion: '',
  consistency_note: '', scene_type: '', front_path: '', side_path: '', back_path: '', expression_note: '', costume_note: '', lora_ref: '',
  angle_paths: '', prop_category: '', voice_lang: '', speaker_name: '',
});
const assets = computed(() => bundle.value?.assets || []);
function importHasScript(item) {
  const script = item?.script_data || {};
  return (Array.isArray(script.scenes) && script.scenes.length > 0)
    || (Array.isArray(script.characters) && script.characters.length > 0);
}
const scriptImport = computed(() => {
  const imports = (bundle.value?.imports || []).filter(item => !item.deleted_at && importHasScript(item));
  if (!imports.length) return null;
  const wanted = String(route.query.import || '');
  if (wanted) {
    const picked = imports.find(item => String(item.id) === wanted);
    if (picked) return picked;
  }
  const used = new Set(shots.value.map(item => String(item.import_id || '')));
  return imports.find(item => used.has(String(item.id))) || imports[imports.length - 1];
});
const bindings = computed(() => bundle.value?.bindings || []);
const bindingRows = computed(() => bindings.value.map(item => {
  const asset = assets.value.find(row => String(row.id) === String(item.asset_id));
  const shot = shots.value.find(row => String(row.id) === String(item.shot_id));
  return {
    ...item,
    asset_name: asset?.name || '未找到资产',
    asset_kind: assetKind(asset?.kind),
    shot_code: shot?.shot_code || item.shot_id,
    reason: item.reason || '',
  };
}));
const suggestionRows = computed(() => assetSuggestions.value.map(item => {
  const asset = assets.value.find(row => String(row.id) === String(item.asset_id));
  const shot = shots.value.find(row => String(row.id) === String(item.shot_id));
  return {
    ...item,
    asset_name: asset?.name || item.asset_id,
    shot_code: shot?.shot_code || item.shot_id,
  };
}));
const voiceFiltered = computed(() => voiceRows.value.filter(item => {
  if (voiceFolder.value && item.folder !== voiceFolder.value) return false;
  const keyword = voiceQuery.value.trim();
  return !keyword || item.name.includes(keyword);
}));
const voicePageRows = computed(() => {
  const size = voicePageSize.value;
  return voiceFiltered.value.slice((voicePage.value - 1) * size, voicePage.value * size);
});
const voiceLineRows = ref([]);
const voiceLinesLoading = ref(false);
const voiceImportId = ref('');
const voiceSpeakerDraft = ref('');
const voiceSpeakerQuery = ref('');
let voiceLineSeq = 0;
function splitSpeaker(text) {
  const raw = String(text || '').trim();
  const matched = raw.match(/^([^：:\n]{1,16})[：:](.*)$/);
  if (!matched) return { speaker: '', text: raw };
  const name = matched[1].trim();
  if (!name || /[。！？，,、]/.test(name)) return { speaker: '', text: raw };
  return { speaker: name, text: matched[2].trim() };
}
function lineList(shot) {
  const stored = shot?.dialogue_lines;
  if (Array.isArray(stored) && stored.length) {
    return stored.map(item => {
      const speaker = String(item?.speaker || '').trim();
      const parsed = speaker ? { speaker, text: String(item?.text || '').trim() } : splitSpeaker(item?.text);
      return {
        speaker: parsed.speaker,
        text: parsed.text,
        voice_key: String(item?.voice_key || '').trim(),
      };
    }).filter(item => item.text);
  }
  const cue = (bundle.value?.voice_cues || []).find(item => String(item.shot_id) === String(shot?.id));
  return String(shot?.dialogue || '').split(/\n+/).map(text => text.trim()).filter(Boolean)
    .map(text => ({ ...splitSpeaker(text), voice_key: cue?.voice_key || '' }));
}
const voiceShotOptions = computed(() => (
  voiceImportId.value
    ? shots.value.filter(item => String(item.import_id) === voiceImportId.value)
    : shots.value
));
const voiceVisibleLines = computed(() => {
  const keyword = voiceSpeakerQuery.value;
  if (!keyword) return voiceLineRows.value;
  return voiceLineRows.value.filter(row => String(row.speaker || '').includes(keyword));
});
async function loadVoiceLines() {
  const id = projectKey();
  if (!id) return;
  const seq = ++voiceLineSeq;
  voiceLinesLoading.value = true;
  try {
    const params = {};
    if (voiceImportId.value) params.import_id = voiceImportId.value;
    const data = await request(`/projects/${id}/voice-lines`, { params });
    if (seq !== voiceLineSeq) return;
    voiceLineRows.value = data?.list || [];
  } catch (err) {
    if (seq === voiceLineSeq) ElMessage.error(err.message || '对白没有加载出来');
  } finally {
    if (seq === voiceLineSeq) voiceLinesLoading.value = false;
  }
}
function setVoiceImport(value) {
  voiceImportId.value = value ? String(value) : '';
  loadVoiceLines();
}
function applySpeakerFilter() {
  voiceSpeakerQuery.value = voiceSpeakerDraft.value.trim();
}
function voiceLabel(key) {
  if (!key) return '—';
  const library = voiceRows.value.find(item => item.voice_key === key);
  if (library) return library.folder ? `${library.folder} / ${library.name}` : library.name;
  const asset = assets.value.find(item => item.kind === 'voice' && item.voice_key === key);
  return asset?.name || '已选音色';
}
function shotById(id) {
  return shots.value.find(item => String(item.id) === String(id));
}
async function writeLines(shot, lines) {
  await request(`/shots/${shot.id}`, {
    method: 'put',
    data: { dialogue_lines: lines },
  });
}
async function saveLineText(row, value) {
  const shot = shotById(row.shot_id);
  if (!shot) return;
  const text = String(value || '').trim();
  if (!text) {
    ElMessage.warning('对白不能是空的，不用这句就点删除');
    return;
  }
  const lines = lineList(shot);
  lines[row.index] = { ...lines[row.index], text };
  await runAction(async () => {
    await writeLines(shot, lines);
    ElMessage.success('对白已保存');
  });
}
async function saveLineSpeaker(row, value) {
  const shot = shotById(row.shot_id);
  if (!shot) return;
  const lines = lineList(shot);
  lines[row.index] = { ...lines[row.index], speaker: String(value || '').trim() };
  await runAction(async () => {
    await writeLines(shot, lines);
    ElMessage.success('人物已保存');
  });
}
function openAddLine() {
  lineMode.value = 'add';
  lineShotId.value = voiceShotOptions.value[0]?.id || null;
  lineText.value = '';
  lineDialog.value = true;
}
function openSplitLine(row) {
  lineMode.value = 'split';
  lineShotId.value = row.shot_id;
  lineIndex.value = row.index;
  lineText.value = row.text;
  lineDialog.value = true;
}
async function removeLine(row) {
  const shot = shotById(row.shot_id);
  if (!shot) return;
  const lines = lineList(shot).filter((_, index) => index !== row.index);
  await runAction(async () => {
    await writeLines(shot, lines);
    ElMessage.success('已删除这条对白');
  });
}
async function submitLineDialog() {
  const shot = shotById(lineShotId.value);
  if (!shot) {
    ElMessage.warning('请选择镜头');
    return;
  }
  const parts = String(lineText.value || '').split(/\n+/).map(text => text.trim()).filter(Boolean);
  if (!parts.length) {
    ElMessage.warning('请填写对白');
    return;
  }
  const lines = lineList(shot);
  if (lineMode.value === 'split') {
    const current = lines[lineIndex.value] || { voice_key: '', speaker: '' };
    lines.splice(lineIndex.value, 1, ...parts.map(text => {
      const parsed = splitSpeaker(text);
      return {
        speaker: parsed.speaker || current.speaker || '',
        text: parsed.text,
        voice_key: current.voice_key || '',
      };
    }));
  } else {
    parts.forEach(text => lines.push({ ...splitSpeaker(text), voice_key: '' }));
  }
  await runAction(async () => {
    await writeLines(shot, lines);
    lineDialog.value = false;
    ElMessage.success(lineMode.value === 'split' ? '已拆开' : '已新增对白');
  });
}
const staleShots = computed(() => (bundle.value?.shots || []).filter(item => item.asset_stale));
const findings = computed(() => bundle.value?.review_findings || []);
const assetSuggestions = ref([]);
const voiceSuggestions = ref([]);
const reviewSuggestions = ref([]);
const customNodes = ref([]);
const sharedAssetId = ref('');
const requestAudio = ref(false);

const projectId = computed(() => route.params.id);
let heldProjectId = '';
function projectKey() {
  const live = String(route.params.id || '');
  if (live) heldProjectId = live;
  return heldProjectId;
}
const node = computed(() => {
  const raw = String(route.query.node || episode.value?.current_node || 'input');
  const value = raw === 'generate' ? 'storyboard' : (raw === 'refmods' ? 'assets' : raw);
  return nodes.some(item => item.id === value) ? value : 'input';
});
const scriptStep = computed(() => stepByNode[node.value] || 0);
const pipeline = ref(null);
const pipelineRunning = computed(() => pipeline.value?.status === 'running');
const stopAllToken = ref(0);
const localQueue = ref({ items: [] });
const localQueueOpen = ref(false);
const runningKinds = computed(() => {
  const kinds = pipeline.value?.running_kinds;
  if (Array.isArray(kinds) && kinds.length) return kinds;
  return pipeline.value?.status === 'running' && pipeline.value?.run_kind ? [ pipeline.value.run_kind ] : [];
});
const profilesLive = computed(() => runningKinds.value.includes('profiles'));
const assetsLive = computed(() => runningKinds.value.includes('assets'));
const localQueueText = computed(() => {
  const items = localQueue.value?.items || [];
  if (!items.length) return '本地任务空闲';
  const waiting = items.filter(item => item.status !== 'running').length;
  return `本地排队 ${waiting}`;
});
const nowTick = ref(Date.now());
const liveItems = ref([]);
const liveWide = ref(false);
const liveDetailOpen = ref(false);
const liveDetailLoading = ref(false);
const liveDetail = ref(null);
const liveStop = ref({ seq: 0, projectId: 0, category: '' });
const stoppingKey = ref('');
const stoppingAll = ref(false);
let pipelineTimer = 0;
let pipelineClock = 0;
function formatSpan(ms) {
  if (!Number.isFinite(ms) || ms < 0) return '';
  const sec = Math.max(0, Math.floor(ms / 1000));
  const hour = Math.floor(sec / 3600);
  const minute = Math.floor((sec % 3600) / 60);
  const second = sec % 60;
  if (hour) return `${hour}小时${minute}分${second}秒`;
  if (minute) return `${minute}分${second}秒`;
  return `${second}秒`;
}
function liveProgress(item) {
  const total = Number(item?.total) || 0;
  const done = Number(item?.done) || 0;
  if (total > 0) return `进度 ${Math.min(done, total)}/${total}`;
  if (done > 1) return `进行中 ${done}`;
  return '进行中';
}
function liveElapsed(item) {
  const start = Date.parse(item?.started_at || '');
  if (!Number.isFinite(start)) return '';
  return formatSpan(nowTick.value - start);
}
function liveClock(item) {
  const start = Date.parse(item?.flow_started_at || item?.started_at || '');
  if (!Number.isFinite(start)) return '';
  const date = new Date(start);
  const pad = value => String(value).padStart(2, '0');
  const clock = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return `开始 ${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${clock}`;
}
async function loadLive() {
  try {
    const data = await request('/live-work');
    liveItems.value = data?.items || [];
  } catch {
    liveItems.value = [];
  }
}
async function openLiveDetail(item) {
  liveDetailOpen.value = true;
  liveDetail.value = null;
  liveDetailLoading.value = true;
  try {
    const data = await request('/live-work/detail', { params: { key: item.key } });
    liveDetail.value = {
      project_name: data?.project_name || item.project_name,
      task_label: data?.task_label || item.category_label,
      category_label: data?.category_label || item.category_label,
      flow_started_at: data?.flow_started_at || item.flow_started_at,
      done: data?.done ?? item.done,
      total: data?.total ?? item.total,
      chapters: Array.isArray(data?.chapters) ? data.chapters : [],
      shots: Array.isArray(data?.shots) ? data.shots : [],
      functions: Array.isArray(data?.functions) ? data.functions : [],
      workflows: Array.isArray(data?.workflows) ? data.workflows : [],
    };
  } catch (err) {
    liveDetailOpen.value = false;
    ElMessage.error(err.message || '没有读到这条任务');
  } finally {
    liveDetailLoading.value = false;
  }
}
async function stopLive(item) {
  if (!item?.stop || stoppingKey.value) return;
  stoppingKey.value = item.key;
  try {
    await request('/live-work/stop', { method: 'post', data: item.stop });
    if (item.stop.type === 'claims' && item.category === 'prompts' && String(item.project_id) === String(projectKey())) {
      liveStop.value = { seq: liveStop.value.seq + 1, projectId: item.project_id, category: 'prompts' };
    }
    await loadLive();
    await loadPipeline();
    ElMessage.info('已停止这条任务');
  } catch (err) {
    ElMessage.error(err.message || '没有停止');
  } finally {
    if (stoppingKey.value === item.key) stoppingKey.value = '';
  }
}
async function loadLocalQueue() {
  try {
    localQueue.value = await request('/local-queue') || { items: [] };
  } catch {
    localQueue.value = { items: [] };
  }
}
function openLocalQueue() {
  localQueueOpen.value = true;
  loadLocalQueue();
}
async function stopAllWork() {
  if (!liveItems.value.length || stoppingAll.value) return;
  stoppingAll.value = true;
  stopAllToken.value += 1;
  try {
    const data = await request('/live-work/stop-all', { method: 'post' });
    await loadPipeline();
    const memory = data?.memory || {};
    const skipped = memory.comfy === 'skipped' || memory.ollama === 'skipped';
    const failed = memory.comfy === 'failed' || memory.ollama === 'failed';
    if (skipped) ElMessage.info('已停止能停下的任务，仍有任务在执行，没有释放显存');
    else if (failed) ElMessage.info('已停止全部任务，本地显存没有完全释放');
    else ElMessage.info('已停止全部任务，并释放本地模型显存');
  } catch (err) {
    ElMessage.error(err.message || '没有停止');
  } finally {
    stoppingAll.value = false;
  }
}
async function stopMatched(scopes, doneText) {
  try {
    await request(`/projects/${projectKey()}/full-auto/stop-match`, { method: 'post', data: { scopes } });
    await loadPipeline();
    ElMessage.info(doneText);
  } catch (err) {
    ElMessage.error(err.message || '没有停止');
  }
}
function stopAssetProfiles() {
  return stopMatched([ 'profiles' ], '已停止生成资产描述');
}
function stopAssetPictures() {
  return stopMatched([ 'assets', 'assets-reset' ], '已停止设定图');
}
async function loadPipeline() {
  const id = projectKey();
  if (!id) return;
  loadLocalQueue();
  loadLive();
  try {
    pipeline.value = await request(`/projects/${id}/full-auto/active`);
  } catch {
    pipeline.value = null;
  }
}
const shotQuery = computed(() => String(route.query.shot || ''));
const finalQuery = computed(() => String(route.query.final || ''));
const finalDetail = ref(null);
const finalMissing = ref(false);
const finalFileUrl = computed(() => (finalQuery.value ? `${resolveApiBase()}/outputs/${finalQuery.value}/file` : ''));
const previewShots = computed(() => {
  const imports = bundle.value?.imports || [];
  const importId = previewImportId.value;
  return shots.value.filter(item => !importId || String(item.import_id) === importId).map(item => {
    const chapter = imports.find(row => String(row.id) === String(item.import_id));
    return {
      ...item,
      chapter_title: chapter?.chapter_title || (item.import_id ? '未命名章节' : '未关联快照'),
    };
  });
});
const previewImportId = ref(String(route.query.import || ''));
const previewImports = computed(() => (bundle.value?.imports || []).filter(item => !item.deleted_at));
function previewImportLabel(item) {
  const title = String(item.chapter_title || '').trim();
  return title || `快照 #${item.id}`;
}
function setPreviewImport(value) {
  previewImportId.value = value ? String(value) : '';
  previewPage.value = 1;
  const query = { ...route.query, node: 'preview' };
  delete query.shot;
  if (previewImportId.value) query.import = previewImportId.value;
  else delete query.import;
  router.replace({ query });
}
const previewPage = ref(1);
const previewPageSize = ref(10);
const previewPageRows = computed(() => {
  const size = previewPageSize.value;
  return previewShots.value.slice((previewPage.value - 1) * size, previewPage.value * size);
});
watch(previewShots, (rows) => {
  const max = Math.max(1, Math.ceil(rows.length / previewPageSize.value));
  if (previewPage.value > max) previewPage.value = max;
});

function assetKind(kind) {
  return { character: '角色', scene: '场景', prop: '道具', voice: '配音', bgm: '背景音乐', sfx: '音效', subtitle_style: '字幕样式', transition: '转场' }[kind] || kind;
}
async function runCustom(item) {
  try {
    const data = await request(`/projects/${projectKey()}/nodes/${item.node_key}/run`, { method: 'post', data: {} });
    const count = data?.findings?.length || 0;
    const text = data?.warning || data?.note || (count ? `记下 ${count} 条问题` : '这项检查没有发现问题');
    if (data?.warning) {
      ElMessage.warning(text);
      await load();
    } else {
      ElMessage.success(text);
    }
  } catch (err) {
    ElMessage.error(err.message);
  }
}
async function linkShared() {
  await runAction(async () => {
    await request(`/projects/${projectKey()}/assets/link`, {
      method: 'post',
      data: { library_asset_id: Number(sharedAssetId.value) },
    });
    sharedAssetId.value = '';
    ElMessage.success('已引用共享资产');
  });
}
function nodeMark(id) {
  const tasks = bundle.value?.tasks || [];
  const imports = (bundle.value?.imports || []).filter(item => !item.deleted_at);
  if (id === 'input') {
    if (project.value?.package_version) return 'ok';
    if (project.value?.pin_mode === 'local' || project.value?.pin_mode === 'optional') return 'ok';
    if (project.value?.pin_mode === 'legacy') return 'warn';
    return 'idle';
  }
  if (id === 'script') {
    if (isLocalType(project.value?.content_type)) return (bundle.value?.copy_blocks || []).length ? 'ok' : 'idle';
    return imports.length ? 'ok' : 'idle';
  }
  if (id === 'storyboard') return shots.value.length ? 'ok' : 'idle';
  if (id === 'pipeline') return pipeline.value?.status === 'running' ? 'warn' : 'idle';
  if (id === 'assets') return assets.value.length ? 'ok' : 'idle';
  if (id === 'generate' || id === 'preview') {
    const latest = tasks[0];
    if (!latest) return 'idle';
    if ([ 'pending', 'queued', 'running', 'saving' ].includes(latest.status)) return 'run';
    if (latest.status === 'failed') return 'bad';
    if (latest.status === 'success') return 'ok';
  }
  return 'idle';
}
function assetPayload(includeCharacterId) {
  return {
    name: assetForm.name.trim(),
    kind: assetForm.kind,
    description: assetForm.description,
    reference_path: assetForm.reference_path,
    character_id: includeCharacterId ? assetForm.character_id : '',
    voice_key: assetForm.voice_key,
    speech_rate: assetForm.speech_rate,
    emotion: assetForm.emotion,
    consistency_note: assetForm.consistency_note,
    scene_type: assetForm.scene_type,
    front_path: assetForm.front_path,
    side_path: assetForm.side_path,
    back_path: assetForm.back_path,
    expression_note: assetForm.expression_note,
    costume_note: assetForm.costume_note,
    lora_ref: assetForm.lora_ref,
    angle_paths: assetForm.angle_paths,
    prop_category: assetForm.prop_category,
    voice_lang: assetForm.voice_lang,
    speaker_name: assetForm.speaker_name,
  };
}
function openAssetCreate() {
  resetAssetForm();
  assetDrawerOpen.value = true;
}
function openAssetEdit(row) {
  resetAssetForm();
  fillAsset(row);
  assetDrawerOpen.value = true;
}
function resetAssetForm() {
  editingAssetId.value = null;
  assetForm.name = '';
  assetForm.kind = 'character';
  assetForm.description = '';
  assetForm.reference_path = '';
  assetForm.character_id = '';
  assetForm.voice_key = '';
  assetForm.speech_rate = '';
  assetForm.emotion = '';
  assetForm.consistency_note = '';
  assetForm.scene_type = '';
  assetForm.front_path = '';
  assetForm.side_path = '';
  assetForm.back_path = '';
  assetForm.expression_note = '';
  assetForm.costume_note = '';
  assetForm.lora_ref = '';
  assetForm.angle_paths = '';
  assetForm.prop_category = '';
  assetForm.voice_lang = '';
  assetForm.speaker_name = '';
}
function fillAsset(row) {
  editingAssetId.value = row.id;
  assetForm.name = row.name || '';
  assetForm.kind = row.kind || 'character';
  assetForm.description = row.description || '';
  assetForm.reference_path = row.reference_path || '';
  assetForm.character_id = row.character_id || '';
  assetForm.voice_key = row.voice_key || '';
  assetForm.speech_rate = row.speech_rate || '';
  assetForm.emotion = row.emotion || '';
  assetForm.consistency_note = row.consistency_note || '';
  assetForm.scene_type = row.scene_type || '';
  assetForm.front_path = row.front_path || '';
  assetForm.side_path = row.side_path || '';
  assetForm.back_path = row.back_path || '';
  assetForm.expression_note = row.expression_note || '';
  assetForm.costume_note = row.costume_note || '';
  assetForm.lora_ref = row.lora_ref || '';
  assetForm.angle_paths = row.angle_paths || '';
  assetForm.prop_category = row.prop_category || '';
  assetForm.voice_lang = row.voice_lang || '';
  assetForm.speaker_name = row.speaker_name || '';
}
async function createAsset() {
  if (!assetForm.name.trim()) return;
  try {
    const created = await request(`/projects/${projectKey()}/assets`, { method: 'post', data: assetPayload(false) });
    if (created?.id) await refmodEditor.value?.flush?.(created.id);
    assetDrawerOpen.value = false;
    resetAssetForm();
    await load();
    ElMessage.success(created?.character_id ? `已新增，人物编号 ${created.character_id}` : '已新增');
  } catch (err) {
    ElMessage.error(err.message || '没有新增');
  }
}
async function describeAsset() {
  if (![ 'character', 'scene', 'prop' ].includes(assetForm.kind)) return;
  if (!assetForm.name.trim()) {
    ElMessage.warning('先写名称');
    return;
  }
  describing.value = true;
  try {
    const data = await request(`/projects/${projectKey()}/assets/describe`, {
      method: 'post',
      data: {
        kind: assetForm.kind,
        name: assetForm.name.trim(),
        notes: [ assetForm.description, assetForm.consistency_note, assetForm.costume_note ].filter(Boolean).join('\n'),
        costume_note: assetForm.costume_note,
      },
    });
    assetForm.description = data?.description || '';
    ElMessage.success('已写入描述');
  } catch (err) {
    ElMessage.error(err.message || '没有生成描述');
  } finally {
    describing.value = false;
  }
}
async function saveAsset() {
  if (!editingAssetId.value) {
    ElMessage.warning('先点一条资产，再保存修改');
    return;
  }
  if (!assetForm.name.trim()) return;
  try {
    const saved = await request(`/projects/${projectKey()}/assets/${editingAssetId.value}`, {
      method: 'put',
      data: assetPayload(true),
    });
    if (saved?.character_id) assetForm.character_id = saved.character_id;
    await refmodEditor.value?.flush?.(editingAssetId.value);
    assetDrawerOpen.value = false;
    await load();
    ElMessage.success('资产已保存');
  } catch (err) {
    ElMessage.error(err.message || '没有保存');
  }
}
async function runAction(work) {
  try {
    await work();
    await load();
  } catch (err) {
    ElMessage.error(err.message || '没有完成');
  }
}
async function matchAssets() {
  await runAction(async () => {
    await request(`/projects/${projectKey()}/assets/match`, { method: 'post' });
    ElMessage.success('已按名称写入绑定');
  });
}
async function suggestAssets() {
  await runAction(async () => {
    const data = await request(`/projects/${projectKey()}/assets/suggest`, { method: 'post' });
    assetSuggestions.value = data?.suggestions || [];
    if (assetSuggestions.value.length) ElMessage.info('建议还没有写入');
    else ElMessage.warning('没有可绑定的资产');
  });
}
async function applyAssets() {
  await runAction(async () => {
    await request(`/projects/${projectKey()}/assets/apply`, { method: 'post', data: { suggestions: assetSuggestions.value } });
    assetSuggestions.value = [];
    ElMessage.success('绑定已写入');
  });
}
async function loadVoiceLibrary(quiet = false) {
  if (!quiet) voiceLoading.value = true;
  try {
    const data = await request('/voice-library');
    voiceRows.value = data?.rows || [];
    voiceFolders.value = data?.folders || [];
    voiceSkipped.value = data?.skipped || [];
  } catch (err) {
    voiceRows.value = [];
    voiceFolders.value = [];
    voiceSkipped.value = [];
    ElMessage.error(err.message || '音色库没有打开');
  } finally {
    if (!quiet) voiceLoading.value = false;
  }
}
async function loadAudioBoard() {
  audioLoading.value = true;
  try {
    const data = await request(`/projects/${projectKey()}/audio`);
    audioRows.value = data?.rows || [];
  } catch (err) {
    audioRows.value = [];
    ElMessage.error(err.message || '收音列表没有打开');
  } finally {
    audioLoading.value = false;
  }
}
function openCapture() {
  voiceMode.value = 'capture';
  loadAudioBoard();
}
function audioSrc(row) {
  if (!row?.audio_ready) return '';
  return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.shot_id}/audio?v=${row.audio_mtime || 1}`;
}
async function extractAudio(row) {
  audioBusy.value = row.shot_id;
  try {
    const saved = await request(`/projects/${projectKey()}/shots/${row.shot_id}/audio`, { method: 'post' });
    row.audio_ready = true;
    row.audio_mtime = saved?.audio_mtime || Date.now();
    ElMessage.success(`${row.shot_code || '这条镜头'} 已抽出音轨`);
  } catch (err) {
    ElMessage.error(err.message || '没有抽出音轨');
  } finally {
    audioBusy.value = 0;
  }
}
function selectLibraryVoice(row) {
  selectedVoice.value = row;
}
function previewLibraryVoice(row) {
  selectedVoice.value = row;
  const audio = voiceAudio.value;
  if (!audio) return;
  audio.src = `${resolveApiBase()}/voice-library/file?id=${encodeURIComponent(row.id)}`;
  audio.play().catch(() => {});
}
async function assignLibraryVoice() {
  if (!selectedVoice.value || !voicePicks.value.length) return;
  const count = voicePicks.value.length;
  await runAction(async () => {
    await request(`/projects/${projectKey()}/voice/library-assign`, {
      method: 'post',
      data: {
        voice_id: selectedVoice.value.id,
        lines: voicePicks.value.map(item => ({ shot_id: item.shot_id, index: item.index })),
      },
    });
    ElMessage.success(`已用「${selectedVoice.value.name}」给 ${count} 条对白配音`);
  });
}
async function suggestVoice() {
  await runAction(async () => {
    const data = await request(`/projects/${projectKey()}/voice/suggest`, { method: 'post' });
    voiceSuggestions.value = data?.cues || [];
    ElMessage.info('时间轴还没有写入');
  });
}
async function applyVoice() {
  await runAction(async () => {
    const data = await request(`/projects/${projectKey()}/voice/apply`, {
      method: 'post',
      data: { cues: voiceSuggestions.value, request_audio: requestAudio.value },
    });
    voiceSuggestions.value = [];
    ElMessage.success(data?.audio_note || '时间轴已写入');
  });
}
async function buildSubtitles() {
  await runAction(async () => {
    const data = await request(`/projects/${projectKey()}/subtitles/build`, { method: 'post' });
    ElMessage.success(data?.style ? `已按「${data.style}」排好字幕` : '已按台词排好字幕');
  });
}
async function suggestReview() {
  await runAction(async () => {
    const data = await request(`/projects/${projectKey()}/review-findings/suggest`, { method: 'post' });
    reviewSuggestions.value = data?.issues || [];
    ElMessage.info('问题还没有记下');
  });
}
async function applyReview() {
  await runAction(async () => {
    await request(`/projects/${projectKey()}/review-findings/apply`, { method: 'post', data: { issues: reviewSuggestions.value } });
    reviewSuggestions.value = [];
    ElMessage.success('问题已记下');
  });
}
async function disableAsset(row) {
  try {
    await request(`/projects/${projectKey()}/assets/${row.id}/disable`, { method: 'post' });
    await load();
    ElMessage.success('已停用');
  } catch (err) {
    ElMessage.error(err.message || '没有停用');
  }
}
const assetGenerateOpen = ref(false);
const assetGenerateReset = ref(false);
const assetGenerateLoading = ref(false);
const assetGenerateStarting = ref(false);
const assetGenerateWorkflows = ref([]);
const assetGenerateWorkflowId = ref(null);
const assetGenerateWidth = ref(1024);
const assetGenerateHeight = ref(1024);
function assetSizeReady(width, height) {
  return Number.isInteger(width) && Number.isInteger(height)
    && width >= 64 && height >= 64 && width <= 2048 && height <= 2048
    && width % 32 === 0 && height % 32 === 0;
}
const assetGenerateReady = computed(() => Boolean(scriptImport.value && assetGenerateWorkflowId.value)
  && assetSizeReady(assetGenerateWidth.value, assetGenerateHeight.value));
function syncAssetGenerateSize() {
  const row = assetGenerateWorkflows.value.find(item => item.id === assetGenerateWorkflowId.value);
  assetGenerateWidth.value = Number(row?.width) > 0 ? Number(row.width) : 1024;
  assetGenerateHeight.value = Number(row?.height) > 0 ? Number(row.height) : 1024;
}
async function startAssetProfiles() {
  try {
    await ElMessageBox.confirm(
      '从第一章读到最后一章，写出人物和场景的基础描述。不生图。已经有设定图的描述保持不动。',
      '生成资产描述',
      { confirmButtonText: '开始', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${projectKey()}/assets/profiles`, { method: 'post', timeout: 120000 });
    await loadPipeline();
    ElMessage.success('正在按章节生成资产描述');
  } catch (err) {
    ElMessage.error(err.message || '没有开始');
  }
}
async function openAssetGenerate(reset = false) {
  if (!scriptImport.value) return;
  assetGenerateReset.value = Boolean(reset);
  assetGenerateOpen.value = true;
  if (assetGenerateWorkflows.value.length) return;
  assetGenerateLoading.value = true;
  try {
    const data = await request('/generate-inputs');
    assetGenerateWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图|图生图/.test(row.name || ''));
    if (!assetGenerateWorkflows.value.length) ElMessage.warning('没有可选的文生图工作流');
  } catch (err) {
    ElMessage.error(err.message || '没有读到生图工作流');
  } finally {
    assetGenerateLoading.value = false;
  }
}
async function submitAssetGenerate() {
  if (!assetGenerateReady.value || !scriptImport.value) return;
  assetGenerateStarting.value = true;
  try {
    await request(`/projects/${projectKey()}/assets/generate`, {
      method: 'post',
      timeout: 120000,
      data: {
        import_id: scriptImport.value.id,
        asset_workflow_id: assetGenerateWorkflowId.value,
        asset_width: assetGenerateWidth.value,
        asset_height: assetGenerateHeight.value,
        reset: assetGenerateReset.value,
      },
    });
    assetGenerateOpen.value = false;
    await loadPipeline();
    ElMessage.success(assetGenerateReset.value ? '正在重绘设定图' : '正在按剧本生成资产');
  } catch (err) {
    ElMessage.error(err.message || '没有开始');
  } finally {
    assetGenerateStarting.value = false;
  }
}
async function clearAssets() {
  if (!assets.value.length) return;
  try {
    await ElMessageBox.confirm(
      `清除这个项目的 ${assets.value.length} 条资产？设定图、RefMod 和镜头绑定会一起去掉。已经生成的画面会留着。`,
      '一键清除',
      { type: 'warning', confirmButtonText: '清除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${projectKey()}/assets`, { method: 'delete' });
    await load();
    ElMessage.success('资产已清除');
  } catch (err) {
    ElMessage.error(err.message || '没有清除');
  }
}
async function removeAsset(row) {
  try {
    await ElMessageBox.confirm(
      `删除「${row.name}」会同时去掉它的 RefMod、上传图片和镜头绑定。已经生成的分镜画面会留着。`,
      '删除资产',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${projectKey()}/assets/${row.id}`, { method: 'delete' });
    if (editingAssetId.value === row.id) {
      resetAssetForm();
    }
    ElMessage.success('已删除资产和对应的 RefMod、图片');
    await load();
  } catch (err) {
    ElMessage.error(err.message || '没有删除');
  }
}
function selectNode(id) {
  navTarget.value = `${id}:${Date.now()}`;
  const query = { node: id };
  if (id === 'preview' && route.query.shot) query.shot = String(route.query.shot);
  router.replace({ query });
}
function pickShot(row) {
  const query = { node: node.value, shot: String(row.id) };
  if (previewImportId.value) query.import = previewImportId.value;
  router.replace({ query });
}
function backToReel() {
  router.push({ path: `/projects/${projectKey()}`, query: { tab: '5' } });
}
async function loadFinal(id) {
  finalDetail.value = null;
  finalMissing.value = false;
  if (!id) return;
  try {
    const data = await request(`/projects/${projectKey()}/reel`);
    const found = (data?.finals || []).find(item => String(item.id) === String(id));
    if (!found) finalMissing.value = true;
    else finalDetail.value = found;
  } catch (err) {
    finalMissing.value = true;
    ElMessage.error(err.message || '没有读到成片');
  }
}
const workflowOpen = ref(false);
const workflowLoading = ref(false);
const workflowTaskId = ref(null);
const workflowChoices = ref([]);
const workflowText = ref('');
const workflowTitle = computed(() => (workflowTaskId.value ? `提交给 ComfyUI 的工作流 · 记录 #${workflowTaskId.value}` : '提交给 ComfyUI 的工作流'));
function workflowTasks(row) {
  return (bundle.value?.tasks || []).filter(item => String(item.shot_id) === String(row?.id) && item.has_workflow);
}
async function openWorkflow(row) {
  const tasks = workflowTasks(row);
  if (!tasks.length) {
    ElMessage.warning('这条镜头还没有留下提交给 ComfyUI 的工作流');
    return;
  }
  workflowChoices.value = tasks;
  workflowTaskId.value = tasks[0].id;
  workflowOpen.value = true;
  await loadWorkflow();
}
async function loadWorkflow() {
  workflowLoading.value = true;
  workflowText.value = '';
  try {
    const data = await request(`/tasks/${workflowTaskId.value}/workflow`);
    workflowText.value = data?.submitted
      ? JSON.stringify(data.submitted, null, 2)
      : '这次生成没有留下提交给 ComfyUI 的工作流';
  } catch (err) {
    workflowText.value = '';
    ElMessage.error(err.message || '没有读到工作流');
  } finally {
    workflowLoading.value = false;
  }
}
async function persistNode(value) {
  if (!episode.value || !value || episode.value.current_node === value) return;
  try {
    const saved = await request(`/projects/${projectKey()}/tasks/${episode.value.id}`, {
      method: 'PUT',
      data: { current_node: value },
    });
    episode.value = { ...episode.value, current_node: saved?.current_node || value };
  } catch {
    // 地址栏仍是当前节点，记不住时下次打开回到上次成功写入的节点
  }
}
let loadSeq = 0;
async function load(mask = false) {
  const id = projectKey();
  const seq = ++loadSeq;
  const token = mask ? ++entryToken : 0;
  if (mask) entryLoading.value = true;
  error.value = '';
  try {
  if (!id) {
    error.value = '项目编号丢了';
    return;
  }
  const detail = await request(`/projects/${id}`);
  if (seq !== loadSeq) return;
  if (String(route.params.id || '') !== id) return;
  const episodes = detail.episodes || [];
  if (!episodes.length) {
    error.value = '还没有这一集';
    return;
  }
  const current = episodes.find(item => String(item.id) === String(route.params.taskId));
  if (!current) {
    await router.replace({ path: `/projects/${projectKey()}/tasks/${episodes[0].id}`, query: route.query });
    return;
  }
  project.value = detail.project;
  bundle.value = detail;
  episode.value = current || null;
  shots.value = (detail.shots || []).filter(item => !item.deleted_at);
  if (node.value === 'voice') await loadVoiceLines();
  try {
    const pipe = await request('/pipelines', { params: { content_type: detail.project.content_type } });
    customNodes.value = (pipe.nodes || []).filter(item => item.kind === 'custom' && item.enabled);
  } catch {
    customNodes.value = [];
  }
  if (episode.value && !route.query.node && episode.value.current_node) {
    await router.replace({ query: { ...route.query, node: episode.value.current_node } });
  }
  await persistNode(node.value);
  } finally {
    if (mask && token === entryToken) entryLoading.value = false;
  }
}

watch(finalQuery, id => {
  if (node.value === 'preview' && id) loadFinal(id);
}, { immediate: true });
watch(() => route.query.node, (value) => {
  if (value === 'generate') {
    launchShotId.value = String(route.query.shot || '');
    const query = { node: 'storyboard' };
    if (launchShotId.value) query.shot = launchShotId.value;
    router.replace({ query });
  } else if (value === 'refmods') {
    router.replace({ query: { node: 'assets' } });
  }
}, { immediate: true });
let refreshFlight = null;
function refreshWorkbench() {
  if (!project.value) return Promise.resolve();
  if (refreshFlight) return refreshFlight;
  refreshFlight = load(false).finally(() => { refreshFlight = null; });
  return refreshFlight;
}
watch(node, (value) => {
  persistNode(value);
  if (value === 'voice' && !voiceRows.value.length) loadVoiceLibrary();
  if (value === 'assets' && !voiceRows.value.length) loadVoiceLibrary(true);
  refreshWorkbench();
});
watch(navTarget, (value) => {
  if (value) refreshWorkbench();
});
const takeWorkbenchPulse = createPulseGate();
watch(() => pipeline.value?.data_seq, (seq) => {
  const kind = pipeline.value?.data_kind;
  const assetsOpen = node.value === 'assets' && (kind === 'profile' || kind === 'asset');
  const previewOpen = (node.value === 'preview' || node.value === 'generate') && kind === 'video';
  if (!assetsOpen && !previewOpen) return;
  takeWorkbenchPulse(seq, kind, () => refreshWorkbench());
});
watch(() => pipeline.value?.updated_at, () => {
  if (pipeline.value?.status !== 'running') return;
  if (node.value === 'voice') refreshWorkbench();
});
watch(() => pipeline.value?.status, (status, prev) => {
  if (prev === 'running' && status && status !== 'running' && node.value === 'assets') refreshWorkbench();
});
watch([ voiceQuery, voiceFolder ], () => {
  voicePage.value = 1;
});
watch(() => route.params.taskId, () => {
  load(true).catch((err) => {
    error.value = err.message || '打不开工作台';
    ElMessage.error(error.value);
  });
});
onMounted(() => {
  if (node.value === 'voice') loadVoiceLibrary();
  if (node.value === 'assets') loadVoiceLibrary(true);
  load(true).catch((err) => {
    error.value = err.message || '打不开工作台';
    ElMessage.error(error.value);
  });
  loadPipeline();
  pipelineTimer = setInterval(loadPipeline, 3000);
  pipelineClock = setInterval(() => { nowTick.value = Date.now(); }, 1000);
});
onUnmounted(() => {
  clearInterval(pipelineTimer);
  clearInterval(pipelineClock);
});
</script>

<style scoped>
.cartoon-workflow-pick { display: flex; gap: 8px; align-items: center; margin-bottom: 12px; }
.cartoon-workflow-json {
  max-height: 60vh;
  margin: 0;
  padding: 12px;
  overflow: auto;
  white-space: pre;
  background: #f6f7f4;
  border-radius: 6px;
  font-family: ui-monospace, Consolas, monospace;
  font-size: 12px;
  line-height: 1.5;
}
.cartoon-pipeline-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding: 8px 12px;
  background: #f4f8f5;
  border: 1px solid #d5e6db;
  border-radius: 8px;
}
.cartoon-local-bar { justify-content: space-between; }
.cartoon-local-bar__queue {
  border: 0;
  background: transparent;
  color: #1f3d2c;
  cursor: pointer;
  font: inherit;
  text-decoration: underline;
}
.cartoon-pipeline-bar__text { color: #1f3d2c; }
.cartoon-pipeline-bar__dots::after {
  content: '';
  display: inline-block;
  width: 1.2em;
  text-align: left;
  animation: cartoon-pipeline-dots 1.2s steps(4, end) infinite;
}
.cartoon-pipeline-bar__time { color: #5c6b62; font-size: 13px; }
@keyframes cartoon-pipeline-dots {
  0% { content: ''; }
  25% { content: '.'; }
  50% { content: '..'; }
  75% { content: '...'; }
}
.cartoon-voice-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.cartoon-voice-switch button {
  border: 0;
  padding: 0;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;
  opacity: 0.4;
}
.cartoon-voice-switch button.is-on { opacity: 1; }
.cartoon-voice-switch button:hover { opacity: 0.85; }
.cartoon-voice-switch span { opacity: 0.45; }
.cartoon-workbench--boot {
  display: block;
  position: relative;
}
.cartoon-workflow-body {
  position: relative;
  min-height: 240px;
}
.cartoon-workbench {
  display: grid;
  grid-template-columns: 196px minmax(0, 1fr) 168px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  align-items: stretch;
}
.cartoon-workbench.is-live-wide {
  grid-template-columns: 196px minmax(0, 1fr) 240px;
}
.cartoon-workbench__nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 16px 12px;
  padding: 10px;
  min-height: 0;
  overflow: auto;
  border-radius: 10px;
  background: rgba(240, 247, 242, 0.72);
  border: 1px solid rgba(47, 138, 91, 0.12);
}
.cartoon-workbench__nav h1 {
  margin: 8px 0 12px;
  font-size: 16px;
  color: var(--cartoon-color-deep);
}
.cartoon-workbench__nav p {
  margin: 0 0 8px;
  color: var(--cartoon-color-muted);
  font-size: 13px;
}
.cartoon-workbench__nav :deep(.el-tooltip__trigger) {
  display: block;
  min-width: 0;
  max-width: 100%;
}
.cartoon-workbench__node {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  border: 1px solid rgba(47, 138, 91, 0.12);
  background: transparent;
  text-align: left;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  color: var(--cartoon-color-muted);
  font-weight: 600;
}
.cartoon-workbench__node:hover {
  background: rgba(255, 255, 255, 0.62);
}
.cartoon-workbench__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c5d1c9;
  flex: none;
}
.cartoon-workbench__dot.is-ok { background: #2f8a5b; }
.cartoon-workbench__dot.is-warn { background: #c48a2a; }
.cartoon-workbench__dot.is-bad { background: #c44b4b; }
.cartoon-workbench__dot.is-run { background: #3b7fc4; }
.cartoon-workbench__side {
  min-height: 0;
  overflow: hidden;
  padding: 16px 12px;
  color: var(--cartoon-color-muted);
  font-size: 13px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cartoon-workbench__side h2 {
  margin: 0;
  color: var(--cartoon-color-deep);
  font-size: 14px;
}
.cartoon-live__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.cartoon-live__empty { margin: 0; }
.cartoon-live__list {
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cartoon-live-card {
  border: 1px solid rgba(47, 138, 91, 0.16);
  border-radius: 8px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.72);
}
.cartoon-live-card p {
  margin: 0 0 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cartoon-live-card__title {
  color: var(--cartoon-color-deep);
  font-weight: 600;
}
.cartoon-live-card__snap {
  color: var(--cartoon-color-muted);
  font-size: 12px;
}
.cartoon-live-card :deep(.el-tooltip__trigger) {
  display: block;
  min-width: 0;
  max-width: 100%;
}
.cartoon-live-card__actions {
  display: flex;
  width: 100%;
  margin-top: 4px;
}
.cartoon-live-card__actions :deep(.el-button) {
  flex: 1 1 0;
  padding-left: 0;
  padding-right: 0;
}
.cartoon-live-detail { min-height: 120px; }
.cartoon-live-detail h3 {
  margin: 14px 0 6px;
  font-size: 13px;
  color: var(--cartoon-color-deep);
}
.cartoon-live-detail p,
.cartoon-live-detail li { margin: 0 0 6px; line-height: 1.5; }
.cartoon-live-detail ul {
  margin: 0;
  padding-left: 1.2em;
  max-height: 220px;
  overflow: auto;
}
.cartoon-live-detail p > span,
.cartoon-live-detail li > span {
  display: inline-block;
  min-width: 4.5em;
  margin-right: 8px;
  color: var(--cartoon-color-muted);
}
.cartoon-live-detail em {
  margin-left: 8px;
  font-style: normal;
  color: var(--cartoon-color-deep);
}
.cartoon-workbench__node.is-active {
  background: rgba(255, 255, 255, 0.86);
  border-color: rgba(47, 138, 91, 0.32);
  color: var(--cartoon-color-deep);
  box-shadow: 0 1px 2px rgba(31, 61, 44, 0.04);
}
.cartoon-workbench__node.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 2px;
  background: #2f8a5b;
}
.cartoon-workbench__main {
  padding: 16px 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cartoon-workbench__main > .director-page {
  flex: 1 1 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
}
.cartoon-workbench__main > .cartoon-workbench__note:not(:has(.el-table)) {
  flex: 0 0 auto;
  max-height: 30%;
  overflow: auto;
}
.cartoon-workbench__main > .cartoon-module:has(.el-table) {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
}
.cartoon-workbench__main > .cartoon-module:has(.el-table) > .el-table {
  flex: 1 1 0;
  min-height: 120px;
}
.cartoon-workbench__main > .cartoon-module:has(.el-table) > .cartoon-entry-form {
  flex: 0 1 auto;
  min-height: 0;
  max-height: 42%;
  overflow: auto;
}
.cartoon-upload-row { display: flex; gap: 12px; align-items: flex-start; }
.cartoon-upload-row > .el-button { flex: none; }
.cartoon-asset-page,
.cartoon-voice-page {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cartoon-asset-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.cartoon-asset-head .cartoon-module__title { margin: 0; }
.cartoon-asset-head__actions { display: flex; align-items: center; gap: 8px; }
.cartoon-full-size { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.cartoon-full-size span { color: #5c6b62; font-size: 13px; }
.cartoon-asset-page :deep(.el-tabs) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.cartoon-asset-page :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
}
.cartoon-asset-page :deep(.el-tab-pane) {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.cartoon-voice {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 16px;
}
.cartoon-voice__library,
.cartoon-voice__shots {
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.cartoon-voice-foot {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-top: auto;
  padding-top: 8px;
  padding-right: 8px;
  box-sizing: border-box;
}
.cartoon-voice-foot__player { flex: none; width: min(240px, 42%); min-width: 0; }
.cartoon-voice-player { width: 100%; margin: 0; }
.cartoon-voice-foot__player .cartoon-module__hint { margin: 4px 0 0; }
.cartoon-voice-foot :deep(.cartoon-pager) { margin: 0 0 0 auto; }
.cartoon-asset-table { cursor: pointer; }
.cartoon-preview-table { width: 100%; }
.cartoon-pager { margin-top: 12px; justify-content: flex-end; }
.cartoon-workbench__main > .cartoon-module > .cartoon-pager { margin-top: auto; }
.cartoon-preview-filter { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.cartoon-preview-filter span { color: #5c6b62; }
.cartoon-preview-table :deep(.el-table__row),
.cartoon-preview-table :deep(.el-button) { cursor: pointer; }
</style>
