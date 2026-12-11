<template>
  <PageShell v-if="detail" :title="embedded ? '' : detail.project.name" :loading="!region.covered && region.loading">
    <template v-if="!embedded" #extra>
      <el-button link type="primary" @click="router.push(`/projects/${projectKey()}`)">返回详情</el-button>
    </template>
    <FlowSteps v-if="!embedded" :steps="steps" :current="step" @select="step = $event" />

    <section v-show="step === 1" class="cartoon-module">
      <h3 class="cartoon-module__title">项目设定</h3>
      <el-form label-position="top">
        <div class="cartoon-setting-grid">
          <el-form-item label="项目名称">
            <el-input v-model="projectForm.name" />
          </el-form-item>
          <el-form-item v-if="!isLocal" label="来源小说">
            <el-select v-model="projectForm.source_novel_id" filterable clearable placeholder="从小说平台选择" style="width: 100%" @change="onNovelChange">
              <el-option v-for="item in novels" :key="item.id" :label="item.title" :value="String(item.id)" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="supportsAv(detail.project.content_type)" label="专题">
            <el-select v-model="projectForm.topics" multiple clearable placeholder="可不选" style="width: 100%">
              <el-option v-for="item in meta.topic_options" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <p class="cartoon-module__hint">可多选。选了的专题都会在常规提示词之后各走一次收口。AV 仍先写常规稿，双方都写明满二十一岁才套亲密子模版。健身只改动作路径。</p>
          </el-form-item>
          <el-form-item label="画面风格">
            <el-select v-model="projectForm.visual_style" filterable clearable placeholder="选择画风" style="width: 100%">
              <el-option-group v-for="group in styleGroups" :key="group.label" :label="group.label">
                <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
              </el-option-group>
            </el-select>
          </el-form-item>
          <StyleClassFields v-model="projectForm.style_layers" :classes="meta.style_classes" />
        </div>
        <el-form-item label="时代背景">
          <el-input v-model="projectForm.era_note" type="textarea" :rows="4" maxlength="2000" show-word-limit placeholder="例如：现代中国都市，日常是当代便装和城市室内。不要汉服、铠甲、西式古堡和未来制服。" />
          <p class="cartoon-module__hint">自动抽资产、生图、写提示词和生视频都会带上。画风只管怎么画。这里写年代、地域、日常穿着，以及不要出现的时代。正文已经写明的衣服和房间仍以正文为准。</p>
        </el-form-item>
        <el-button type="primary" :disabled="!canMake()" @click="saveProject">保存设定</el-button>
      </el-form>
      <NovelBriefPanel v-if="!isLocal" :novel="novelBrief" :loading="novelLoading" />
    </section>

    <section v-if="step === 2 && isLocal" class="cartoon-module">
      <h3 class="cartoon-module__title">本地文案</h3>
      <CopyBlocks :project-id="route.params.id" />
    </section>

    <section v-show="step === 2 && !isLocal" class="cartoon-snap-page">
      <div class="cartoon-module cartoon-snap-source">
        <el-tabs v-model="snapSourceTab">
          <el-tab-pane label="从小说拉取" name="pull">
            <p class="cartoon-module__hint">新项目按叙事工作台已发布的故事包版本拉取。旧项目仍可直接拉章节，并标记为未钉扎。</p>
            <el-form label-position="top">
              <el-form-item v-if="packageVersions.length" label="故事包版本">
                <el-select v-model="packageVersion" placeholder="选择已发布版本" style="width: 100%" @change="onPackageVersion">
                  <el-option v-for="item in packageVersions" :key="item.version" :label="`v${item.version} · ${item.published_at || ''}`" :value="item.version" />
                </el-select>
              </el-form-item>
              <el-alert v-else-if="pinRequired" type="info" show-icon :closable="false" title="还没有已发布的故事包。可以直接拉取这一章正文，快照会标为未钉扎。" />
              <el-form-item label="章节">
                <el-select v-model="chapterId" filterable placeholder="选择章节" style="width: 100%" :disabled="!projectForm.source_novel_id">
                  <el-option v-for="item in pullChapters" :key="item.id" :label="item.label || item.title" :value="String(item.id)" />
                </el-select>
              </el-form-item>
              <el-button type="primary" :disabled="!chapterId || !canMake() || (pinRequired && packageVersions.length && !packageVersion)" @click="pull">{{ pullLabel }}</el-button>
              <el-button :disabled="!projectForm.source_novel_id || !canMake() || pullingAll || (pinRequired && packageVersions.length && !packageVersion)" :loading="pullingAll" @click="pullAll">一键添加快照</el-button>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="手工快照" name="manual">
            <el-form label-position="top">
              <el-form-item label="标题"><el-input v-model="chapterTitle" /></el-form-item>
              <el-form-item label="正文"><el-input v-model="body" type="textarea" :rows="6" /></el-form-item>
              <el-button :disabled="!canMake()" @click="saveImport">保存手工快照</el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="cartoon-module cartoon-snap-list">
        <div class="cartoon-module__head">
          <h3 class="cartoon-module__title">已有快照</h3>
          <div class="cartoon-page-extra">
            <el-button-group>
              <el-button type="primary" :disabled="snapshotBatchLive" @click="openSnapshotBatch('generate')">批量生成</el-button>
              <el-button type="primary" :disabled="snapshotVideoLive" @click="openSnapshotBatch('video')">批量视频</el-button>
            </el-button-group>
            <el-button type="danger" plain :disabled="!canMake() || !liveImports.length" @click="openSnapshotDelete">批量删除</el-button>
          </div>
        </div>
        <p v-if="snapshotBatchLive" class="cartoon-module__hint">{{ batchRunMessage('snapshot-batch') }}</p>
        <p v-if="snapshotVideoLive" class="cartoon-module__hint">{{ batchRunMessage('snapshot-video') }}</p>
        <el-table :data="liveImports" row-key="id" class="cartoon-snap-table" height="100%" empty-text="还没有章节快照">
          <el-table-column label="章节名称" min-width="180">
            <template #default="{ row }">
              <div class="cartoon-snap-title">
                <span>{{ row.chapter_title || '未命名章节' }}</span>
                <el-tag v-if="row.legacy_unpinned" size="small" class="cartoon-status-tag">未钉扎</el-tag>
                <el-tag v-else-if="row.package_version" size="small" type="success">故事包 v{{ row.package_version }}</el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="章节内容" width="240" class-name="cartoon-chapter-cell">
            <template #default="{ row }">
              <button type="button" class="cartoon-chapter-clamp" @click="openChapterBody(row)">{{ chapterPreview(row.body) || '还没有正文' }}</button>
            </template>
          </el-table-column>
          <el-table-column label="是否已有剧本" width="120">
            <template #default="{ row }">{{ hasScript(row) ? '有' : '无' }}</template>
          </el-table-column>
          <el-table-column label="场次数" width="88">
            <template #default="{ row }">{{ sceneCount(row) }}</template>
          </el-table-column>
          <el-table-column label="分镜数" width="88">
            <template #default="{ row }">{{ shotCountOf(row) }}</template>
          </el-table-column>
          <el-table-column width="130">
            <template #header>
              <span class="cartoon-col-hint">视频产物
                <el-tooltip content="左边是已有视频的镜头数，右边是该章节的镜头数。一个镜头有多条视频只计 1。" placement="top">
                  <el-icon><QuestionFilled /></el-icon>
                </el-tooltip>
              </span>
            </template>
            <template #default="{ row }">{{ productRatio(row, 'video') }}</template>
          </el-table-column>
          <el-table-column width="130">
            <template #header>
              <span class="cartoon-col-hint">图片产物
                <el-tooltip content="左边是已有图片的镜头数，右边是该章节的镜头数。一个镜头有多张图片只计 1。" placement="top">
                  <el-icon><QuestionFilled /></el-icon>
                </el-tooltip>
              </span>
            </template>
            <template #default="{ row }">{{ productRatio(row, 'image') }}</template>
          </el-table-column>
          <el-table-column label="执行中任务" min-width="140">
            <template #default="{ row }">{{ runningLabel(row) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="460" fixed="right" class-name="cartoon-ops-cell">
            <template #default="{ row }">
              <div class="cartoon-snap__actions">
                <el-button type="primary" :disabled="!canMake() || autoModeId === row.id || scriptBusy(row.id)" @click="generateScript(row)">生成剧本</el-button>
                <el-button-group>
                  <el-button :disabled="!canMake() || autoModeId === row.id || scriptBusy(row.id) || outlineBusy(row.id)" title="从剧本一直做到视频" @click="runFullAuto(row)">全流程</el-button>
                  <el-button type="primary" :disabled="!canMake() || scriptBusy(row.id) || outlineBusy(row.id)" title="先生成剧本，再按剧本拆分分镜" @click="runSemiAuto(row)">到分镜</el-button>
                </el-button-group>
                <el-button v-if="hasScript(row)" type="primary" plain @click="openScriptPage(row)">查看剧本</el-button>
                <el-button type="danger" plain :disabled="!canMake()" @click="removeSnapshot(row)">删除快照</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>

    <section v-show="step === 3" class="cartoon-module cartoon-script-page">
      <div class="cartoon-board__head" style="justify-content: space-between">
        <h3 class="cartoon-module__title" style="margin: 0">剧本</h3>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
          <el-button @click="goSnapshotPage">返回快照页</el-button>
          <el-button type="primary" plain @click="goShotsPage">镜头</el-button>
          <el-button type="danger" plain :disabled="!canStop" @click="stopWork">停止全部</el-button>
        </div>
      </div>
      <div class="cartoon-board">
        <aside class="cartoon-board__snaps">
          <p class="cartoon-board__label">章节快照</p>
          <el-empty v-if="!scriptBoardItems.length" description="还没有快照" />
          <div
            v-for="item in scriptBoardItems"
            :key="item.key"
            class="cartoon-board__snap"
            :class="{ 'is-active': item.key === selectedImportKey }"
            role="button"
            tabindex="0"
            @click="openScriptCard(item.key)"
            @keydown.enter="openScriptCard(item.key)"
          >
            <span class="cartoon-board__snap-title">{{ item.title }}</span>
            <el-tag v-if="item.hasScript" type="success" size="small">有剧本</el-tag>
            <span class="cartoon-board__snap-count">{{ item.count }} 镜</span>
          </div>
        </aside>
        <div v-loading="scriptSnapshotLoading" class="cartoon-board__main">
          <p v-if="!selectedImportKey" class="cartoon-module__hint">先在左侧选择一条章节快照。</p>
          <p v-else-if="!scriptSnapshot" class="cartoon-module__hint">{{ scriptSnapshotLoading ? '正在读取这一章…' : '这一章没有读到。' }}</p>
          <template v-else>
            <div class="cartoon-board__head">
              <el-button
                type="primary"
                plain
                :disabled="!canMake() || scriptBusy(scriptSnapshot.id)"
                :loading="scriptBusy(scriptSnapshot.id)"
                @click="generateScript(scriptSnapshot)"
              >重新生成剧本</el-button>
              <span v-if="paceText('script', scriptSnapshot.id)" class="cartoon-pace">{{ paceText('script', scriptSnapshot.id) }}</span>
              <el-button
                type="primary"
                :disabled="!canMake() || outlineBusy(scriptSnapshot.id) || !(scriptSnapshot.script_data?.scenes || []).length"
                :loading="outlineBusy(scriptSnapshot.id)"
                @click="generateShotOutline(scriptSnapshot)"
              >拆分分镜</el-button>
              <span v-if="paceText('outline', scriptSnapshot.id)" class="cartoon-pace">{{ paceText('outline', scriptSnapshot.id) }}</span>
              <el-button
                type="danger"
                plain
                :disabled="!canMake() || !scriptShotTotal"
                @click="clearScriptShots(scriptSnapshot)"
              >一键清除分镜</el-button>
            </div>
            <el-tabs v-if="activeScriptData" v-model="scriptTab" class="cartoon-script-tabs">
              <el-tab-pane label="概览" name="overview">
                <div class="cartoon-board__head cartoon-script__edithead">
                  <h4>概要</h4>
                  <el-button :disabled="!canMake()" @click="openScriptEdit">编辑</el-button>
                </div>
                <p v-if="activeScriptData.logline" class="cartoon-script__note">{{ activeScriptData.logline }}</p>
                <CartoonMarkdown :source="activeScriptData.summary || ''" empty-text="还没有概要" />
                <div class="cartoon-board__head">
                  <el-button :disabled="!canMake()" @click="openRoster('character')">新增人物</el-button>
                  <el-button :disabled="!canMake()" @click="openRoster('scene')">新增场景</el-button>
                  <el-button type="primary" plain :disabled="!canMake() || !missingRoster.length" @click="ensureRosterAssets">补齐缺少的资产</el-button>
                </div>
                <h4>人物</h4>
                <el-empty v-if="!(activeScriptData.characters || []).length" description="还没有人物" />
                <ul v-else class="cartoon-script__list">
                  <li v-for="(person, index) in activeScriptData.characters" :key="`${person.name}-${index}`">
                    <div>
                      <strong>{{ person.name }}</strong> — {{ person.look }}
                      <span v-if="!namedAsset('character', person.name)" class="cartoon-missing">缺少角色资产</span>
                    </div>
                    <p class="cartoon-script__note">{{ chapterNote('character', person) }}</p>
                  </li>
                </ul>
                <h4>所在场景</h4>
                <el-empty v-if="!scriptPlaces.length" description="还没有场景" />
                <ul v-else class="cartoon-script__list">
                  <li v-for="(place, index) in scriptPlaces" :key="`${place.name}-${index}`">
                    <div>
                      <strong>{{ place.name }}</strong>
                      <span v-if="place.note"> — {{ place.note }}</span>
                      <span v-if="!namedAsset('scene', place.name)" class="cartoon-missing">缺少场景资产</span>
                    </div>
                    <p class="cartoon-script__note">{{ chapterNote('scene', place) }}</p>
                  </li>
                </ul>
              </el-tab-pane>
              <el-tab-pane label="剧本详情" name="script">
                <CartoonMarkdown prose :source="activeScriptData.script_text || ''" empty-text="还没有剧本正文。点生成剧本后，这里显示按小说改好的剧本。" />
              </el-tab-pane>
              <el-tab-pane label="原文" name="source">
                <CartoonMarkdown prose :source="scriptSnapshot.body || ''" empty-text="还没有正文" />
              </el-tab-pane>
              <el-tab-pane :label="`场次（${(activeScriptData.scenes || []).length}）`" name="scenes">
                <el-empty v-if="!(activeScriptData.scenes || []).length" description="还没有场次" />
                <div
                  v-for="(scene, index) in (activeScriptData.scenes || [])"
                  :key="`${scene.title}-${index}`"
                  class="cartoon-script__scene"
                  :class="{ 'is-wardrobe': showWardrobe }"
                >
                  <div>
                    <strong>{{ index + 1 }}. {{ scene.title || '未命名场次' }}</strong>
                    <span v-if="scene.purpose" class="cartoon-script__note">{{ scene.purpose }}</span>
                    <p v-if="scene.source_start" class="cartoon-script__note">起：{{ scene.source_start }}</p>
                    <p v-if="scene.wardrobe" class="cartoon-script__note">服装：{{ scene.wardrobe }}</p>
                    <CartoonMarkdown :source="scene.summary || ''" />
                  </div>
                  <aside v-if="showWardrobe" class="cartoon-script__wardrobe">
                    <span>服装状态</span>
                    <p>{{ scene.wardrobe || '这一场还没有服装状态' }}</p>
                  </aside>
                </div>
              </el-tab-pane>
              <el-tab-pane :label="`分镜表（${scriptShotTotal}）`" name="shots">
                <div v-if="coverageNotices.length" class="cartoon-coverage">
                  <el-tag
                    v-for="(note, index) in coverageNotices"
                    :key="`${note.title}-${index}`"
                    type="warning"
                    class="cartoon-coverage__tag"
                    @click="openCoverage(note)"
                  >{{ note.label || note.title }}</el-tag>
                </div>
                <p class="cartoon-module__hint">与「镜头」页同一批数据。按情节分场，一场里的连续动作可以拆成十几条镜头。同一场只有第一镜是新的首帧，后面的镜头用上一镜尾帧。场次列用来确认这些镜头属于第几场。</p>
                <el-empty v-if="!scriptShotLoading && !scriptShotTotal" description="还没有分镜，请先点「拆分分镜」" />
                <el-table v-else v-loading="scriptShotLoading" class="cartoon-shot-table" :data="scriptShotRows" style="margin-top: 8px" row-key="id">
              <el-table-column label="镜头ID" width="168" fixed="left">
                <template #default="{ row }">
                  <span>{{ row.shot_code || row.id }}</span>
                  <el-button link type="primary" :disabled="!canMake()" @click.stop="openShotMove(row)">排序</el-button>
                </template>
              </el-table-column>
              <el-table-column label="场次" width="200">
                <template #default="{ row }">{{ sceneCell(row, activeScriptData) }}</template>
              </el-table-column>
              <el-table-column label="功能" min-width="220">
                <template #default="{ row }">
                  <div v-if="scenePurposes(row, activeScriptData).length" class="cartoon-purpose-tags">
                    <el-tag v-for="tag in scenePurposes(row, activeScriptData)" :key="tag" size="small">{{ tag }}</el-tag>
                  </div>
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column label="时长(秒)" width="110">
                <template #default="{ row }">{{ shotDurationLabel(row) }}</template>
              </el-table-column>
              <el-table-column label="主景别" width="180">
                <template #default="{ row }">{{ shotSizeText(row) }}</template>
              </el-table-column>
              <el-table-column label="主运镜" width="180">
                <template #default="{ row }">{{ cameraMoveText(row) }}</template>
              </el-table-column>
              <el-table-column label="涵盖的剧本内容" width="420">
                <template #default="{ row }"><ClampText title="涵盖的剧本内容" :text="row.description || ''" /></template>
              </el-table-column>
              <el-table-column label="对白" width="280">
                <template #default="{ row }"><ClampText title="对白" :text="row.dialogue || ''" /></template>
              </el-table-column>
              <el-table-column label="原文" width="280">
                <template #default="{ row }"><ClampText title="原文" :text="row.source_excerpt || ''" /></template>
              </el-table-column>
              <el-table-column v-if="showWardrobe" label="服装状态" width="280">
                <template #default="{ row }"><ClampText title="服装状态" :text="row.wardrobe_state || ''" /></template>
              </el-table-column>
              <el-table-column label="上镜尾帧" width="120">
                <template #default="{ row }">
                  <img v-if="row.first_frame_path" class="cartoon-frame-thumb" :style="frameBox(row, 'auto')" :src="frameSrc(row, 'auto')" alt="" />
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column label="指定首帧" width="120">
                <template #default="{ row }">
                  <img v-if="row.manual_frame_path" class="cartoon-frame-thumb" :style="frameBox(row, 'manual')" :src="frameSrc(row, 'manual')" alt="" />
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column label="提示词模型" width="240">
                <template #default="{ row }">
                  <div class="cartoon-prompt-models">
                    <p>视频 {{ promptModelText(row, 'positive_model') }}</p>
                    <p>首帧 {{ promptModelText(row, 'frame_start_model') }}</p>
                    <p>尾帧 {{ promptModelText(row, 'frame_end_model') }}</p>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="300" fixed="right" class-name="cartoon-ops-cell">
                <template #default="{ row }">
                  <el-button
                    link
                    type="primary"
                    :disabled="!canMake() || promptBusy(row.id) || row.disabled"
                    @click="expandOutlineRow(row)"
                  >生成分镜提示词</el-button>
                  <el-button link type="danger" :disabled="!canMake() || row.disabled" @click="removeShot(row)">删除</el-button>
                </template>
              </el-table-column>
                </el-table>
                <el-pagination
                  v-if="scriptShotTotal"
                  v-model:current-page="scriptPage"
                  v-model:page-size="scriptPageSize"
                  class="cartoon-pager"
                  :page-sizes="PAGE_SIZES"
                  :total="scriptShotTotal"
                  :layout="PAGER_LAYOUT"
                  @current-change="changeScriptShotPage"
                  @size-change="changeScriptShotSize"
                />
              </el-tab-pane>
            </el-tabs>
            <p v-else class="cartoon-module__hint">还没有剧本，请先生成剧本。</p>
          </template>
        </div>
      </div>
    </section>

    <section v-show="step === 4" class="cartoon-module cartoon-shot-page">
      <div class="cartoon-shot-head">
        <h3 class="cartoon-module__title">镜头</h3>
        <div class="cartoon-shot-head__side">
          <el-button type="primary" :disabled="!canMake() || !selectedBoard || autoRunning || promptBatchLive || runMark.videoLive" @click="openShotCreate">新增</el-button>
        </div>
      </div>
      <p class="cartoon-module__hint">先在左侧选一条快照，再点右上角新增。表单在抽屉里，打开时会清空。汇总各快照已写入的剧情段（每段 5—15 秒，按剧情需要取），不从剧本页自动跳转过来。</p>
      <el-tabs v-model="shotTab" class="cartoon-shot-tabs">
      <el-tab-pane label="镜头表" name="table">
      <div class="cartoon-board">
        <aside class="cartoon-board__snaps">
          <p class="cartoon-board__label">章节快照</p>
          <el-empty v-if="!boardItems.length" description="还没有快照" />
          <div
            v-for="item in boardItems"
            :key="item.key"
            class="cartoon-board__snap"
            :class="{ 'is-active': item.key === selectedImportKey }"
            role="button"
            tabindex="0"
            @click="openBoardCard(item.key)"
            @keydown.enter="openBoardCard(item.key)"
          >
            <span class="cartoon-board__snap-title">{{ item.title }}</span>
            <el-tag v-if="item.deleted" type="danger" size="small">已删除</el-tag>
            <el-tag v-else-if="item.removed" type="warning" size="small">上游已移除</el-tag>
            <span class="cartoon-board__snap-count">{{ item.count }} 镜</span>
            <el-button
              v-if="item.raw && hasScript(item.raw)"
              link
              type="primary"
              @click.stop="openScriptPage(item.raw)"
            >查看剧本</el-button>
            <el-button
              v-if="item.deleted || item.importId == null"
              link
              type="danger"
              :disabled="!canMake()"
              @click.stop="removeShotGroup(item)"
            >删除</el-button>
          </div>
        </aside>
        <div class="cartoon-board__main">
          <p v-if="!selectedBoard" class="cartoon-module__hint">先在左侧选择一条章节快照。</p>
          <div v-if="selectedBoard" class="cartoon-entry-actions">
            <el-button-group>
              <el-button @click="runAuto('prompt')">生成分镜提示词</el-button>
              <el-button :disabled="!selectedBoard?.importId" @click="openPromptFails()">查看失败原因</el-button>
              <el-button @click="resetAuto('prompt')">重置</el-button>
            </el-button-group>
            <el-button-group>
              <el-button @click="openVideoAuto">自动生成视频</el-button>
              <el-button @click="openVideoReset">重置</el-button>
            </el-button-group>
            <el-button-group>
              <el-button type="primary" plain @click="runAuto('all')">全自动执行</el-button>
              <el-button type="primary" plain @click="openAllReset">重置</el-button>
            </el-button-group>
            <el-button type="primary" plain :disabled="!selectedBoard" @click="openDirector">导演台</el-button>
          </div>
          <p v-if="selectedBoard && lastPromptSummary" class="cartoon-module__hint cartoon-prompt-summary">
            上次提示词：成功 {{ lastPromptSummary.succeeded }}，失败 {{ lastPromptSummary.failed }}，跳过 {{ lastPromptSummary.skipped }}
            <el-button v-if="lastPromptSummary.failed" link type="primary" @click="openPromptFails(true)">查看失败原因</el-button>
          </p>
          <p v-if="selectedBoard" class="cartoon-module__hint">自动生成视频、全自动和对应重置都按每个镜头已经挂上的生视频工作流提交，不另选，也不改镜头上的工作流。重置只是这一轮视频从 0 条重新计。次数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。停用的镜头不参与全流程、自动和全自动，提示词、首尾帧和视频都会跳过。已经生成的上镜尾帧仍给下一镜使用，只有这份尾帧不在时才按首帧提示词补首帧。任务开始后再改镜头工作流，不会影响这一轮。首帧先用指定首帧，没有再用上镜尾帧，都没有才按首尾帧工作流生成。尾帧先用指定尾帧；没有指定尾帧时，勾选尾帧才生成并交给下一镜，不勾选则截取成片最后一帧交给下一镜。</p>
          <el-table v-if="selectedBoard" class="cartoon-shot-table" :data="boardPageRows" style="margin-top: 12px" @selection-change="onDirectorPick">
            <el-table-column type="selection" width="42" fixed="left" />
            <el-table-column label="镜头ID" width="168" fixed="left">
              <template #default="{ row }">
                <span>{{ row.shot_code || row.id }}</span>
                <el-button link type="primary" :disabled="!canMake()" @click.stop="openShotMove(row)">排序</el-button>
              </template>
            </el-table-column>
            <el-table-column label="场次" width="200" fixed="left">
              <template #default="{ row }">{{ sceneCell(row, boardScript) }}</template>
            </el-table-column>
            <el-table-column label="时长" width="90" fixed="left">
              <template #default="{ row }">{{ shotDurationLabel(row, true) }}</template>
            </el-table-column>
            <el-table-column label="主景别" width="180">
              <template #default="{ row }">{{ shotSizeText(row) }}</template>
            </el-table-column>
            <el-table-column label="运镜" width="180">
              <template #default="{ row }">{{ cameraMoveText(row) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="140">
              <template #default="{ row }">
                <el-tag v-if="row.upstream_stale" size="small" type="warning">上游已变</el-tag>
                <el-tag v-if="hasOverride(row, 'dialogue')" size="small">台词已改</el-tag>
                <span v-if="!row.upstream_stale && !hasOverride(row, 'dialogue')">—</span>
              </template>
            </el-table-column>
            <el-table-column label="剧本信息" width="360">
              <template #default="{ row }"><ClampText title="剧本信息" :text="row.description || ''" /></template>
            </el-table-column>
            <el-table-column label="对白" width="280">
              <template #default="{ row }"><ClampText title="对白" :text="row.dialogue || ''" /></template>
            </el-table-column>
            <el-table-column label="原文" width="280">
              <template #default="{ row }"><ClampText title="原文" :text="row.source_excerpt || ''" /></template>
            </el-table-column>
            <el-table-column v-if="showWardrobe" label="服装状态" width="280">
              <template #default="{ row }"><ClampText title="服装状态" :text="row.wardrobe_state || ''" /></template>
            </el-table-column>
            <el-table-column label="上镜尾帧" width="120">
              <template #default="{ row }">
                <button
                  v-if="row.carry_frames?.length"
                  type="button"
                  class="cartoon-carry__item"
                  @click="openCarry(row, row.carry_frames[0].index)"
                >
                  <img :src="carrySrc(row, row.carry_frames[0])" :style="carryBox(row.carry_frames[0])" alt="" />
                </button>
                <el-image
                  v-else-if="row.first_frame_path"
                  class="cartoon-frame-thumb"
                  :style="frameBox(row, 'auto')"
                  :src="frameSrc(row, 'auto')"
                  fit="contain"
                  :preview-src-list="[frameSrc(row, 'auto')]"
                  preview-teleported
                  hide-on-click-modal
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="指定首帧" width="120">
              <template #default="{ row }">
                <el-image
                  v-if="row.manual_frame_path"
                  class="cartoon-frame-thumb"
                  :style="frameBox(row, 'manual')"
                  :src="frameSrc(row, 'manual')"
                  fit="contain"
                  :preview-src-list="[frameSrc(row, 'manual')]"
                  preview-teleported
                  hide-on-click-modal
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="指定尾帧" width="120">
              <template #default="{ row }">
                <el-image
                  v-if="row.end_frame_mtime"
                  class="cartoon-frame-thumb"
                  :style="frameBox(row, 'end')"
                  :src="frameEndSrc(row)"
                  fit="contain"
                  :preview-src-list="[frameEndSrc(row)]"
                  preview-teleported
                  hide-on-click-modal
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="视频提示词" width="520">
              <template #default="{ row }"><ClampText title="视频提示词" :text="row.prompt?.positive_zh || ''" /></template>
            </el-table-column>
            <el-table-column label="首尾帧提示词" width="420">
              <template #default="{ row }"><ClampText title="首尾帧提示词" :text="framePromptText(row.prompt)" /></template>
            </el-table-column>
            <el-table-column label="负向提示词" width="360">
              <template #default="{ row }"><ClampText title="负向提示词" :text="row.prompt?.negative_zh || ''" /></template>
            </el-table-column>
            <el-table-column label="关联资产" width="320">
              <template #default="{ row }">
                <div v-if="linkedAssetMarks(row).length" class="cartoon-asset-marks">
                  <span
                    v-for="item in linkedAssetMarks(row)"
                    :key="`${item.asset_id || 'x'}-${item.name}`"
                    class="cartoon-asset-mark is-have"
                  >{{ item.name }}</span>
                </div>
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="停用" width="132" fixed="right">
              <template #default="{ row }">
                <el-switch
                  :model-value="!row.disabled"
                  inline-prompt
                  active-text="启用"
                  inactive-text="停用"
                  :loading="shotSwitchingId === row.id"
                  :disabled="!canMake() || autoRunning || promptBatchLive || runMark.videoLive || shotSwitchingId === row.id"
                  @change="value => toggleShotEnabled(row, value)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="340" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" :disabled="!canMake() || row.disabled" @click.stop="openPromote(row)">提升台词</el-button>
                <el-button link type="primary" @click.stop="openShotDrawer(row, 'detail')">查看</el-button>
                <el-button-group>
                  <el-button link type="primary" :disabled="!canMake() || row.disabled" @click.stop="openShotDrawer(row, 'edit')">编辑</el-button>
                  <el-button link type="primary" :disabled="!canMake() || row.disabled" @click.stop="openShotDrawer(row, 'frames')">首尾帧</el-button>
                </el-button-group>
                <el-button link type="danger" :disabled="!canMake() || row.disabled" @click.stop="removeShot(row)">删除</el-button>
              </template>
            </el-table-column>
            </el-table>
            <el-pagination
              v-if="selectedBoard && boardShots.length"
              v-model:current-page="boardPage"
              v-model:page-size="boardPageSize"
              class="cartoon-pager"
              :page-sizes="PAGE_SIZES"
              :total="boardShots.length"
              :layout="PAGER_LAYOUT"
              @size-change="boardPage = 1"
            />
        </div>
      </div>
      </el-tab-pane>
      <el-tab-pane label="首尾帧" name="frames">
        <div class="cartoon-frame-board-pane">
          <div class="cartoon-frame-board-bar">
            <el-button type="primary" :disabled="!canMake() || !selectedBoard || !boardShots.length" @click="openFrameBoard">一键生成</el-button>
            <el-button :disabled="!canMake() || !selectedBoard || !boardShots.length" :loading="frameBoardConfirming" @click="confirmFrameBoard">确认</el-button>
            <p class="cartoon-module__hint">每张卡片是一条镜头的首帧和尾帧。编辑打开首尾帧抽屉，保存提示词、工作流、分辨率和这一侧勾选的 RefMod 图。首帧、尾帧按保存的内容只生成这一侧，写到本次首帧或本次尾帧。取上镜尾帧只改这一张卡片的首帧，用上一镜在这一页上的本次尾帧，没有本次尾帧时再用上一镜的指定尾帧。确认后才写成对应镜头的指定首帧和指定尾帧。</p>
          </div>
          <p v-if="!selectedBoard" class="cartoon-module__hint">先在镜头表左侧选择一条章节快照。</p>
          <el-empty v-else-if="!boardShots.length" description="这条快照还没有镜头" />
          <div v-else class="cartoon-frame-board">
            <article v-for="row in boardShots" :key="row.id" class="cartoon-frame-card">
              <header class="cartoon-frame-card__head">
                <span class="cartoon-frame-card__code">{{ row.shot_code || row.id }}</span>
                <el-button-group>
                  <el-button size="small" :disabled="!canMake() || row.disabled" @click="openShotDrawer(row, 'frames')">编辑</el-button>
                  <el-button size="small" :disabled="!canMake() || row.disabled || !hasCarryStart(row)" @click="takeCarryFrame(row)">取上镜尾帧</el-button>
                  <el-button size="small" :disabled="!canMake() || row.disabled" :loading="sideBusy(row, 'start')" @click="generateBoardSide(row, 'start')">首帧</el-button>
                  <el-button size="small" :disabled="!canMake() || row.disabled" :loading="sideBusy(row, 'end')" @click="generateBoardSide(row, 'end')">尾帧</el-button>
                </el-button-group>
              </header>
              <div class="cartoon-frame-card__pair">
                <figure class="cartoon-frame-card__shot">
                  <el-image
                    v-if="shownBoardStart(row).src"
                    :src="shownBoardStart(row).src"
                    fit="contain"
                    :preview-src-list="[shownBoardStart(row).src]"
                    preview-teleported
                    hide-on-click-modal
                  />
                  <div v-else class="cartoon-frame-card__empty">还没有首帧</div>
                  <figcaption>{{ shownBoardStart(row).label }}</figcaption>
                </figure>
                <figure class="cartoon-frame-card__shot">
                  <el-image
                    v-if="shownBoardEnd(row).src"
                    :src="shownBoardEnd(row).src"
                    fit="contain"
                    :preview-src-list="[shownBoardEnd(row).src]"
                    preview-teleported
                    hide-on-click-modal
                  />
                  <div v-else class="cartoon-frame-card__empty">还没有尾帧</div>
                  <figcaption>{{ shownBoardEnd(row).label }}</figcaption>
                </figure>
              </div>
            </article>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="执行记录" name="log">
        <el-empty v-if="!recordRows.length" description="还没有执行记录" />
        <template v-else>
          <el-table :data="recordPageRows">
            <el-table-column label="时间" width="188" prop="at" fixed="left" />
            <el-table-column label="镜头" width="120" prop="shotCode" />
            <el-table-column label="执行内容" width="140" prop="action" />
            <el-table-column label="结果" width="100">
              <template #default="{ row }">
                <el-tag :type="recordTag(row.result)" size="small">{{ row.result }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="反馈">
              <template #default="{ row }"><ClampText title="反馈" :text="row.reason || ''" /></template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-model:current-page="recordPage"
            v-model:page-size="recordPageSize"
            class="cartoon-pager"
            :page-sizes="PAGE_SIZES"
            :total="recordRows.length"
            :layout="PAGER_LAYOUT"
            @size-change="recordPage = 1"
          />
        </template>
      </el-tab-pane>
      </el-tabs>
    </section>

    <el-drawer v-model="shotCreateOpen" title="新增镜头" size="640px" append-to-body>
      <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="addShot">
        <el-form-item label="插在这个镜头后面">
          <el-select v-model="shot.after_shot_id" clearable filterable placeholder="不选则放在最后" style="width: 100%">
            <el-option v-for="row in boardShots" :key="row.id" :label="shotPickLabel(row)" :value="row.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="主景别">
          <el-select v-model="shot.shot_sizes" multiple collapse-tags style="width: 100%" placeholder="多选景别">
            <el-option v-for="item in meta.shot_sizes" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="运镜">
          <el-select v-model="shot.camera_moves" multiple collapse-tags style="width: 100%" placeholder="多选运镜">
            <el-option v-for="item in meta.camera_moves" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述"><el-input v-model="shot.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="视频提示词"><el-input v-model="shot.positive_zh" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="首帧提示词"><el-input v-model="shot.frame_start_zh" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="尾帧提示词"><el-input v-model="shot.frame_end_zh" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <div class="cartoon-drawer-footer__actions">
          <el-button type="primary" :disabled="!canMake() || autoRunning || promptBatchLive || runMark.videoLive" @click="addShot">创建</el-button>
        </div>
      </template>
    </el-drawer>
    <el-dialog v-model="shotMoveOpen" title="调整顺序" width="480px" append-to-body>
      <p class="cartoon-module__hint">把 {{ shotMoveCode }} 放到所选镜头的下一个。镜头编号不变。</p>
      <el-select v-model="shotMoveAfter" filterable placeholder="选择镜头" style="width: 100%">
        <el-option v-for="row in shotMoveTargets" :key="row.id" :label="shotPickLabel(row)" :value="row.id" />
      </el-select>
      <template #footer>
        <el-button @click="shotMoveOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake() || !shotMoveAfter" @click="confirmShotMove">确定</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="frameBoardOpen" title="一键生成首尾帧" width="520px" append-to-body :close-on-click-modal="false">
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="生成哪些帧">
          <el-select v-model="frameBoardSides" multiple style="width: 100%" placeholder="选择首帧、尾帧">
            <el-option label="首帧" value="start" />
            <el-option label="尾帧" value="end" />
          </el-select>
        </el-form-item>
        <el-form-item label="生图工作流">
          <el-select v-model="frameBoardWorkflowId" filterable placeholder="选择生图工作流" style="width: 100%" :loading="frameBoardLoading" @change="syncFrameBoardSize">
            <el-option-group label="文生图">
              <el-option v-for="item in frameBoardTextWorkflows" :key="`board-text-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
            <el-option-group label="图生图">
              <el-option v-for="item in frameBoardEditWorkflows" :key="`board-edit-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
          <p class="cartoon-module__hint">文生图和图生图都会列出来。反推和改图不在这里。</p>
        </el-form-item>
        <el-form-item :label="frameBoardH3 ? '分辨率' : '宽高'">
          <el-select v-if="frameBoardH3" v-model="frameBoardSizeChoice" filterable style="width: 100%">
            <el-option v-for="item in frameBoardSizeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div v-else class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="frameBoardWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="frameBoardHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="frameBoardOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!frameBoardSides.length || !frameBoardWorkflowId" :loading="frameBoardRunning" @click="runFrameBoard">生成</el-button>
      </template>
    </el-dialog>
    <el-drawer v-model="generateOpen" :title="shotDrawerTitle" size="640px" append-to-body>
      <RegionLoad pane>
      <ShotGeneratePage
        v-if="generateOpen"
        ref="shotPanel"
        plain
        :key="`${generateShotId}-${shotDrawerSurface}`"
        :mode="shotDrawerMode"
        :surface="shotDrawerSurface"
        :initial-tab="shotDrawerTab"
        :shot-id-override="generateShotId"
        @saved="load"
        @running="onShotRunning"
      />
      </RegionLoad>
      <template #footer>
        <div class="cartoon-drawer-footer">
          <el-progress
            v-if="shotPanel?.jobLive"
            :percentage="shotPanel.jobPercent"
            :indeterminate="shotPanel.jobWaiting"
            :stroke-width="8"
            color="#2f8a5b"
          />
          <p v-if="shotPanel?.jobLive" class="cartoon-module__hint">{{ shotPanel.jobHeading }} {{ shotPanel.jobNote }}</p>
          <template v-if="shotDrawerMode === 'detail'">
            <div class="cartoon-drawer-footer__actions">
              <el-button v-if="shotPanel?.jobLive || shotPanel?.generating" type="danger" plain @click="shotPanel?.haltJob()">停止</el-button>
              <el-button type="primary" :disabled="!canMake() || shotPanel?.jobLive || shotPanel?.generating || viewedShot?.disabled" :loading="shotPanel?.generating || shotPanel?.jobLive" @click="shotPanel?.generate()">生成</el-button>
              <el-button @click="shotPanel?.openAssets()">查看资产</el-button>
              <el-button @click="openShotOutputs">查看产物</el-button>
            </div>
          </template>
          <div v-else class="cartoon-drawer-footer__actions">
            <el-button type="primary" :disabled="!canMake()" :loading="shotPanel?.savingAssets" @click="shotDrawerSurface === 'frames' ? shotPanel?.saveFrame() : shotPanel?.saveAssets()">保存</el-button>
          </div>
        </div>
      </template>
    </el-drawer>
    <el-dialog v-model="snapshotDeleteOpen" title="批量删除" width="560px" append-to-body :close-on-click-modal="false">
      <p class="cartoon-module__hint">删除选中的快照，并一起去掉这些快照上的剧本、场次、镜头、提示词和产物。正在执行的快照不能删。</p>
      <el-form label-position="top">
        <el-form-item label="快照">
          <el-select v-model="snapshotDeleteIds" multiple filterable collapse-tags placeholder="选择快照" style="width: 100%">
            <el-option v-for="item in liveImports" :key="item.id" :label="item.chapter_title || '未命名章节'" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="snapshotDeleteOpen = false">取消</el-button>
        <el-button type="danger" :disabled="!snapshotDeleteIds.length || snapshotDeleting" :loading="snapshotDeleting" @click="submitSnapshotDelete">确认删除</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="batchOpen" :title="batchMode === 'video' ? '批量视频' : '批量生成'" width="640px" append-to-body :close-on-click-modal="false">
      <p class="cartoon-module__hint">按所选快照一轮一轮做。一个快照里勾选的步骤全部结束，才开始下一个快照。</p>
      <el-form label-position="top">
        <el-form-item label="快照">
          <el-select v-model="batchImportIds" multiple filterable collapse-tags placeholder="选择快照" style="width: 100%">
            <el-option v-for="item in liveImports" :key="item.id" :label="item.chapter_title || '未命名章节'" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="功能">
          <el-checkbox-group v-model="batchSteps" class="cartoon-batch-steps">
            <el-checkbox v-for="item in batchStepOptions" :key="item.value" :value="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item v-if="batchSteps.includes('assets')" label="资产生图">
          <el-select v-model="batchAssetWorkflowId" filterable placeholder="选择文生图工作流" style="width: 100%" @change="syncBatchSize('asset')">
            <el-option v-for="item in batchImageWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="batchAssetWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="batchAssetHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item v-if="batchSteps.includes('video')" label="生成视频">
          <el-select v-model="batchVideoWorkflowId" filterable placeholder="选择生视频工作流" style="width: 100%" @change="syncBatchSize('video')">
            <el-option v-for="item in batchVideoWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="batchVideoWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="batchVideoHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item v-if="batchSteps.includes('video')" label="脸部修复">
          <el-switch v-model="batchFace" />
          <p class="cartoon-module__hint">打开后，视频解码出来先修脸再合成。关掉则解码结果直接合成。导演台仍用自己的开关。</p>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchOpen = false">取消</el-button>
        <el-button type="warning" plain :disabled="!batchReady" :loading="batchStarting" @click="submitSnapshotBatch(true)">重置</el-button>
        <el-button type="primary" :disabled="!batchReady" :loading="batchStarting" @click="submitSnapshotBatch(false)">开始</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="promptFailOpen" title="提示词失败原因" width="760px" append-to-body>
      <p v-if="lastPromptSummary" class="cartoon-module__hint">成功 {{ lastPromptSummary.succeeded }}，失败 {{ lastPromptSummary.failed }}，跳过 {{ lastPromptSummary.skipped }}</p>
      <div class="cartoon-page-extra" style="margin-bottom: 12px">
        <el-button :loading="promptFailLoading" @click="loadPromptFails">读取已保存的错误记录</el-button>
      </div>
      <el-table v-if="promptFailRows.length" v-loading="promptFailLoading" :data="promptFailRows" max-height="420">
        <el-table-column label="镜头" width="140" prop="shot_code" />
        <el-table-column label="步骤" width="140" prop="title" />
        <el-table-column label="原因" min-width="280">
          <template #default="{ row }">{{ row.reason || '失败' }}</template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!promptFailLoading && !promptFailRows.length" description="没有失败记录" />
    </el-dialog>
    <el-dialog v-model="videoAutoOpen" title="自动生成视频" width="480px" :close-on-click-modal="false">
      <p class="cartoon-module__hint">本次只执行下拉框里勾选的镜头，并按镜头顺序排列。每个镜头用自己已经挂上的生视频工作流。首帧先用指定首帧，没有再用上镜尾帧，都没有才按首尾帧工作流生成。尾帧先用指定尾帧，没有才按下面的选项决定要不要生成。任务开始后，再改镜头上的工作流，不会影响这一轮。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="镜头ID">
          <el-select
            v-model="videoAutoIds"
            multiple
            collapse-tags
            collapse-tags-tooltip
            filterable
            placeholder="选择镜头ID"
            style="width: 100%"
          >
            <template #header>
              <el-checkbox v-model="videoAutoAll" :indeterminate="videoAutoSome" @change="toggleVideoAutoAll">全选</el-checkbox>
            </template>
            <el-option
              v-for="row in boardShots"
              :key="row.id"
              :label="row.disabled ? `${row.shot_code || row.id}（已停用）` : (row.shot_code || String(row.id))"
              :value="row.id"
              :disabled="row.disabled"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="是否生成尾帧">
          <el-checkbox v-model="videoAutoGenerateEnd">生成尾帧</el-checkbox>
          <p class="cartoon-module__hint">有指定尾帧就用指定尾帧，这一轮不再生成尾帧。没有指定尾帧时，勾选后按工作流生成这一镜尾帧，交给视频，并作为下一镜的上镜尾帧。不勾选则不传尾帧，视频完成后截取成片最后一帧，作为下一镜的上镜尾帧。</p>
        </el-form-item>
        <el-form-item label="脸部修复">
          <el-switch v-model="videoAutoFace" />
          <p class="cartoon-module__hint">打开后，视频解码出来先修脸再合成。关掉则解码结果直接合成。导演台仍用自己的开关。</p>
        </el-form-item>
      </el-form>
      <p class="cartoon-module__hint">{{ videoAutoHint }}</p>
      <template #footer>
        <el-button @click="videoAutoOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!videoAutoIds.length" @click="confirmVideoAuto">开始生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="allResetOpen" class="cartoon-dialog" title="重置全自动" width="480px" append-to-body :close-on-click-modal="false">
          <p class="cartoon-module__hint">会重写当前快照里每一条镜头的提示词，已经写好的也会覆盖。然后按下面的次数，用每个镜头自己挂的生视频工作流重新生成。次数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。重置只是这一轮视频从 0 条重新计，不改工作流。首帧先用指定首帧，没有再用上镜尾帧。尾帧先用指定尾帧。已经有的视频会保留。这一轮新视频接在已有尾帧后面，下一镜用上一镜这一轮新尾帧，也就是全部尾帧的最后几条。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="每个镜头的生成次数">
          <el-input-number v-model="allResetCount" :min="1" :max="8" :step="1" :precision="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="是否生成尾帧">
          <el-checkbox v-model="allResetGenerateEnd">生成尾帧</el-checkbox>
          <p class="cartoon-module__hint">有指定尾帧就用指定尾帧，这一轮不再生成尾帧。没有指定尾帧时，勾选后按工作流生成这一镜尾帧，交给视频，并作为下一镜的上镜尾帧。不勾选则不传尾帧，视频完成后截取成片最后一帧，作为下一镜的上镜尾帧。</p>
        </el-form-item>
        <el-form-item label="脸部修复">
          <el-switch v-model="allResetFace" />
          <p class="cartoon-module__hint">打开后，视频解码出来先修脸再合成。关掉则解码结果直接合成。导演台仍用自己的开关。</p>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="allResetOpen = false">取消</el-button>
        <el-button type="primary" @click="confirmAllReset">重新生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="videoResetOpen" class="cartoon-dialog" title="重新生成视频" width="480px" append-to-body :close-on-click-modal="false">
          <p class="cartoon-module__hint">会给当前快照里每一条镜头按次数，用各自已经挂上的生视频工作流再生成。次数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。重置只是这一轮视频从 0 条重新计，不改工作流。首帧先用指定首帧，没有再用上镜尾帧。尾帧先用指定尾帧。已经有的视频会保留。这一轮新视频接在已有尾帧后面，下一镜用上一镜这一轮新尾帧，也就是全部尾帧的最后几条。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="每个镜头的生成次数">
          <el-input-number v-model="videoResetCount" :min="1" :max="8" :step="1" :precision="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="是否生成尾帧">
          <el-checkbox v-model="videoResetGenerateEnd">生成尾帧</el-checkbox>
          <p class="cartoon-module__hint">有指定尾帧就用指定尾帧，这一轮不再生成尾帧。没有指定尾帧时，勾选后按工作流生成这一镜尾帧，交给视频，并作为下一镜的上镜尾帧。不勾选则不传尾帧，视频完成后截取成片最后一帧，作为下一镜的上镜尾帧。</p>
        </el-form-item>
        <el-form-item label="首尾帧生图工作流">
          <el-select v-model="videoResetFrameId" clearable filterable placeholder="不选则沿用上次的首尾帧工作流" style="width: 100%" :loading="videoResetLoading">
            <el-option-group label="文生图">
              <el-option v-for="item in videoResetTextWorkflows" :key="`reset-text-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
            <el-option-group label="图生图">
              <el-option v-for="item in videoResetEditWorkflows" :key="`reset-edit-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
          <p class="cartoon-module__hint">可以不选。选了只决定这一轮补首尾帧用哪条生图工作流，不改镜头上已经挂好的生视频工作流。</p>
        </el-form-item>
        <el-form-item label="脸部修复">
          <el-switch v-model="videoResetFace" />
          <p class="cartoon-module__hint">打开后，视频解码出来先修脸再合成。关掉则解码结果直接合成。导演台仍用自己的开关。</p>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="videoResetOpen = false">取消</el-button>
        <el-button type="primary" @click="confirmVideoReset">重新生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="carryOpen" class="cartoon-dialog" :title="carryTitle" width="720px" append-to-body>
      <img v-if="carryFrame && carryShot" class="cartoon-carry__full" :src="carrySrc(carryShot, carryFrame)" alt="" />
      <div class="cartoon-carry__nav">
        <el-button :disabled="carryAt <= 0" @click="stepCarry(-1)">上一条</el-button>
        <span>{{ carryAt + 1 }} / {{ carryList.length }}</span>
        <el-button :disabled="carryAt >= carryList.length - 1" @click="stepCarry(1)">下一条</el-button>
      </div>
    </el-dialog>
    <el-dialog v-model="fullAutoOpen" class="cartoon-dialog" title="全流程" width="560px" append-to-body :close-on-click-modal="false">
      <p class="cartoon-module__hint">这次会按顺序做到视频。人物出两张参考图：面部特写和全身全景。场景出一张全景，不再出多视角。每个镜头用自己已经挂上的生视频工作流，这里不另选。</p>
      <el-checkbox v-model="fullAutoFresh">全新</el-checkbox>
      <p v-if="fullAutoFresh" class="cartoon-module__hint">勾选后会重新生成剧本、分镜、提示词、首尾帧和视频。已经有设定图的资产会保留，不会重画，也不会改已有说明。</p>
      <p v-else class="cartoon-module__hint">不勾选时，已经有的剧本、分镜、提示词和图片会跳过。每个镜头已有的视频少于下面的条数时，会补到这个条数。</p>
      <p v-if="fullAutoFresh && fullAutoShotCount" class="cartoon-module__hint">当前快照已有 {{ fullAutoShotCount }} 条分镜，开始后会按新剧本替换。</p>
      <el-form label-position="top">
        <el-form-item label="人物和场景设定图">
          <el-select v-model="fullAutoAssetId" filterable placeholder="选择生图工作流" style="width: 100%" :loading="fullAutoLoading" @change="syncFullAutoSize('asset')">
            <el-option v-for="item in fullAutoTextWorkflows" :key="`asset-${item.id}`" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="fullAutoAssetWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="fullAutoAssetHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item label="首尾帧">
          <el-select v-model="fullAutoFrameId" filterable placeholder="选择生图工作流" style="width: 100%" :loading="fullAutoLoading" @change="syncFullAutoSize('frame')">
            <el-option-group label="文生图">
              <el-option v-for="item in fullAutoTextWorkflows" :key="`frame-text-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
            <el-option-group label="图生图">
              <el-option v-for="item in fullAutoEditWorkflows" :key="`frame-edit-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
          <p v-if="fullAutoFrameRefCap" class="cartoon-module__hint">这条图生图最多 {{ fullAutoFrameRefCap }} 张参考图。生成首尾帧时，会先补齐这一镜需要的人物和场景设定图，再按这个上限送进去，人物优先，场景占最后一格。</p>
          <p v-else-if="fullAutoFrameId" class="cartoon-module__hint">这条是文生图，首尾帧只按提示词生成，不使用参考图。</p>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="fullAutoFrameWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="fullAutoFrameHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item label="每个镜头的视频条数">
          <el-input-number v-model="fullAutoVideoCount" :min="1" :max="8" :step="1" :precision="0" controls-position="right" />
          <p v-if="fullAutoFresh" class="cartoon-module__hint">每个镜头这一轮新生成这么多条，接在已有视频后面。条数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。下一镜用上一镜这一轮新尾帧，也就是全部尾帧的最后几条。没有对应尾帧时再单独生成首帧。</p>
          <p v-else class="cartoon-module__hint">每个镜头这一轮生成这么多条视频，默认 1 条，最多 8 条。条数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。没有指定首帧时，从已有视频的下一条开始接上一镜同序号尾帧。尾帧不够的那一条再单独生成首帧，不占用指定首帧。</p>
        </el-form-item>
        <el-form-item label="是否生成尾帧">
          <el-checkbox v-model="fullAutoGenerateEnd">生成尾帧</el-checkbox>
          <p class="cartoon-module__hint">有指定尾帧就用指定尾帧，这一轮不再生成尾帧。没有指定尾帧时，勾选后按工作流生成这一镜尾帧，交给视频，并作为下一镜的上镜尾帧。不勾选则不传尾帧，视频完成后截取成片最后一帧，作为下一镜的上镜尾帧。</p>
        </el-form-item>
        <el-form-item label="脸部修复">
          <el-switch v-model="fullAutoFace" />
          <p class="cartoon-module__hint">打开后，视频解码出来先修脸再合成。关掉则解码结果直接合成。导演台仍用自己的开关。</p>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fullAutoOpen = false">取消</el-button>
        <el-button type="primary" :loading="fullAutoStarting" :disabled="!fullAutoReady" @click="submitFullAuto">开始</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="promptFormOpen" class="cartoon-dialog" title="生成分镜提示词" width="920px" append-to-body destroy-on-close>
      <div class="cartoon-prompt-tabs-row">
      <div class="cartoon-prompt-tabs" role="tablist">
        <button
          v-for="item in promptFormParts"
          :key="item.key"
          type="button"
          role="tab"
          :class="{ 'is-active': promptFormPart === item.key }"
          :aria-selected="promptFormPart === item.key"
          @mousedown.prevent
          @click="switchPromptFormPart(item.key)"
        >{{ item.label }}</button>
      </div>
      <span v-if="promptFormPace" class="cartoon-pace">{{ promptFormPace }}</span>
      </div>
      <PromptDraftForm
        v-if="promptFormShot"
        :project-id="projectKey()"
        :import-id="promptFormImportId"
        :shot-id="promptFormShot.id"
        :part="promptFormPart"
        preserve-on-part
        @saved="load"
      />
    </el-dialog>
    <el-dialog v-model="promoteVisible" title="提升到叙事工作台" width="520px">
      <p class="cartoon-module__hint">镜头对白是拆分进生产稿的句子，可以已经和小说不一样。原句必须是钉扎章节里的一整句，改后才是要写回小说的新句子。应用发生在叙事工作台，这里的生产稿不会被改回去。</p>
      <el-form label-position="top">
        <el-form-item label="当前镜头对白"><el-input :model-value="promoteDialogue" type="textarea" :rows="3" readonly /></el-form-item>
        <el-form-item label="原句">
          <el-input v-model="promoteBefore" type="textarea" :rows="3" />
          <p class="cartoon-module__hint">{{ promoteMatched ? '这一句能在钉扎章节里对上。' : '钉扎章节里没有和当前对白相同的句子，请从钉扎正文抄一整句。' }}</p>
        </el-form-item>
        <el-form-item label="改后"><el-input v-model="promoteAfter" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="promoteVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake()" @click="submitPromote">提交</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="coverageOpen" class="cartoon-dialog" :title="coverageNote.title || '说明'" width="640px" append-to-body>
      <p class="cartoon-coverage__body">{{ coverageNote.reason }}</p>
    </el-dialog>
    <el-dialog v-model="chapterBodyOpen" class="cartoon-dialog cartoon-body-dialog" :title="chapterBodyTitle" width="70%" append-to-body>
      <CartoonMarkdown prose :source="chapterBodyText" empty-text="还没有正文" />
    </el-dialog>
    <el-drawer v-model="scriptEditOpen" title="编辑概要" size="640px" append-to-body>
      <el-form label-position="top">
        <p style="margin: 0 0 12px; color: #5c6b62; font-size: 13px">点保存时，镜头里空着的说明会补上；生图、生视频各自只补空着的那一种工作流。点重置时，这一剧本下全部镜头的说明改成当前表单。选了生图就改每镜的生图工作流，选了生视频就改每镜的生视频工作流，两种互不影响。自动任务和重置都不会改镜头上已经挂好的生视频工作流。</p>
        <el-form-item v-for="(person, index) in scriptDraft.characters" :key="`person-${person.name}-${index}`" :label="`角色说明·${person.name}`">
          <el-input v-model="person.stage_note" type="textarea" :rows="2" maxlength="500" placeholder="留空则使用该角色的资产说明。有需要再写这一章不一样的地方" />
        </el-form-item>
        <el-form-item v-for="(place, index) in scriptDraft.places" :key="`place-${place.name}-${index}`" :label="`场景说明·${place.name}`">
          <el-input v-model="place.stage_note" type="textarea" :rows="2" maxlength="500" placeholder="留空则使用该场景的资产说明。有需要再写这一章不一样的地方" />
        </el-form-item>
        <el-form-item label="生成类型">
          <el-button :type="bulkMedia === 'image' ? 'primary' : 'default'" @click="bulkMedia = 'image'">生图</el-button>
          <el-button :type="bulkMedia === 'video' ? 'primary' : 'default'" @click="bulkMedia = 'video'">生视频</el-button>
        </el-form-item>
        <el-form-item label="工作流">
          <el-select v-model="bulkWorkflowId" clearable filterable :placeholder="bulkMedia === 'image' ? '不选则不改生图工作流' : '不选则不改生视频工作流'" style="width: 100%">
            <el-option v-for="item in bulkWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scriptEditOpen = false">取消</el-button>
        <el-button :loading="scriptSaving" @click="saveScriptEdit('reset')">重置</el-button>
        <el-button type="primary" :loading="scriptSaving" @click="saveScriptEdit('fill')">保存</el-button>
      </template>
    </el-drawer>
    <el-dialog v-model="rosterOpen" :title="rosterKind === 'character' ? '新增人物' : '新增场景'" width="480px">
      <el-form label-position="top">
        <el-form-item :label="rosterKind === 'character' ? '人物名称' : '场景名称'">
          <el-input v-model="rosterForm.name" />
        </el-form-item>
        <el-form-item :label="rosterKind === 'character' ? '外观' : '场景说明'">
          <el-input v-model="rosterForm.detail" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rosterOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake()" @click="submitRoster">保存</el-button>
      </template>
    </el-dialog>
  </PageShell>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { QuestionFilled } from '@element-plus/icons-vue';
import PageShell from '../components/PageShell.vue';
import FlowSteps from '../components/FlowSteps.vue';
import NovelBriefPanel from '../components/NovelBriefPanel.vue';
import CartoonMarkdown from '../components/CartoonMarkdown.vue';
import CopyBlocks from '../components/CopyBlocks.vue';
import ShotGeneratePage from './ShotGeneratePage.vue';
import RegionLoad from '../components/RegionLoad.vue';
import { useRegionLoad } from '../lib/useRegionLoad.js';
import { autoRunMark, rememberAutoRun } from '../lib/autoRunMark.js';
import ClampText from '../components/ClampText.vue';
import PromptDraftForm from '../components/PromptDraftForm.vue';
import StyleClassFields from '../components/StyleClassFields.vue';
import { groupVisualStyles } from '../utils/visualStyles.js';
import { request, resolveApiBase } from '../services/apiConfig.js';
import { clearLlmPin, pinLlmSession } from '../utils/llmProfileSession.js';
import { canMake } from '../lib/appAccess.js';
import { isLocalType, supportsAv, TOPIC_OPTIONS, topicsOfProject } from '../lib/contentTypes.js';
import { uncoveredScenes } from '../utils/sceneCoverage.js';
import { framePromptText, hasPromptSet } from '../lib/framePrompt.js';
import { h3ImageSizeOptions } from '../lib/h3ImageSize.js';
import { PAGE_SIZES, PAGER_LAYOUT } from '../lib/pager.js';
import { fitDurationSec, promptCoveredMs } from '../lib/promptDuration.js';
import { createPulseGate } from '../lib/dataPulse.js';

const emit = defineEmits([ 'saved' ]);
const props = defineProps({
  forcedStep: { type: Number, default: 0 },
  navTarget: { type: String, default: '' },
  launchShotId: { type: String, default: '' },
  pipelineRunning: { type: Boolean, default: false },
  pipelineRun: { type: Object, default: null },
  stopAllToken: { type: Number, default: 0 },
  liveStop: { type: Object, default: null },
});
const route = useRoute();
const router = useRouter();
let heldProjectId = '';
let jobLock = '';
let jobLockCount = 0;
function projectKey() {
  if (jobLock) return jobLock;
  const live = String(route.params.id || '');
  if (live) heldProjectId = live;
  return heldProjectId;
}
function lockJob() {
  const live = String(route.params.id || '');
  if (live) heldProjectId = live;
  if (!heldProjectId) return 0;
  jobLock = heldProjectId;
  jobLockCount += 1;
  return jobLockCount;
}
function unlockJob(token) {
  if (!token) return;
  jobLockCount = Math.max(0, jobLockCount - 1);
  if (!jobLockCount) jobLock = '';
}
const region = useRegionLoad();
const steps = [
  { step: 1, title: '项目' },
  { step: 2, title: '快照' },
  { step: 3, title: '剧本' },
  { step: 4, title: '镜头' },
];
const flowBusy = computed(() => props.pipelineRunning);
const embedded = computed(() => props.forcedStep > 0);
const step = ref(props.forcedStep || Number(route.query.step) || 1);
watch(() => props.forcedStep, (value) => {
  if (!value) return;
  if (value === 2 && step.value === 3) return;
  step.value = value;
});
watch(() => props.navTarget, (value) => {
  const id = String(value || '').split(':')[0];
  if (id === 'storyboard') step.value = 4;
  else if (id === 'script') step.value = 2;
  else if (id === 'input') step.value = 1;
});
watch(step, (value, prev) => {
  if (value === 3 && prev !== 3) ensureScriptSnapshot();
});
const detail = ref(null);
const novels = ref([]);
const chapters = ref([]);
const meta = reactive({ visual_styles: [], style_classes: [], shot_sizes: [ '中景' ], camera_moves: [ '固定' ], topic_options: TOPIC_OPTIONS });
const styleGroups = computed(() => groupVisualStyles(meta.visual_styles));
const projectForm = reactive({ name: '', source_novel_id: '', visual_style: '', style_layers: {}, topics: [], era_note: '' });
const chapterId = ref('');
const snapSourceTab = ref('pull');
const pullingAll = ref(false);
const packageDesk = ref(null);
const packageVersion = ref(null);
const promoteVisible = ref(false);
const promoteBefore = ref('');
const promoteAfter = ref('');
const promoteDialogue = ref('');
const promoteMatched = ref(false);
const promoteShotId = ref(null);
const shotDrawerMode = ref('detail');
const shotDrawerSurface = ref('edit');
const shotDrawerTitle = computed(() => {
  if (shotDrawerSurface.value === 'frames') return '首尾帧';
  return shotDrawerMode.value === 'edit' ? '编辑镜头' : '镜头详情';
});
const shotCreateOpen = ref(false);
const shotMoveOpen = ref(false);
const shotMoveId = ref(null);
const shotMoveImport = ref(null);
const shotMoveAfter = ref(null);
const shotPanel = ref(null);
const pinRequired = computed(() => (detail.value?.project?.pin_mode || 'required') !== 'legacy');
const isLocal = computed(() => isLocalType(detail.value?.project?.content_type));
const showWardrobe = computed(() => topicsOfProject(detail.value?.project).includes('av'));
const packageVersions = computed(() => packageDesk.value?.versions || []);
const matchingImport = computed(() => (detail.value?.imports || []).find(item => (
  !item.deleted_at && String(item.chapter_id) === String(chapterId.value)
)));
const pullLabel = computed(() => {
  const row = matchingImport.value;
  if (row?.package_version && packageVersion.value && Number(row.package_version) !== Number(packageVersion.value)) {
    return '更新到此版本';
  }
  return '拉取正文';
});
const pullChapters = computed(() => {
  const version = packageVersions.value.find(item => item.version === packageVersion.value);
  if (version?.chapters?.length) {
    return version.chapters.map(item => ({ id: item.chapter_id, title: item.title, label: item.title }));
  }
  return chapters.value;
});
const chapterTitle = ref('');
const body = ref('');
const shot = reactive({
  shot_sizes: [ '中景' ],
  camera_moves: [ '固定' ],
  description: '',
  positive_zh: '',
  frame_start_zh: '',
  frame_end_zh: '',
  after_shot_id: null,
});
const scriptPageSize = ref(10);
const boardPageSize = ref(10);
const recordPageSize = ref(10);
const scriptPage = ref(1);
const boardPage = ref(1);
const novelBrief = ref(null);
const novelLoading = ref(false);
const draftingId = ref(null);
const liveRuns = ref([]);
function paceText(kind, targetId) {
  const rows = liveRuns.value.filter(item => item.kind === kind && (targetId == null || String(item.target_id) === String(targetId)));
  const row = rows.sort((a, b) => Number(b.started_at || 0) - Number(a.started_at || 0))[0];
  if (!row) return '';
  const speed = Number(row.chars_per_sec) || 0;
  return speed > 0 ? `${speed} 字/秒` : '正在生成';
}
const promptFormPace = computed(() => {
  const id = promptFormShot.value?.id;
  if (!id) return '';
  return paceText('prompt-form', id) || paceText('prompt', id);
});
const autoModeId = ref(null);
const outliningId = ref(null);
const expandingKey = ref('');
const promptFormOpen = ref(false);
const promptFormShot = ref(null);
const promptFormImportId = ref('');
const promptFormPart = ref('positive');
const promptFormParts = [
  { key: 'positive', label: '视频提示词' },
  { key: 'frame_start', label: '首帧提示词' },
  { key: 'frame_end', label: '尾帧提示词' },
];
const selectedImportKey = ref('');
const chapterBodyOpen = ref(false);
const chapterBodyTitle = ref('');
const chapterBodyText = ref('');
const LIVE_TASK = new Set([ 'queued', 'running', 'saving' ]);
const generateOpen = ref(false);
const shotDrawerTab = ref('text');
const frameBoardOpen = ref(false);
const frameBoardSides = ref([ 'start', 'end' ]);
const frameBoardWorkflowId = ref(null);
const frameBoardWidth = ref(768);
const frameBoardHeight = ref(768);
const frameBoardWorkflows = ref([]);
const frameBoardLoading = ref(false);
const frameBoardRunning = ref(false);
const frameBoardConfirming = ref(false);
const frameSideBusy = reactive({});
let frameBoardWatch = null;
const frameSideWatches = new Map();
const generateShotId = ref('');
const shotSwitchingId = ref(0);
const viewedShot = computed(() => (
  (detail.value?.shots || []).find(item => String(item.id) === String(generateShotId.value)) || null
));
const runMark = autoRunMark(projectKey());
const autoRunning = computed({
  get: () => runMark.running,
  set: value => { runMark.running = value; },
});
const stopRev = ref(0);
const promptStops = new Set();
const allStops = new Set();
function bumpStops() { stopRev.value += 1; }
const promptBatchLive = computed(() => { void stopRev.value; return promptStops.size > 0; });
const allClientLive = computed(() => { void stopRev.value; return allStops.size > 0; });
const videoGroupLive = ref(false);
const allJobLive = ref(false);
const allGroupLive = computed(() => allClientLive.value || allJobLive.value);
const shotTab = ref('table');
const videoAutoOpen = ref(false);
const videoAutoGenerateEnd = ref(true);
const videoAutoFace = ref(true);
const videoAutoIds = ref([]);
const videoAutoAll = ref(false);
const videoAutoSome = ref(false);
const autoRecords = computed({
  get: () => runMark.records,
  set: value => { runMark.records = value; },
});
const liveSliceLog = ref([]);
const recordPage = ref(1);
const autoPrompt = runMark.prompt;
const autoVideo = runMark.video;
const manualJob = ref(false);
const canStop = computed(() => flowBusy.value || autoRunning.value || promptBatchLive.value || videoGroupLive.value || allGroupLive.value || runMark.videoLive || runMark.promptLive || Boolean(expandingKey.value) || manualJob.value || Boolean(shotPanel.value?.jobLive) || Boolean(shotPanel.value?.generating) || Boolean(draftingId.value) || Boolean(outliningId.value) || liveRuns.value.some(item => [ 'script', 'outline', 'prompt', 'prompt-form' ].includes(item.kind)));
function onShotRunning(payload) {
  manualJob.value = Boolean(payload?.live);
}
function stopError() {
  const err = new Error('已停止');
  err.stop = true;
  return err;
}
function isStop(err) {
  return Boolean(err?.stop)
    || err?.code === 'ERR_CANCELED'
    || err?.name === 'CanceledError'
    || err?.name === 'AbortError'
    || [ 'canceled', '已停止' ].includes(err?.message);
}
function isMissingPositive(err) {
  const message = String(err?.message || '');
  if (message.includes('工作流不存在')) return false;
  return message.includes('还没有视频提示词')
    || message.includes('还没有正向提示词')
    || message.includes('没有写回视频提示词')
    || message.includes('没有写回正向提示词')
    || message.includes('没有视频提示词')
    || message.includes('没有正向提示词')
    || message.includes('没有返回视频提示词')
    || message.includes('没有返回首帧提示词')
    || message.includes('没有返回尾帧提示词')
    || message.includes('需要一句提示词')
    || message.includes('需要一句视频提示词')
    || message.includes('需要一句首帧提示词')
    || message.includes('需要一句尾帧提示词');
}
function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(stopError());
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(stopError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
function abortSet(set) {
  set.forEach(controller => controller.abort());
  set.clear();
  bumpStops();
}
function abortClientLoops() {
  abortSet(promptStops);
  abortSet(allStops);
  runMark.controller?.abort();
  runMark.controller = null;
  runMark.running = false;
  shotPanel.value?.haltJob?.();
  manualJob.value = false;
}
function noteJobSources(job, running) {
  const sources = running
    ? (Array.isArray(job?.running_sources) && job.running_sources.length ? job.running_sources : [ job?.source || 'video' ])
    : [];
  videoGroupLive.value = sources.some(item => item !== 'all');
  allJobLive.value = sources.includes('all');
}
async function stopWork() {
  abortClientLoops();
  try {
    await request(`/projects/${projectKey()}/generate/stop`, { method: 'post' });
    await load();
    await syncServerRuns();
    ElMessage.info('已停止当前项目的全部工作');
  } catch (err) {
    if (!isStop(err)) ElMessage.error(err.message || '没有停止');
  }
}
watch(() => props.stopAllToken, (value, prev) => {
  if (!value || value === prev) return;
  abortClientLoops();
  syncServerRuns().catch(() => {});
});
watch(() => props.liveStop?.seq, (value, prev) => {
  if (!value || value === prev) return;
  if (String(props.liveStop?.projectId || '') !== String(projectKey())) return;
  if (props.liveStop?.category !== 'prompts') return;
  abortSet(promptStops);
  abortSet(allStops);
  runMark.running = false;
});
watch(runMark, () => rememberAutoRun(projectKey(), runMark), { deep: true });
const recordRows = computed(() => {
  const logs = [
    ...(Array.isArray(props.pipelineRun?.log) ? props.pipelineRun.log : []),
    ...liveSliceLog.value,
  ];
  const seen = new Set();
  const slices = [];
  logs.forEach((item, index) => {
    if (item?.node !== 'storyboard') return;
    const text = String(item.text || '');
    if (!/已写入/.test(text)) return;
    const key = `${item.at || ''}|${text}`;
    if (seen.has(key)) return;
    seen.add(key);
    slices.push({
      id: `slice-${item.at || index}-${index}`,
      at: jobClock(item.at),
      shotCode: '—',
      action: '写入镜头',
      result: '成功',
      reason: text,
    });
  });
  return [ ...slices.reverse(), ...autoRecords.value ];
});
const recordPageRows = computed(() => {
  const size = recordPageSize.value;
  return recordRows.value.slice((recordPage.value - 1) * size, recordPage.value * size);
});
watch(recordRows, (rows) => {
  const max = Math.max(1, Math.ceil(rows.length / recordPageSize.value));
  if (recordPage.value > max) recordPage.value = max;
}, { deep: true });
watch(shotTab, () => {
  nextTick(() => window.dispatchEvent(new Event('resize')));
});
function recordTag(result) {
  if (result === '成功') return 'success';
  if (result === '失败') return 'danger';
  if (result === '跳过') return 'warning';
  return 'info';
}
function writeNote(item, note) {
  item.note = note;
  if (item.record) item.record.reason = note;
}
function openRecord(item) {
  const now = new Date();
  const row = {
    id: `${now.getTime()}-${item.key}`,
    at: jobClock(now),
    shotCode: item.shotCode,
    action: item.kind === 'prompt' ? '生成提示词' : '生成视频',
    result: '进行中',
    reason: '',
  };
  autoRecords.value.unshift(row);
  return row;
}

const liveImports = computed(() => (detail.value?.imports || []).filter(item => !item.deleted_at));
function hasScript(item) {
  return Boolean(item?.script_data?.scenes?.length);
}
function chapterPreview(body) {
  return String(body || '').replace(/\s+/g, ' ').trim();
}
function openChapterBody(row) {
  chapterBodyTitle.value = row?.chapter_title || '未命名章节';
  chapterBodyText.value = String(row?.body || '');
  chapterBodyOpen.value = true;
}
function sceneCount(row) {
  const scenes = row?.script_data?.scenes;
  return Array.isArray(scenes) ? scenes.length : 0;
}
function shotsOf(row) {
  return (detail.value?.shots || []).filter(shot => String(shot.import_id) === String(row?.id));
}
function shotCountOf(row) {
  return shotsOf(row).length;
}
function productRatio(row, kind) {
  const shots = shotsOf(row);
  const covered = new Set();
  const shotIds = new Set(shots.map(shot => String(shot.id)));
  (detail.value?.tasks || []).forEach(task => {
    const shotId = String(task.shot_id || '');
    if (!shotIds.has(shotId)) return;
    const outputs = Array.isArray(task.outputs) ? task.outputs : [];
    const hit = outputs.some(item => item.media_kind === kind && item.file_path);
    if (hit) covered.add(shotId);
  });
  if (kind === 'image') {
    shots.forEach(shot => {
      if (shot.first_frame_path || shot.manual_frame_path) covered.add(String(shot.id));
    });
  }
  return `${covered.size}/${shots.length}`;
}
function runLive(kind, targetId) {
  return liveRuns.value.some(item => item.kind === kind && (targetId == null || String(item.target_id) === String(targetId)));
}
function scriptBusy(id) {
  return String(draftingId.value || '') === String(id) || runLive('script', id);
}
function outlineBusy(id) {
  return String(outliningId.value || '') === String(id) || runLive('outline', id);
}
function promptBusy(id) {
  return runLive('prompt', id) || runLive('prompt-form', id);
}
function runningLabel(row) {
  const parts = [];
  if (scriptBusy(row.id)) parts.push('正在生成剧本');
  if (String(autoModeId.value || '') === String(row.id)) parts.push('正在到分镜');
  if (outlineBusy(row.id) && String(autoModeId.value || '') !== String(row.id)) parts.push('正在拆分分镜');
  if (promptBusy() && shotsOf(row).some(shot => promptBusy(shot.id))) parts.push('正在生成提示词');
  const run = props.pipelineRun;
  if (run?.status === 'running' && String(run.import_id || '') === String(row.id)) parts.push(run.message || '全流程执行中');
  const shotIds = new Set(shotsOf(row).map(shot => String(shot.id)));
  const tasks = (detail.value?.tasks || []).filter(task => shotIds.has(String(task.shot_id || '')) && LIVE_TASK.has(task.status));
  const video = tasks.filter(task => task.kind === 'video' || task.kind === 'i2v').length;
  const image = tasks.filter(task => task.kind === 'image' || task.kind === 'edit').length;
  const other = tasks.length - video - image;
  if (video) parts.push(video > 1 ? `视频执行中 ${video}` : '视频执行中');
  if (image) parts.push(image > 1 ? `图片执行中 ${image}` : '图片执行中');
  if (other > 0) parts.push(other > 1 ? `执行中 ${other}` : '执行中');
  return parts.length ? parts.join('、') : '-';
}
const scriptBoardItems = computed(() => {
  const shots = detail.value?.shots || [];
  return liveImports.value.map(item => ({
    key: String(item.id),
    title: item.chapter_title || '未命名章节',
    hasScript: hasScript(item),
    count: Object.prototype.hasOwnProperty.call(shotTotals, String(item.id))
      ? shotTotals[String(item.id)]
      : shots.filter(shotRow => String(shotRow.import_id) === String(item.id)).length,
  }));
});
const scriptSnapshot = ref(null);
const coverageOpen = ref(false);
const coverageNote = ref({ title: '', reason: '' });
function openCoverage(note) {
  coverageNote.value = {
    title: note?.label || note?.title || '说明',
    reason: note?.reason || '',
  };
  coverageOpen.value = true;
}
function noticeLabel(title, target) {
  const place = String(target || '').trim();
  if (!place || place === '分镜') return title;
  return `${title} · ${place}`;
}
const scriptSnapshotLoading = ref(false);
const scriptShotRows = ref([]);
const scriptShotTotal = ref(0);
const scriptShotCoverage = ref([]);
const scriptShotLoading = ref(false);
const shotTotals = reactive({});
let scriptFetchSerial = 0;
let scriptShotSerial = 0;
let scriptShotPaging = false;
let scriptShotSizing = false;
const selectedScriptImport = computed(() => scriptSnapshot.value);
const activeScriptData = computed(() => {
  const raw = scriptSnapshot.value?.script_data;
  if (raw && typeof raw === 'object') return raw;
  if (!scriptSnapshot.value) return null;
  return { logline: '', summary: '', characters: [], scenes: [], places: [] };
});
const scriptTab = ref('overview');
const rosterOpen = ref(false);
const scriptEditOpen = ref(false);
const scriptSaving = ref(false);
const scriptDraft = reactive({ characters: [], places: [] });
const bulkMedia = ref('video');
const bulkWorkflowId = ref(null);
const workflowChoices = ref([]);
const bulkWorkflows = computed(() => workflowChoices.value.filter(item => item.media === bulkMedia.value));
watch(bulkMedia, () => { bulkWorkflowId.value = null; });
const rosterKind = ref('character');
const rosterForm = reactive({ name: '', detail: '' });
function derivePlaces(scenes) {
  const seen = new Set();
  const list = [];
  (scenes || []).forEach(scene => {
    let title = String(scene?.title || '').replace(/^Scene\s*\d+\s*[:：]\s*/i, '').trim();
    const cut = title.split(/\s[-—]\s/)[0].trim();
    if (cut) title = cut;
    if (!title || seen.has(title)) return;
    seen.add(title);
    list.push({ name: title, note: '' });
  });
  return list;
}
const scriptPlaces = computed(() => {
  const data = activeScriptData.value;
  if (!data) return [];
  if (Array.isArray(data.places)) return data.places;
  return derivePlaces(data.scenes);
});
function assetRecord(kind, name) {
  return (detail.value?.assets || []).find(asset => !asset.disabled && asset.kind === kind && asset.name === name);
}
function namedAsset(kind, name) {
  return Boolean(assetRecord(kind, name));
}
function chapterNote(kind, item) {
  const note = String(item?.stage_note || '').trim();
  if (note) return note;
  const base = String(assetRecord(kind, item?.name)?.description || '').trim();
  return base || '未填写本章说明';
}
const missingRoster = computed(() => {
  const people = (activeScriptData.value?.characters || [])
    .filter(item => item?.name && !namedAsset('character', item.name))
    .map(item => ({ kind: 'character', name: item.name, look: item.look || '' }));
  const places = scriptPlaces.value
    .filter(item => item?.name && !namedAsset('scene', item.name))
    .map(item => ({ kind: 'scene', name: item.name, note: item.note || '' }));
  return people.concat(places);
});
const scriptShots = computed(() => scriptShotCoverage.value);
function minStoryUnits(charCount) {
  const n = Math.max(0, Number(charCount) || 0);
  if (n < 800) return 1;
  if (n < 2000) return 2;
  if (n < 4000) return 4;
  if (n < 8000) return 6;
  if (n < 12000) return 8;
  return 8 + Math.ceil((n - 12000) / 2000);
}
const coverageNotices = computed(() => {
  const item = scriptSnapshot.value;
  const script = activeScriptData.value;
  if (!item || !script) return [];
  const notes = [];
  const scenes = script.scenes || [];
  const bodyLen = String(item.body || '').length;
  const floor = minStoryUnits(bodyLen);
  const scriptReasons = (script.omissions || []).filter(row => row && row.reason);
  if (scriptReasons.length) {
    scriptReasons.forEach(row => {
      notes.push({
        title: '剧本删减',
        label: noticeLabel('剧本删减', row.target),
        reason: row.target ? `${row.target}：${row.reason}` : row.reason,
      });
    });
  } else if (scenes.length > 0 && scenes.length < floor) {
    notes.push({
      title: '剧本删减',
      label: '剧本删减',
      reason: `本章约 ${bodyLen} 字，场次下限是 ${floor}，当前 ${scenes.length} 场，少掉的情节被合并或删掉了。`,
    });
  }
  const shotCount = scriptShotTotal.value;
  const shotReasons = (script.shot_omissions || []).filter(row => row && row.reason);
  shotReasons.forEach(row => {
    const title = row.notice || '分镜跳过';
    notes.push({
      title,
      label: noticeLabel(title, row.target),
      reason: row.target ? `${row.target}：${row.reason}` : row.reason,
    });
  });
  const mentioned = shotReasons.map(row => `${row.target || ''}\n${row.reason || ''}`).join('\n');
  const missingScenes = shotCount > 0 ? uncoveredScenes(scenes, scriptShots.value) : [];
  const fresh = missingScenes.filter(scene => !mentioned.includes(`第${scene.index}场`));
  if (fresh.length) {
    notes.push({
      title: '分镜合并',
      label: '分镜合并',
      reason: `${fresh.map(scene => `第${scene.index}场${scene.title ? `「${scene.title}」` : ''}`).join('、')}没有单独的镜头，已并进其他场。`,
    });
  }
  return notes;
});
const boardItems = computed(() => {
  const imports = detail.value?.imports || [];
  const shots = detail.value?.shots || [];
  const items = imports.map(item => ({
    key: String(item.id),
    importId: item.id,
    title: item.chapter_title || '未命名章节',
    deleted: Boolean(item.deleted_at),
    removed: Boolean(item.upstream_removed),
    count: shots.filter(shotRow => String(shotRow.import_id) === String(item.id)).length,
    raw: item,
  }));
  const orphans = shots.filter(shotRow => shotRow.import_id == null);
  if (orphans.length) {
    items.push({
      key: 'orphan',
      importId: null,
      title: '未关联快照',
      deleted: false,
      count: orphans.length,
      raw: null,
    });
  }
  return items;
});
const selectedBoard = computed(() => boardItems.value.find(item => item.key === selectedImportKey.value) || null);
const boardScript = computed(() => selectedBoard.value?.raw?.script_data || null);
const boardShots = computed(() => {
  const current = selectedBoard.value;
  if (!current) return [];
  const shots = detail.value?.shots || [];
  if (current.importId == null) return shots.filter(shotRow => shotRow.import_id == null);
  return shots.filter(shotRow => String(shotRow.import_id) === String(current.importId));
});
const boardPageRows = computed(() => {
  const size = boardPageSize.value;
  return boardShots.value.slice((boardPage.value - 1) * size, boardPage.value * size);
});
const videoAutoHint = computed(() => {
  const picked = videoAutoIds.value.length;
  if (!picked) return '请至少选择一条镜头。';
  return `已选 ${picked} 条，按镜头顺序执行。`;
});
watch(videoAutoIds, (ids) => {
  const total = boardShots.value.length;
  const count = ids.length;
  videoAutoAll.value = total > 0 && count === total;
  videoAutoSome.value = count > 0 && count < total;
}, { deep: true });
const batchOpen = ref(false);
const snapshotDeleteOpen = ref(false);
const snapshotDeleteIds = ref([]);
const snapshotDeleting = ref(false);
const batchMode = ref('generate');
const batchImportIds = ref([]);
const batchSteps = ref([]);
const batchStepCatalog = [
  { value: 'script', label: '生成剧本' },
  { value: 'profiles', label: '资产描述' },
  { value: 'assets', label: '资产生图' },
  { value: 'storyboard', label: '拆分镜头' },
  { value: 'prompts', label: '生成提示词' },
  { value: 'video', label: '生成视频' },
];
const batchVideoSteps = new Set([ 'assets', 'video' ]);
const batchStepOptions = computed(() => (
  batchMode.value === 'video'
    ? batchStepCatalog.filter(item => batchVideoSteps.has(item.value))
    : batchStepCatalog
));
const batchAssetWorkflowId = ref(null);
const batchVideoWorkflowId = ref(null);
const batchAssetWidth = ref(1024);
const batchAssetHeight = ref(1024);
const batchVideoWidth = ref(1024);
const batchVideoHeight = ref(1024);
const batchFace = ref(true);
const batchStarting = ref(false);
const promptFailOpen = ref(false);
const promptFailRows = ref([]);
const promptFailLoading = ref(false);
const lastPromptSummary = ref(null);
const runningBatches = computed(() => {
  const listed = props.pipelineRun?.running_batches;
  if (Array.isArray(listed)) return listed;
  const run = props.pipelineRun;
  if (run?.status === 'running' && (run.run_kind === 'snapshot-batch' || run.run_kind === 'snapshot-video')) return [ run ];
  return [];
});
const snapshotBatchLive = computed(() => runningBatches.value.some(item => item.run_kind === 'snapshot-batch' || item.scope === 'snapshot-batch'));
const snapshotVideoLive = computed(() => runningBatches.value.some(item => item.run_kind === 'snapshot-video' || item.scope === 'snapshot-video'));
function batchRunMessage(kind) {
  const row = runningBatches.value.find(item => item.run_kind === kind || item.scope === kind);
  if (row?.message) return row.message;
  return kind === 'snapshot-video' ? '批量视频进行中' : '批量生成进行中';
}
const batchImageWorkflows = computed(() => workflowChoices.value.filter(item => item.media === 'image' && !/反推|改图|图生图/.test(item.name || '')));
const batchVideoWorkflows = computed(() => workflowChoices.value.filter(item => item.media === 'video'));
const batchReady = computed(() => {
  if (!batchImportIds.value.length || !batchSteps.value.length || batchStarting.value) return false;
  if (batchSteps.value.includes('assets') && (!batchAssetWorkflowId.value || !sizeReady(batchAssetWidth.value, batchAssetHeight.value))) return false;
  if (batchSteps.value.includes('video') && (!batchVideoWorkflowId.value || !sizeReady(batchVideoWidth.value, batchVideoHeight.value))) return false;
  return true;
});
function snapSize(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 64) return fallback;
  const snapped = Math.round(n / 32) * 32;
  return Math.min(2048, Math.max(64, snapped));
}
function syncBatchSize(kind) {
  const id = kind === 'asset' ? batchAssetWorkflowId.value : batchVideoWorkflowId.value;
  const row = workflowChoices.value.find(item => item.id === id);
  const width = snapSize(row?.width, 1024);
  const height = snapSize(row?.height, 1024);
  if (kind === 'asset') {
    batchAssetWidth.value = width;
    batchAssetHeight.value = height;
  } else {
    batchVideoWidth.value = width;
    batchVideoHeight.value = height;
  }
}
function openSnapshotDelete() {
  snapshotDeleteIds.value = [];
  snapshotDeleteOpen.value = true;
}
async function submitSnapshotDelete() {
  if (!snapshotDeleteIds.value.length || snapshotDeleting.value) return;
  snapshotDeleting.value = true;
  try {
    const data = await request(`/projects/${projectKey()}/imports/batch-delete`, {
      method: 'post',
      data: { import_ids: snapshotDeleteIds.value },
    });
    if (snapshotDeleteIds.value.map(String).includes(String(selectedImportKey.value))) selectedImportKey.value = '';
    snapshotDeleteOpen.value = false;
    snapshotDeleteIds.value = [];
    await load();
    ElMessage.success(`已删除 ${Number(data?.removed) || 0} 个快照，以及关联的剧本、镜头、提示词和产物`);
  } catch (err) {
    ElMessage.error(err.message || '没有删除');
  } finally {
    snapshotDeleting.value = false;
  }
}
async function openSnapshotBatch(mode = 'generate') {
  batchMode.value = mode === 'video' ? 'video' : 'generate';
  const allowed = new Set(batchStepOptions.value.map(item => item.value));
  batchSteps.value = batchSteps.value.filter(step => allowed.has(step));
  batchOpen.value = true;
  if (workflowChoices.value.length) return;
  try {
    const inputs = await request('/generate-inputs');
    workflowChoices.value = inputs?.workflows || [];
  } catch (err) {
    ElMessage.error(err.message || '工作流没有加载出来');
  }
}
async function submitSnapshotBatch(reset = false) {
  if (!batchReady.value || !projectKey()) return;
  if (reset) {
    const text = batchMode.value === 'video'
      ? '重置会按当前选择从 0 新增图片和视频，已经有的图片和视频会保留。'
      : '重置会把勾选的剧本、镜头、提示词从零重新生成，并替换已有内容。图片和视频仍从 0 新增，已经有的会保留。';
    try {
      await ElMessageBox.confirm(text, '重置', { type: 'warning', confirmButtonText: '重置', cancelButtonText: '取消' });
    } catch {
      return;
    }
  }
  batchStarting.value = true;
  try {
    await request(`/projects/${projectKey()}/snapshot-batch`, {
      method: 'post',
      data: {
        import_ids: batchImportIds.value,
        steps: batchSteps.value,
        mode: batchMode.value === 'video' ? 'video' : 'generate',
        reset: reset === true,
        asset_workflow_id: batchAssetWorkflowId.value,
        asset_width: batchAssetWidth.value,
        asset_height: batchAssetHeight.value,
        video_workflow_id: batchVideoWorkflowId.value,
        video_width: batchVideoWidth.value,
        video_height: batchVideoHeight.value,
        face_refine: batchSteps.value.includes('video') ? batchFace.value : false,
      },
    });
    batchOpen.value = false;
    const name = batchMode.value === 'video' ? '批量视频' : '批量生成';
    ElMessage.success(reset ? `${name}重置已开始，一个快照做完再进入下一个` : `${name}已开始，一个快照做完再进入下一个`);
  } catch (err) {
    ElMessage.error(err.message || '没有开始');
  } finally {
    batchStarting.value = false;
  }
}
function promptMemoryKey() {
  const importId = selectedBoard.value?.importId;
  if (!projectKey() || !importId) return '';
  return `cartoon-prompt-fails:${projectKey()}:${importId}`;
}
function restorePromptSummary() {
  lastPromptSummary.value = null;
  promptFailRows.value = [];
  const key = promptMemoryKey();
  if (!key) return;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (!saved) return;
    lastPromptSummary.value = {
      succeeded: Number(saved.succeeded) || 0,
      failed: Number(saved.failed) || 0,
      skipped: Number(saved.skipped) || 0,
    };
    promptFailRows.value = Array.isArray(saved.rows) ? saved.rows : [];
  } catch {
    lastPromptSummary.value = null;
  }
}
function rememberPromptRun(succeeded, failed, skipped, rows) {
  lastPromptSummary.value = { succeeded, failed, skipped };
  promptFailRows.value = rows;
  const key = promptMemoryKey();
  if (!key) return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ succeeded, failed, skipped, rows }));
  } catch {
    // 浏览器不让写时，这一页仍看得到
  }
}
async function loadPromptFails() {
  const importId = selectedBoard.value?.importId;
  if (!projectKey() || !importId) return;
  promptFailLoading.value = true;
  try {
    const rows = await request(`/projects/${projectKey()}/imports/${importId}/prompt-failures`);
    promptFailRows.value = Array.isArray(rows) ? rows : [];
  } catch (err) {
    ElMessage.error(err.message || '失败原因没有读出来');
  } finally {
    promptFailLoading.value = false;
  }
}
async function openPromptFails(preferMemory) {
  promptFailOpen.value = true;
  if (preferMemory && promptFailRows.value.length) return;
  await loadPromptFails();
}
watch(selectedImportKey, () => {
  scriptPage.value = 1;
  boardPage.value = 1;
  restorePromptSummary();
});
watch(boardShots, (rows) => {
  const max = Math.max(1, Math.ceil(rows.length / boardPageSize.value));
  if (boardPage.value > max) boardPage.value = max;
});
function openBoardCard(key) {
  selectedImportKey.value = String(key || '');
  load().catch(err => ElMessage.error(err.message || '没有刷新这一章'));
}
async function loadScriptShots(page) {
  const importId = scriptSnapshot.value?.id;
  const serial = ++scriptShotSerial;
  if (!importId || !projectKey()) {
    scriptShotRows.value = [];
    scriptShotTotal.value = 0;
    scriptShotCoverage.value = [];
    scriptShotLoading.value = false;
    return;
  }
  scriptShotLoading.value = true;
  try {
    const data = await request(`/projects/${projectKey()}/imports/${importId}/shots`, {
      params: { page: page || 1, pageSize: scriptPageSize.value },
    });
    if (serial !== scriptShotSerial) return;
    scriptShotRows.value = Array.isArray(data?.list) ? data.list : [];
    scriptShotTotal.value = Number(data?.total) || 0;
    scriptShotCoverage.value = Array.isArray(data?.coverage) ? data.coverage : [];
    shotTotals[String(importId)] = scriptShotTotal.value;
    if (data?.page && Number(data.page) !== scriptPage.value) {
      scriptShotPaging = true;
      scriptPage.value = Number(data.page) || 1;
      scriptShotPaging = false;
    }
  } catch (err) {
    if (serial !== scriptShotSerial) return;
    ElMessage.error(err.message || '分镜表没有刷新');
  } finally {
    if (serial === scriptShotSerial) scriptShotLoading.value = false;
  }
}
function changeScriptShotPage(page) {
  if (scriptShotPaging || scriptShotSizing) return;
  const next = Number(page) || 1;
  scriptPage.value = next;
  loadScriptShots(next);
}
function changeScriptShotSize() {
  scriptShotSizing = true;
  scriptPage.value = 1;
  loadScriptShots(1);
  nextTick(() => { scriptShotSizing = false; });
}
function ensureBoard() {
  const items = boardItems.value;
  if (!items.length) {
    selectedImportKey.value = '';
    return;
  }
  if (!items.some(item => item.key === selectedImportKey.value)) {
    const live = items.find(item => !item.deleted) || items[0];
    selectedImportKey.value = live.key;
  }
}
function hasOverride(row, field) {
  return Array.isArray(row.overridden_fields) && row.overridden_fields.includes(field);
}
function openShotDrawer(row, mode, tab = 'text') {
  const frames = mode === 'frames';
  shotDrawerMode.value = mode === 'detail' ? 'detail' : 'edit';
  shotDrawerSurface.value = frames ? 'frames' : (mode === 'detail' ? 'all' : 'edit');
  shotDrawerTab.value = tab === 'frames' ? 'frames' : 'text';
  generateShotId.value = String(row.id);
  generateOpen.value = true;
}
function frameEndSrc(row) {
  if (!row?.end_frame_mtime) return '';
  return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/end?v=${row.end_frame_mtime}`;
}
function boardFrameSrc(row, which) {
  const version = which === 'end' ? row?.board_end_mtime : row?.board_start_mtime;
  if (!version) return '';
  const kind = which === 'end' ? 'board-end' : 'board-start';
  return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/${kind}?v=${version}`;
}
function boardSceneKey(row) {
  const index = Number(row?.scene_index);
  if (Number.isInteger(index) && index > 0) return `n:${index}`;
  const label = String(row?.scene_label || '').trim();
  return label ? `l:${label}` : '';
}
function previousBoardShot(row) {
  const shots = boardShots.value;
  const index = shots.findIndex(item => String(item.id) === String(row?.id));
  if (index <= 0) return null;
  const prev = shots[index - 1];
  const key = boardSceneKey(row);
  if (!key || key !== boardSceneKey(prev)) return null;
  return prev;
}
function shownBoardStart(row) {
  if (row?.board_start_mtime) return { src: boardFrameSrc(row, 'start'), label: '本次首帧' };
  if (row?.manual_frame_path) return { src: frameSrc(row, 'manual'), label: '指定首帧' };
  const prev = previousBoardShot(row);
  if (prev?.board_end_mtime) return { src: boardFrameSrc(prev, 'end'), label: '上镜本次尾帧' };
  if (prev?.end_frame_mtime) return { src: frameEndSrc(prev), label: '上镜指定尾帧' };
  return { src: '', label: '首帧' };
}
function shownBoardEnd(row) {
  if (row?.board_end_mtime) return { src: boardFrameSrc(row, 'end'), label: '本次尾帧' };
  if (row?.end_frame_mtime) return { src: frameEndSrc(row), label: '指定尾帧' };
  return { src: '', label: '尾帧' };
}
function hasCarryStart(row) {
  const prev = previousBoardShot(row);
  return Boolean(prev?.board_end_mtime || prev?.end_frame_mtime);
}
function sideBusy(row, side) {
  return frameSideBusy[`${row?.id}:${side}`] === true;
}
function stopBoardSideWatch(shotId) {
  const timer = frameSideWatches.get(String(shotId));
  if (!timer) return;
  clearInterval(timer);
  frameSideWatches.delete(String(shotId));
}
function watchBoardShot(shotId) {
  stopBoardSideWatch(shotId);
  const started = Date.now();
  let seen = false;
  const tick = async () => {
    let live = false;
    try {
      const data = await request('/live-work');
      live = (data?.items || []).some(item => (
        String(item.project_id) === String(projectKey())
        && item.category === 'image'
        && (item.shot_ids || []).some(id => String(id) === String(shotId))
      ));
    } catch {
      live = true;
    }
    if (live) seen = true;
    await refreshLiveShots().catch(() => {});
    if ((seen && !live) || Date.now() - started > 20 * 60 * 1000) stopBoardSideWatch(shotId);
  };
  frameSideWatches.set(String(shotId), setInterval(() => { tick().catch(() => {}); }, 3000));
}
async function generateBoardSide(row, side) {
  if (!row?.id || sideBusy(row, side)) return;
  const key = `${row.id}:${side}`;
  frameSideBusy[key] = true;
  try {
    await request(`/projects/${projectKey()}/shots/${row.id}/frame-board`, {
      method: 'post',
      data: { side },
    });
    ElMessage.success(side === 'end' ? '已开始生成尾帧' : '已开始生成首帧');
    watchBoardShot(row.id);
  } catch (err) {
    ElMessage.error(err.message || '没有开始');
  } finally {
    frameSideBusy[key] = false;
  }
}
async function takeCarryFrame(row) {
  if (!row?.id) return;
  try {
    await request(`/projects/${projectKey()}/shots/${row.id}/frame`, {
      method: 'post',
      data: { source: 'carry', target: 'board-start' },
    });
    ElMessage.success('已取上镜尾帧作为这一镜首帧');
    await load();
  } catch (err) {
    ElMessage.error(err.message || '没有取到上镜尾帧');
  }
}
async function confirmFrameBoard() {
  const ids = boardShots.value.filter(row => row && !row.disabled).map(row => row.id);
  if (!ids.length) {
    ElMessage.warning('没有可确认的镜头');
    return;
  }
  frameBoardConfirming.value = true;
  try {
    const saved = await request(`/projects/${projectKey()}/frame-board/confirm`, {
      method: 'post',
      data: { shot_ids: ids },
    });
    ElMessage.success(`已写成指定首帧 ${saved?.start_count || 0} 条，指定尾帧 ${saved?.end_count || 0} 条`);
    await load();
  } catch (err) {
    ElMessage.error(err.message || '没有写成指定帧');
  } finally {
    frameBoardConfirming.value = false;
  }
}
function syncFrameBoardSize() {
  const workflow = frameBoardWorkflow.value;
  if (!workflow) return;
  const h3 = /minimax/i.test(String(workflow.name || ''));
  if (h3 && !(Number(workflow.width) > 0) && !(Number(workflow.height) > 0)) {
    frameBoardWidth.value = 0;
    frameBoardHeight.value = 0;
    return;
  }
  if (Number(workflow.width) > 0) frameBoardWidth.value = Number(workflow.width);
  if (Number(workflow.height) > 0) frameBoardHeight.value = Number(workflow.height);
}
async function openFrameBoard() {
  frameBoardSides.value = [ 'start', 'end' ];
  frameBoardOpen.value = true;
  if (frameBoardWorkflows.value.length) {
    if (!frameBoardWorkflowId.value) {
      frameBoardWorkflowId.value = frameBoardEditWorkflows.value[0]?.id || frameBoardTextWorkflows.value[0]?.id || null;
    }
    syncFrameBoardSize();
    return;
  }
  frameBoardLoading.value = true;
  try {
    const data = await request('/generate-inputs');
    frameBoardWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图/.test(row.name || ''));
    frameBoardWorkflowId.value = frameBoardEditWorkflows.value[0]?.id || frameBoardTextWorkflows.value[0]?.id || null;
    syncFrameBoardSize();
  } catch (err) {
    ElMessage.error(err.message || '生图工作流没有读到');
  } finally {
    frameBoardLoading.value = false;
  }
}
function stopFrameBoardWatch() {
  if (!frameBoardWatch) return;
  clearInterval(frameBoardWatch);
  frameBoardWatch = null;
}
function watchFrameBoard() {
  stopFrameBoardWatch();
  const tick = async () => {
    let live = true;
    try {
      const data = await request('/live-work');
      live = (data?.items || []).some(item => (
        String(item.project_id) === String(projectKey())
        && (item.stop?.targets || []).some(row => row.kind === 'frame-board')
      ));
    } catch {
      live = true;
    }
    await refreshLiveShots().catch(() => {});
    if (!live) stopFrameBoardWatch();
  };
  frameBoardWatch = setInterval(() => { tick().catch(() => {}); }, 3000);
}
async function runFrameBoard() {
  if (frameBoardRunning.value) return;
  if (!frameBoardSides.value.length) {
    ElMessage.warning('请选择首帧或尾帧');
    return;
  }
  if (!frameBoardWorkflowId.value) {
    ElMessage.warning('请选择生图工作流');
    return;
  }
  const width = Number(frameBoardWidth.value);
  const height = Number(frameBoardHeight.value);
  const h3Size = frameBoardH3.value && frameBoardSizeOptions.value.some(item => item.width === width && item.height === height);
  const sizeOk = h3Size || [ width, height ].every(value => Number.isInteger(value) && value >= 64 && value <= 2048 && value % 32 === 0);
  if (!sizeOk) {
    ElMessage.warning(frameBoardH3.value ? '请选择分辨率' : '宽高需要是 64 到 2048 之间的 32 倍数');
    return;
  }
  const shots = boardShots.value.filter(row => row && !row.disabled);
  if (!shots.length) {
    ElMessage.warning('没有可生成的镜头');
    return;
  }
  frameBoardRunning.value = true;
  try {
    await request(`/projects/${projectKey()}/frame-board/generate`, {
      method: 'post',
      data: {
        workflow_id: frameBoardWorkflowId.value,
        width,
        height,
        sides: frameBoardSides.value,
        shot_ids: shots.map(row => row.id),
      },
    });
    frameBoardOpen.value = false;
    ElMessage.success('已开始生成首尾帧');
    watchFrameBoard();
  } catch (err) {
    ElMessage.error(err.message || '没有开始');
  } finally {
    frameBoardRunning.value = false;
  }
}
function runnableShots(rows) {
  return (rows || []).filter(row => row && !row.disabled);
}
async function toggleShotEnabled(row, enabled) {
  if (!row?.id || shotSwitchingId.value) return;
  shotSwitchingId.value = row.id;
  const disabled = enabled !== true;
  try {
    await request(`/shots/${row.id}/disabled`, {
      method: 'put',
      data: { disabled },
    });
    row.disabled = disabled;
    (detail.value?.shots || []).forEach(item => {
      if (String(item.id) === String(row.id)) item.disabled = disabled;
    });
    scriptShotRows.value.forEach(item => {
      if (String(item.id) === String(row.id)) item.disabled = disabled;
    });
  } catch (err) {
    ElMessage.error(err.message || '没有改停用状态');
  } finally {
    shotSwitchingId.value = 0;
  }
}
function pinnedSentence(row) {
  const chapter = (detail.value?.imports || []).find(item => String(item.id) === String(row.import_id));
  const body = String(chapter?.body || '');
  const line = String(row.dialogue || '').trim();
  if (!body || !line || !body.includes(line)) return '';
  const parts = body.split(/(?<=[。！？!?；;\n])/);
  return (parts.find(part => part.includes(line)) || line).trim();
}
async function removeShotGroup(item) {
  try {
    const extra = item.importId == null ? '' : '左侧这条快照也会一并去掉。';
    await ElMessageBox.confirm(
      `删除「${item.title}」的 ${item.count} 条分镜？分镜上的提示词、资产绑定、配音和产物会一起删除。${extra}`,
      '删除分镜',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${projectKey()}/shots/purge`, {
      method: 'post',
      data: { import_id: item.importId },
    });
    await load();
    ElMessage.success(item.importId == null ? '已删除未关联的分镜和产物' : '已删除快照、分镜和产物');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
function openShotOutputs() {
  const id = generateShotId.value;
  if (!id) return;
  generateOpen.value = false;
  openOutputs({ id });
}
function openOutputs(row) {
  if (embedded.value) {
    router.replace({ query: { node: 'preview', shot: String(row.id) } });
    return;
  }
  router.push({ path: `/projects/${projectKey()}/shots/${row.id}/outputs`, query: { from: 'work' } });
}
function fillProject() {
  const project = detail.value?.project;
  if (!project) return;
  projectForm.name = project.name || '';
  projectForm.source_novel_id = project.source_novel_id ? String(project.source_novel_id) : '';
  projectForm.visual_style = project.visual_style || '';
  projectForm.style_layers = { ...(project.style_layers || {}) };
  projectForm.topics = topicsOfProject(project);
  projectForm.era_note = project.era_note || '';
}
async function loadChapters(novelId) {
  chapters.value = [];
  if (!novelId) return;
  chapters.value = await request(`/novel-catalog/${novelId}/chapters`).catch(() => []);
}
async function loadNovelBrief(novelId) {
  novelBrief.value = null;
  if (!novelId) return;
  novelLoading.value = true;
  try {
    novelBrief.value = await request(`/novel-catalog/${novelId}`);
  } catch (err) {
    novelBrief.value = null;
    ElMessage.warning(err.message || '小说基础信息没有加载出来');
  } finally {
    novelLoading.value = false;
  }
}
async function loadPackages(novelId) {
  packageDesk.value = null;
  if (!novelId) return;
  try {
    packageDesk.value = await request(`/novel-catalog/${novelId}/packages`);
    if (!packageVersion.value && packageDesk.value?.versions?.length) {
      packageVersion.value = packageDesk.value.versions[0].version;
    }
  } catch {
    packageDesk.value = null;
  }
}
function onPackageVersion() {
  chapterId.value = '';
}
async function onNovelChange() {
  chapterId.value = '';
  packageVersion.value = null;
  await Promise.all([
    loadChapters(projectForm.source_novel_id),
    loadNovelBrief(projectForm.source_novel_id),
    loadPackages(projectForm.source_novel_id),
  ]);
}
async function load() {
  const id = projectKey();
  if (!id) return;
  detail.value = await request(`/projects/${id}`);
  Object.keys(shotTotals).forEach(key => delete shotTotals[key]);
  fillProject();
  ensureBoard();
  await loadPackages(projectForm.source_novel_id);
  if (step.value === 3) await ensureScriptSnapshot();
}
async function refreshLiveShots() {
  const id = projectKey();
  if (!id) return;
  const data = await request(`/projects/${id}`);
  if (!data || !Array.isArray(data.shots)) return;
  detail.value = detail.value ? { ...detail.value, shots: data.shots } : data;
  const importId = scriptSnapshot.value?.id;
  if (!importId) return;
  const page = await request(`/projects/${id}/imports/${importId}/shots`, {
    params: { page: scriptPage.value || 1, pageSize: scriptPageSize.value },
  });
  scriptShotRows.value = Array.isArray(page?.list) ? page.list : scriptShotRows.value;
  scriptShotTotal.value = Number(page?.total) || 0;
  shotTotals[String(importId)] = scriptShotTotal.value;
}
async function pullSliceLog(noteId) {
  if (!noteId || !projectKey()) return;
  const row = await request(`/projects/${projectKey()}/full-auto/${noteId}`);
  liveSliceLog.value = Array.isArray(row?.log) ? row.log : [];
}
function watchLiveShots(noteId) {
  const timer = setInterval(() => {
    refreshLiveShots().catch(() => {});
    if (noteId) pullSliceLog(noteId).catch(() => {});
  }, 2500);
  return () => clearInterval(timer);
}
const takeRunPulse = createPulseGate();
const takeJobPulse = createPulseGate();
async function refreshForPulse(kind) {
  const runImport = props.pipelineRun?.import_id;
  if (kind === 'script') {
    await load();
    const key = runImport || scriptSnapshot.value?.id || selectedImportKey.value;
    if (key) await loadScriptSnapshot(key);
    return;
  }
  if (kind === 'storyboard') {
    await refreshLiveShots();
    if (scriptSnapshot.value?.id) await loadScriptShots(scriptPage.value);
    return;
  }
  if (kind === 'prompt' || kind === 'workflow') {
    await load();
    if (scriptSnapshot.value?.id) await loadScriptShots(scriptPage.value);
    return;
  }
  if (kind === 'profile' || kind === 'asset' || kind === 'video') {
    await load();
  }
}
watch(() => props.pipelineRun?.data_seq, (seq) => {
  takeRunPulse(seq, props.pipelineRun?.data_kind, refreshForPulse);
});
function openScriptCard(key) {
  loadScriptSnapshot(key);
}
function ensureScriptSnapshot() {
  const items = scriptBoardItems.value;
  if (!items.length) {
    scriptFetchSerial += 1;
    scriptShotSerial += 1;
    scriptSnapshot.value = null;
    scriptShotRows.value = [];
    scriptShotTotal.value = 0;
    scriptShotCoverage.value = [];
    scriptSnapshotLoading.value = false;
    scriptShotLoading.value = false;
    return;
  }
  const key = items.some(item => item.key === selectedImportKey.value) ? selectedImportKey.value : items[0].key;
  return loadScriptSnapshot(key);
}
async function loadScriptSnapshot(key) {
  const id = String(key || '');
  const serial = ++scriptFetchSerial;
  if (!id || !projectKey()) {
    scriptSnapshot.value = null;
    scriptSnapshotLoading.value = false;
    return;
  }
  if (String(scriptSnapshot.value?.id || '') !== id) scriptSnapshot.value = null;
  selectedImportKey.value = id;
  scriptSnapshotLoading.value = true;
  try {
    const row = await request(`/projects/${projectKey()}/imports/${id}`);
    if (serial !== scriptFetchSerial) return;
    scriptSnapshot.value = row && typeof row === 'object' ? row : null;
    await loadScriptShots(scriptPage.value);
  } catch (err) {
    if (serial !== scriptFetchSerial) return;
    scriptSnapshot.value = null;
    scriptShotRows.value = [];
    scriptShotTotal.value = 0;
    scriptShotCoverage.value = [];
    ElMessage.error(err.message);
  } finally {
    if (serial === scriptFetchSerial) scriptSnapshotLoading.value = false;
  }
}
async function saveProject() {
  try {
    await request(`/projects/${projectKey()}`, {
      method: 'put',
      data: {
        name: projectForm.name,
        source_novel_id: isLocal.value ? null : (projectForm.source_novel_id || null),
        visual_style: projectForm.visual_style || '',
        style_layers: projectForm.style_layers || {},
        topics: supportsAv(detail.value?.project?.content_type) ? projectForm.topics : [],
        era_note: projectForm.era_note || '',
      },
    });
    await load();
    emit('saved');
    ElMessage.success('已保存');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
async function pullAll() {
  if (!projectForm.source_novel_id || pullingAll.value) return;
  try {
    await ElMessageBox.confirm(
      '把这本小说已有的章节全部加为快照。已经在列表里的章节会跳过，不会覆盖。',
      '一键添加快照',
      { confirmButtonText: '添加', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  pullingAll.value = true;
  try {
    const data = { novel_id: projectForm.source_novel_id };
    if (packageVersion.value && packageDesk.value?.package_id) {
      data.package_id = packageDesk.value.package_id;
      data.version = packageVersion.value;
    }
    const result = await request(`/projects/${projectKey()}/imports/from-novel-all`, {
      method: 'post',
      timeout: 600000,
      data,
    });
    await load();
    const added = Number(result?.added) || 0;
    const skipped = Number(result?.skipped) || 0;
    const empty = Number(result?.empty) || 0;
    const parts = [ `添加 ${added} 章` ];
    if (skipped) parts.push(`已有 ${skipped} 章跳过`);
    if (empty) parts.push(`${empty} 章没有正文`);
    ElMessage.success(parts.join('，'));
  } catch (err) {
    ElMessage.error(err.message || '没有添加');
  } finally {
    pullingAll.value = false;
  }
}
async function pull() {
  try {
    const data = { novel_id: projectForm.source_novel_id, chapter_id: chapterId.value };
    if (packageVersion.value && packageDesk.value?.package_id) {
      data.package_id = packageDesk.value.package_id;
      data.version = packageVersion.value;
    }
    const updating = pullLabel.value === '更新到此版本';
    const result = updating
      ? await request(`/projects/${projectKey()}/rebase`, { method: 'post', data: { version: packageVersion.value, chapter_id: chapterId.value } })
      : await request(`/projects/${projectKey()}/imports/from-novel`, { method: 'post', data });
    await load();
    if (result?.unchanged) ElMessage.success(`这一章已经是故事包 v${result.package_version}`);
    else if (result?.preserved_shots) ElMessage.success(`已更新到 v${result.package_version}，${result.preserved_shots} 条已改过的台词或描述保持原样`);
    else if (result?.updated) ElMessage.success(`已更新到 v${result.package_version}`);
    else ElMessage.success(data.package_id ? '已按故事包版本拉取' : '已拉取章节');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
function openPromote(row) {
  promoteShotId.value = row.id;
  const source = pinnedSentence(row);
  promoteMatched.value = Boolean(source);
  promoteBefore.value = source;
  promoteDialogue.value = row.dialogue || '';
  promoteAfter.value = row.dialogue || '';
  promoteVisible.value = true;
}
async function submitPromote() {
  try {
    await request(`/shots/${promoteShotId.value}/promote`, {
      method: 'post',
      data: { before: promoteBefore.value, after: promoteAfter.value },
    });
    promoteVisible.value = false;
    ElMessage.success('已提交到叙事工作台，等待作者应用');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
async function saveImport() {
  if (!body.value.trim()) {
    ElMessage.warning('请填写正文');
    return;
  }
  await request(`/projects/${projectKey()}/imports`, {
    method: 'post',
    data: {
      chapter_title: chapterTitle.value,
      body: body.value,
      source_novel_id: projectForm.source_novel_id || null,
    },
  });
  body.value = '';
  await load();
}
async function removeSnapshot(item) {
  try {
    await ElMessageBox.confirm(
      '删除快照会同时删除其关联的全部分镜、提示词与产物，且不可恢复。',
      '删除快照',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${projectKey()}/imports/${item.id}`, { method: 'delete' });
    selectedImportKey.value = '';
    await load();
    ElMessage.success('已删除快照及关联镜头');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
function sceneNumber(row) {
  const stored = Number(row?.scene_index);
  if (Number.isInteger(stored) && stored > 0) return stored;
  const matched = String(row?.description || '').match(/第\s*(\d+)\s*场/);
  return matched ? Number(matched[1]) : 0;
}
const SCENE_PURPOSES = [ '推进剧情', '揭示人物', '制造冲突', '埋设伏笔', '释放信息' ];
function scenePurposes(row, script) {
  const scenes = Array.isArray(script?.scenes) ? script.scenes : [];
  const index = sceneNumber(row);
  const purpose = index ? scenes[index - 1]?.purpose : '';
  const text = Array.isArray(purpose) ? purpose.join('、') : String(purpose || '');
  return SCENE_PURPOSES.filter(name => text.includes(name));
}
function linkedAssetMarks(row) {
  return (row?.asset_marks || []).filter(item => item?.state !== 'miss' && item?.name);
}
function sceneCell(row, script) {
  const scenes = Array.isArray(script?.scenes) ? script.scenes : [];
  const index = sceneNumber(row);
  const title = index ? String(scenes[index - 1]?.title || '').trim() : '';
  if (index && title) return `第${index}场 · ${title}`;
  if (index) return `第${index}场`;
  return String(row?.scene_label || '').trim() || '—';
}
function fittedShotSeconds(row) {
  const coveredMs = promptCoveredMs(row?.prompt?.positive_zh);
  const covered = coveredMs ? coveredMs / 1000 : 0;
  const stored = Number(row?.duration_ms) > 0 ? Number(row.duration_ms) / 1000 : 0;
  const proposed = covered || stored;
  if (!proposed) return 0;
  return fitDurationSec(proposed, row?.dialogue, proposed);
}
function promptModelText(row, key) {
  return String(row?.prompt?.[key] || '').trim() || '未记';
}
function shotDurationLabel(row, withUnit) {
  const sec = fittedShotSeconds(row);
  if (!sec) return '—';
  return withUnit ? `${sec}s` : String(sec);
}
function shotDurationSeed(row) {
  const sec = fittedShotSeconds(row);
  return sec > 0 ? sec : undefined;
}
function shotSizeText(row) {
  const sizes = Array.isArray(row.shot_sizes) && row.shot_sizes.length
    ? row.shot_sizes
    : String(row.shot_size || '').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
  return sizes.length ? sizes.join('、') : '—';
}
function cameraMoveText(row) {
  const moves = Array.isArray(row.camera_moves) && row.camera_moves.length
    ? row.camera_moves
    : String(row.camera_move || '').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
  return moves.length ? moves.join('、') : '—';
}
function cameraMovesOf(row) {
  if (Array.isArray(row?.camera_moves) && row.camera_moves.length) return row.camera_moves;
  return String(row?.camera_move || '').split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean);
}
function ensureShotSizes(row) {
  if (!row) return [ '中景' ];
  if (Array.isArray(row.shot_sizes) && row.shot_sizes.length) return row.shot_sizes;
  const text = String(row.shot_size || '').trim();
  const list = text ? text.split(/[,，、|/]+/).map(item => item.trim()).filter(Boolean) : [];
  row.shot_sizes = list.length ? list : [ '中景' ];
  return row.shot_sizes;
}
function openRoster(kind) {
  rosterKind.value = kind;
  rosterForm.name = '';
  rosterForm.detail = '';
  rosterOpen.value = true;
}
function rosterPayload() {
  return {
    characters: (activeScriptData.value?.characters || []).map(item => ({
      name: item.name,
      look: item.look || '',
      stage_note: String(item.stage_note || '').trim(),
    })),
    places: scriptPlaces.value.map(item => ({
      name: item.name,
      note: item.note || '',
      stage_note: String(item.stage_note || '').trim(),
    })),
  };
}
const carryOpen = ref(false);
const carryShot = ref(null);
const carryAt = ref(0);
const carryList = computed(() => carryShot.value?.carry_frames || []);
const carryFrame = computed(() => carryList.value[carryAt.value] || null);
const carryTitle = computed(() => (carryFrame.value ? `上镜尾帧 · 第 ${carryFrame.value.index + 1} 条` : '上镜尾帧'));
function carrySrc(row, frame) {
  return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/carry-${frame.index}?v=${frame.mtime || frame.index}`;
}
function carryBox(frame) {
  const width = Number(frame?.width) || 0;
  const height = Number(frame?.height) || 0;
  const long = 96;
  if (!width || !height) return { height: `${long}px`, width: 'auto' };
  if (height >= width) return { height: `${long}px`, width: `${Math.max(36, Math.round(long * width / height))}px` };
  return { width: `${long}px`, height: `${Math.max(36, Math.round(long * height / width))}px` };
}
function openCarry(row, index) {
  const list = row.carry_frames || [];
  const at = list.findIndex(item => item.index === index);
  carryShot.value = row;
  carryAt.value = at >= 0 ? at : 0;
  carryOpen.value = true;
}
function stepCarry(step) {
  const next = carryAt.value + step;
  if (next < 0 || next >= carryList.value.length) return;
  carryAt.value = next;
}
function frameSrc(row, which) {
  const stored = which === 'manual' ? row.manual_frame_path : row.first_frame_path;
  if (!stored) return '';
  const version = which === 'manual' ? row.manual_frame_mtime : row.first_frame_mtime;
  return `${resolveApiBase()}/projects/${projectKey()}/shots/${row.id}/frame/${which}?v=${version || encodeURIComponent(stored)}`;
}
function frameBox(row, which) {
  const width = Number(which === 'end' ? row.end_frame_width : (which === 'manual' ? row.manual_frame_width : row.first_frame_width)) || 0;
  const height = Number(which === 'end' ? row.end_frame_height : (which === 'manual' ? row.manual_frame_height : row.first_frame_height)) || 0;
  const long = 96;
  if (!width || !height) return { height: `${long}px`, width: 'auto' };
  if (height >= width) return { height: `${long}px`, width: `${Math.max(36, Math.round(long * width / height))}px` };
  return { width: `${long}px`, height: `${Math.max(36, Math.round(long * height / width))}px` };
}
async function openScriptEdit() {
  const data = activeScriptData.value || {};
  scriptDraft.characters = (data.characters || []).map(item => ({
    name: item.name,
    look: item.look || '',
    stage_note: String(item.stage_note || ''),
  }));
  scriptDraft.places = scriptPlaces.value.map(item => ({
    name: item.name,
    note: item.note || '',
    stage_note: String(item.stage_note || ''),
  }));
  bulkMedia.value = 'video';
  bulkWorkflowId.value = null;
  scriptEditOpen.value = true;
  if (workflowChoices.value.length) return;
  try {
    const inputs = await request('/generate-inputs');
    workflowChoices.value = inputs?.workflows || [];
  } catch (err) {
    ElMessage.error(err.message || '工作流没有加载出来');
  }
}
function applyMessage(reset, applied) {
  const notes = Number(applied?.notes) || 0;
  const workflows = Number(applied?.workflows) || 0;
  const label = applied?.media === 'image' ? '生图工作流' : '生视频工作流';
  if (reset) {
    const parts = [ `说明写入 ${notes} 条镜头` ];
    if (applied?.media) parts.push(workflows ? `${label}改了 ${workflows} 条` : `${label}没有需要改的镜头`);
    return `已重置。${parts.join('，')}`;
  }
  if (!notes && !workflows) return '已保存。镜头里已有内容的字段没有改动';
  const parts = [];
  if (notes) parts.push(`${notes} 条镜头补上了说明`);
  if (workflows) parts.push(`${workflows} 条镜头补上了${applied?.media ? label : '工作流'}`);
  return `已保存。${parts.join('，')}`;
}
async function saveScriptEdit(mode) {
  const reset = mode === 'reset';
  const chapter = selectedScriptImport.value;
  const id = projectKey();
  if (!chapter?.id || !id) return;
  if (reset) {
    try {
      await ElMessageBox.confirm(
        '这一剧本下每个镜头的说明会改成当前表单。选了生图工作流，就改每镜的生图工作流；选了生视频工作流，就改每镜的生视频工作流。生图不会改生视频工作流。',
        '重置镜头',
        { type: 'warning', confirmButtonText: '重置', cancelButtonText: '取消' },
      );
    } catch {
      return;
    }
  }
  scriptSaving.value = true;
  try {
    await writeRoster(scriptDraft.characters, scriptDraft.places, false);
    const applied = await request(`/projects/${id}/imports/${chapter.id}/shots/apply`, {
      method: 'post',
      data: {
        mode: reset ? 'reset' : 'fill',
        characters: scriptDraft.characters,
        places: scriptDraft.places,
        ...(bulkWorkflowId.value ? { media: bulkMedia.value, workflow_id: bulkWorkflowId.value } : {}),
      },
    });
    await load();
    ElMessage.success(applyMessage(reset, applied));
    bulkWorkflowId.value = null;
    scriptEditOpen.value = false;
  } catch (err) {
    ElMessage.error(err.message || '没有保存');
  } finally {
    scriptSaving.value = false;
  }
}
async function writeRoster(characters, places, ensure) {
  const chapter = selectedScriptImport.value;
  if (!chapter?.id) return;
  detail.value = await request(`/projects/${projectKey()}/imports/${chapter.id}/roster`, {
    method: 'put',
    data: { characters, places, ensure_assets: ensure },
  });
  fillProject();
  await loadScriptSnapshot(chapter.id);
}
async function submitRoster() {
  const name = rosterForm.name.trim();
  if (!name) {
    ElMessage.warning(rosterKind.value === 'character' ? '请填写人物名称' : '请填写场景名称');
    return;
  }
  const payload = rosterPayload();
  const characters = payload.characters;
  const places = payload.places;
  if (rosterKind.value === 'character') characters.push({ name, look: rosterForm.detail.trim() });
  else places.push({ name, note: rosterForm.detail.trim() });
  try {
    await writeRoster(characters, places, true);
    rosterOpen.value = false;
    ElMessage.success('已写入');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
async function ensureRosterAssets() {
  try {
    const payload = rosterPayload();
    await writeRoster(payload.characters, payload.places, true);
    ElMessage.success('已补齐资产');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
function openScriptPage(item) {
  const id = String(item?.id || '');
  const entering = step.value !== 3;
  if (id) selectedImportKey.value = id;
  step.value = 3;
  if (!entering) loadScriptSnapshot(id || scriptBoardItems.value[0]?.key);
  if (embedded.value && String(route.query.node || '') !== 'script') {
    router.replace({ query: { ...route.query, node: 'script' } });
  }
}
function goSnapshotPage() {
  step.value = 2;
  if (embedded.value && String(route.query.node || '') !== 'script') {
    router.replace({ query: { ...route.query, node: 'script' } });
  }
}
function goShotsPage() {
  if (selectedScriptImport.value) selectedImportKey.value = String(selectedScriptImport.value.id);
  step.value = 4;
  if (embedded.value && String(route.query.node || '') !== 'storyboard') {
    router.replace({ query: { ...route.query, node: 'storyboard' } });
  }
}
async function removeShot(row) {
  try {
    await ElMessageBox.confirm(
      '删除这条镜头？提示词、资产绑定、配音和产物会一起删除。',
      '删除镜头',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/shots/${row.id}`, { method: 'delete' });
    await load();
    ElMessage.success('已删除镜头');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
const fullAutoOpen = ref(false);
const fullAutoTarget = ref(null);
const fullAutoAssetId = ref(null);
const fullAutoFrameId = ref(null);
const fullAutoAssetWidth = ref(1024);
const fullAutoAssetHeight = ref(1024);
const fullAutoFrameWidth = ref(1024);
const fullAutoFrameHeight = ref(1024);
const fullAutoWorkflows = ref([]);
const fullAutoTextWorkflows = computed(() => fullAutoWorkflows.value.filter(row => !/图生图/.test(row.name || '')));
const fullAutoEditWorkflows = computed(() => fullAutoWorkflows.value.filter(row => /图生图/.test(row.name || '')));
function referenceCap(row) {
  const slots = (row?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
  if (!slots.length) return 0;
  const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
  if (expanded) return Number(expanded.limit);
  return slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
}
const fullAutoFrameRefCap = computed(() => referenceCap(fullAutoWorkflows.value.find(item => item.id === fullAutoFrameId.value)));
const fullAutoLoading = ref(false);
const fullAutoStarting = ref(false);
const fullAutoFresh = ref(false);
const fullAutoVideoCount = ref(1);
const fullAutoGenerateEnd = ref(true);
const fullAutoFace = ref(true);
const videoResetOpen = ref(false);
const videoResetCount = ref(1);
const videoResetGenerateEnd = ref(true);
const videoResetFace = ref(true);
const videoResetFrameId = ref(null);
const videoResetWorkflows = ref([]);
const videoResetLoading = ref(false);
const frameBoardTextWorkflows = computed(() => frameBoardWorkflows.value.filter(row => !/图生图/.test(row.name || '')));
const frameBoardEditWorkflows = computed(() => frameBoardWorkflows.value.filter(row => /图生图/.test(row.name || '')));
const frameBoardWorkflow = computed(() => frameBoardWorkflows.value.find(item => item.id === frameBoardWorkflowId.value) || null);
const frameBoardH3 = computed(() => /minimax/i.test(frameBoardWorkflow.value?.name || ''));
const frameBoardSizeOptions = computed(() => h3ImageSizeOptions(frameBoardWidth.value, frameBoardHeight.value, /图生图/.test(frameBoardWorkflow.value?.name || '') || (!(Number(frameBoardWidth.value) > 0) && !(Number(frameBoardHeight.value) > 0))));
const frameBoardSizeChoice = computed({
  get() { return `${Number(frameBoardWidth.value) || 0}x${Number(frameBoardHeight.value) || 0}`; },
  set(value) {
    const found = frameBoardSizeOptions.value.find(item => item.value === value);
    if (!found) return;
    frameBoardWidth.value = found.width;
    frameBoardHeight.value = found.height;
  },
});
const videoResetTextWorkflows = computed(() => videoResetWorkflows.value.filter(row => !/图生图/.test(row.name || '')));
const videoResetEditWorkflows = computed(() => videoResetWorkflows.value.filter(row => /图生图/.test(row.name || '')));
const allResetFace = ref(true);
const allResetOpen = ref(false);
const allResetCount = ref(1);
const allResetGenerateEnd = ref(true);
const fullAutoShotCount = computed(() => {
  const id = fullAutoTarget.value?.id;
  if (!id) return 0;
  return (detail.value?.shots || []).filter(row => String(row.import_id) === String(id)).length;
});
function sizeReady(width, height) {
  return Number.isInteger(width) && Number.isInteger(height)
    && width >= 64 && height >= 64 && width <= 2048 && height <= 2048
    && width % 32 === 0 && height % 32 === 0;
}
const fullAutoReady = computed(() => Boolean(fullAutoAssetId.value && fullAutoFrameId.value)
  && sizeReady(fullAutoAssetWidth.value, fullAutoAssetHeight.value)
  && sizeReady(fullAutoFrameWidth.value, fullAutoFrameHeight.value)
  && Number.isInteger(fullAutoVideoCount.value) && fullAutoVideoCount.value >= 1 && fullAutoVideoCount.value <= 8);
function syncFullAutoSize(kind) {
  const id = kind === 'frame' ? fullAutoFrameId.value : fullAutoAssetId.value;
  const row = fullAutoWorkflows.value.find(item => item.id === id);
  const width = Number(row?.width) > 0 ? Number(row.width) : 1024;
  const height = Number(row?.height) > 0 ? Number(row.height) : 1024;
  if (kind === 'frame') {
    fullAutoFrameWidth.value = width;
    fullAutoFrameHeight.value = height;
    return;
  }
  fullAutoAssetWidth.value = width;
  fullAutoAssetHeight.value = height;
}
async function runFullAuto(item) {
  fullAutoFresh.value = false;
  fullAutoVideoCount.value = 1;
  fullAutoGenerateEnd.value = true;
  fullAutoTarget.value = item;
  fullAutoOpen.value = true;
  if (fullAutoWorkflows.value.length) return;
  fullAutoLoading.value = true;
  try {
    const data = await request('/generate-inputs');
    fullAutoWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图/.test(row.name || ''));
    if (!fullAutoTextWorkflows.value.length && !fullAutoEditWorkflows.value.length) ElMessage.warning('没有可选的生图工作流');
  } catch (err) {
    ElMessage.error(err.message || '没有读到生图工作流');
  } finally {
    fullAutoLoading.value = false;
  }
}
async function submitFullAuto() {
  if (!fullAutoReady.value || !fullAutoTarget.value) {
    ElMessage.warning('请选择两条生图工作流，并填写 32 倍数的宽高');
    return;
  }
  fullAutoStarting.value = true;
  try {
    await request(`/projects/${projectKey()}/full-auto`, {
      method: 'post',
      timeout: 120000,
      data: {
        import_id: fullAutoTarget.value.id,
        asset_workflow_id: fullAutoAssetId.value,
        frame_workflow_id: fullAutoFrameId.value,
        asset_width: fullAutoAssetWidth.value,
        asset_height: fullAutoAssetHeight.value,
        frame_width: fullAutoFrameWidth.value,
        frame_height: fullAutoFrameHeight.value,
        fresh: fullAutoFresh.value,
        video_count: fullAutoVideoCount.value,
        generate_end: fullAutoGenerateEnd.value,
        face_refine: fullAutoFace.value,
      },
    });
    fullAutoOpen.value = false;
    ElMessage.success('全流程已在后台开始');
  } catch (err) {
    ElMessage.error(err.message || '没有开始');
  } finally {
    fullAutoStarting.value = false;
  }
}
async function runSemiAuto(item) {
  const existingCount = (detail.value?.shots || []).filter(shotRow => String(shotRow.import_id) === String(item.id)).length;
  let replace = false;
  if (existingCount) {
    try {
      await ElMessageBox.confirm(
        `到分镜会重新生成剧本，并替换已有的 ${existingCount} 条分镜。镜头页会一起更新。`,
        '到分镜',
        { type: 'warning', confirmButtonText: '继续', cancelButtonText: '取消' },
      );
      replace = true;
    } catch {
      return;
    }
  }
  const token = lockJob();
  if (!projectKey()) {
    ElMessage.error('项目编号丢了');
    return;
  }
  autoModeId.value = item.id;
  const note = await openFlowNote('storyboard', item.id, '正在生成剧本');
  if (note) pinLlmSession(note);
  try {
    ElMessage.info('正在生成剧本…');
    const data = await request(`/projects/${projectKey()}/imports/${item.id}/draft/script`, {
      method: 'post',
      timeout: 7200000,
    });
    await request(`/projects/${projectKey()}/imports/${item.id}/draft/script/apply`, {
      method: 'post',
      data: { script_data: data.script_data },
    });
    ElMessage.info('剧本已写入，正在拆分分镜…');
    await finishFlowNote(note?.id, 'running', '正在拆分分镜', [ 'script' ], 'storyboard');
    const stopWatch = watchLiveShots(note?.id);
    let outline;
    try {
      outline = await request(`/projects/${projectKey()}/imports/${item.id}/draft/shot-outline`, {
        method: 'post',
        timeout: 7200000,
        data: { replace },
      });
    } finally {
      stopWatch();
      if (note?.id) await pullSliceLog(note.id).catch(() => {});
    }
    selectedImportKey.value = String(item.id);
    if (outline?.project && Array.isArray(outline.shots)) {
      detail.value = outline;
      fillProject();
    } else {
      await load();
    }
    selectedImportKey.value = String(item.id);
    const count = (detail.value?.shots || []).filter(shotRow => String(shotRow.import_id ?? '') === String(item.id)).length;
    if (!count) {
      await finishFlowNote(note?.id, 'failed', '剧本已写入，但分镜没有落库');
      ElMessage.error('剧本已写入，但分镜没有落库');
      return;
    }
    ElMessage.success(`剧本已生成，并落库 ${count} 段分镜`);
    await finishFlowNote(note?.id, 'success', `已落库 ${count} 段分镜`);
    step.value = 3;
    await nextTick();
    document.getElementById('script-shot-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    if (isStop(err)) {
      await finishFlowNote(note?.id, 'stopped', '已停止');
      return;
    }
    await finishFlowNote(note?.id, 'failed', err.message || '到分镜失败');
    ElMessage.error(err.message);
  } finally {
    clearLlmPin();
    autoModeId.value = null;
    unlockJob(token);
  }
}
async function openFlowNote(kind, importId, message) {
  if (!projectKey() || !importId) return null;
  try {
    return await request(`/projects/${projectKey()}/full-auto/notes`, {
      method: 'post',
      data: { run_kind: kind, import_id: importId, message },
    });
  } catch {
    return null;
  }
}
async function finishFlowNote(noteId, status, message, done, currentNode) {
  if (!noteId) return;
  try {
    await request(`/projects/${projectKey()}/full-auto/notes/${noteId}`, {
      method: 'post',
      data: {
        status,
        message,
        done: done || [],
        current_node: currentNode || '',
      },
    });
  } catch {
    // 记录失败不打断这次生成
  }
}
async function generateScript(item) {
  const token = lockJob();
  if (!projectKey()) {
    ElMessage.error('项目编号丢了');
    return;
  }
  draftingId.value = item.id;
  ElMessage.info('正在把小说改成剧本，再拆场次…');
  try {
    const data = await request(`/projects/${projectKey()}/imports/${item.id}/draft/script`, {
      method: 'post',
      timeout: 7200000,
    });
    await request(`/projects/${projectKey()}/imports/${item.id}/draft/script/apply`, {
      method: 'post',
      data: { script_data: data.script_data },
    });
    selectedImportKey.value = String(item.id);
    await load();
    ElMessage.success('剧本已生成，可点「查看剧本」');
  } catch (err) {
    if (!isStop(err)) ElMessage.error(err.message);
  } finally {
    draftingId.value = null;
    unlockJob(token);
  }
}
async function generateShotOutline(item) {
  const existingCount = (detail.value?.shots || []).filter(shotRow => String(shotRow.import_id) === String(item.id)).length;
  let replace = false;
  if (existingCount) {
    try {
      await ElMessageBox.confirm(
        `该快照已有 ${existingCount} 条分镜。重新拆分会删除旧分镜后写入新列表，镜头页也会同步。`,
        '重新拆分分镜',
        { type: 'warning', confirmButtonText: '替换并拆分', cancelButtonText: '取消' },
      );
      replace = true;
    } catch {
      return;
    }
  }
  const token = lockJob();
  if (!projectKey()) {
    ElMessage.error('项目编号丢了');
    return;
  }
  outliningId.value = item.id;
  const note = await openFlowNote('storyboard', item.id, '正在拆分分镜');
  if (note) pinLlmSession(note);
  await finishFlowNote(note?.id, 'running', '正在拆分分镜', [ 'script' ], 'storyboard');
  const stopWatch = watchLiveShots(note?.id);
  ElMessage.info('正在按剧本拆分分镜并落库（5—15 秒/段）…');
  try {
    const data = await request(`/projects/${projectKey()}/imports/${item.id}/draft/shot-outline`, {
      method: 'post',
      timeout: 7200000,
      data: { replace },
    });
    selectedImportKey.value = String(item.id);
    if (data?.project && Array.isArray(data.shots)) {
      detail.value = data;
      fillProject();
    } else {
      await load();
    }
    selectedImportKey.value = String(item.id);
    const importId = String(item.id);
    const count = (detail.value?.shots || []).filter(shotRow => String(shotRow.import_id ?? '') === importId).length;
    if (!count) {
      const total = (detail.value?.shots || []).length;
      const created = Number(data?.created) || 0;
      const message = created > 0
        ? `后端称已创建 ${created} 条，但当前快照 ${importId} 下仍看不到（项目共 ${total} 条）。请刷新页面。`
        : '拆分未写入镜头。请确认已重启后端；若刚升级，刷新后再点一次「拆分分镜」。';
      await finishFlowNote(note?.id, 'failed', message);
      ElMessage.error(message);
      return;
    }
    await finishFlowNote(note?.id, 'success', `已落库 ${count} 段分镜`);
    ElMessage.success(`已落库 ${count} 段分镜（镜头ID 已生成），刷新后仍会保留；请逐行点「生成分镜提示词」`);
    await nextTick();
    document.getElementById('script-shot-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    if (isStop(err)) {
      await finishFlowNote(note?.id, 'stopped', '已停止');
      return;
    }
    await finishFlowNote(note?.id, 'failed', err.message || '拆分分镜失败');
    ElMessage.error(err.message);
  } finally {
    stopWatch();
    clearLlmPin();
    outliningId.value = null;
    unlockJob(token);
    if (note?.id) await pullSliceLog(note.id).catch(() => {});
  }
}
async function clearScriptShots(item) {
  try {
    await ElMessageBox.confirm(
      '一键清除将清空该剧本下全部分镜（镜头页同步清空），提示词与产物一并删除。',
      '一键清除分镜',
      { type: 'warning', confirmButtonText: '删除全部', cancelButtonText: '取消' },
    );
  } catch {
    return;
  }
  try {
    await request(`/projects/${projectKey()}/imports/${item.id}/shots/clear`, { method: 'post' });
    await load();
    ElMessage.success('已清空分镜');
  } catch (err) {
    ElMessage.error(err.message);
  }
}
function expandOutlineRow(row) {
  const item = selectedScriptImport.value;
  if (!item || !row?.description?.trim()) {
    ElMessage.warning('请先填写本段涵盖的剧本内容');
    return;
  }
  if (!projectKey()) {
    ElMessage.error('项目编号丢了');
    return;
  }
  promptFormShot.value = row;
  promptFormImportId.value = item.id;
  promptFormPart.value = 'positive';
  promptFormOpen.value = true;
}
function switchPromptFormPart(part) {
  promptFormPart.value = part;
}
function rollSeed() {
  const digits = 8 + Math.floor(Math.random() * 3);
  const min = 10 ** (digits - 1);
  return min + Math.floor(Math.random() * (10 ** digits - min));
}
function taskNote(task) {
  if (!task) return '';
  if (task.status === 'saving') return '正在保存产物';
  if (task.phase === 'queued') return task.queue_ahead > 0 ? `排队，前面还有 ${task.queue_ahead} 个` : '排队中';
  if (task.progress_max > 0) return `${task.progress_value || 0}/${task.progress_max}`;
  return { queued: '排队中', running: '生成中', success: '完成', failed: task.error_message || '失败' }[task.status] || '';
}
async function waitTask(taskId, item, signal) {
  for (;;) {
    if (signal?.aborted) throw stopError();
    const fresh = await request(`/projects/${projectKey()}`, { signal });
    detail.value = fresh;
    ensureBoard();
    const latest = (fresh.tasks || []).find(row => String(row.id) === String(taskId));
    if (!latest) throw new Error('任务记录消失');
    writeNote(item, taskNote(latest));
    if (latest.status === 'cancelled') throw stopError();
    if ([ 'queued', 'running', 'saving' ].includes(latest.status)) {
      await pause(3000, signal);
      continue;
    }
    if (latest.status !== 'success') {
      const err = new Error(latest.error_message || '视频生成失败');
      if (isMissingPositive(err)) err.skip = true;
      throw err;
    }
    return latest;
  }
}
function hasBothPrompts(row) {
  return hasPromptSet(row?.prompt);
}
async function runPromptShot(row, item, signal, fresh = false) {
  if (!fresh && hasBothPrompts(row)) {
    const err = new Error(`${row.shot_code || row.id} 已有视频提示词、首尾帧提示词和负向提示词`);
    err.skip = true;
    throw err;
  }
  const current = selectedBoard.value;
  if (!current?.importId) throw new Error('未关联快照不能生成提示词');
  item.status = '进行中';
  const sizes = ensureShotSizes(row);
  const moves = cameraMovesOf(row);
  if (signal?.aborted) throw stopError();
  writeNote(item, '等待服务端写回提示词');
  try {
    await request(`/projects/${projectKey()}/imports/${current.importId}/draft/shot-expand`, {
      method: 'post',
      timeout: 7200000,
      signal,
      data: {
        shot_id: row.id,
        coverage: row.description,
        description: row.description,
        dialogue: row.dialogue,
        duration_sec: shotDurationSeed(row),
        shot_sizes: sizes,
        shot_size: sizes.join(','),
        camera_moves: moves,
        camera_move: moves.join(','),
      },
    });
    await load();
    const saved = (detail.value?.shots || []).find(shotRow => String(shotRow.id) === String(row.id));
    if (!saved?.prompt?.positive_zh || !saved?.prompt?.frame_start_zh || !saved?.prompt?.frame_end_zh) {
      throw new Error(`${row.shot_code || row.id} 没有写回视频提示词或首尾帧提示词`);
    }
    item.status = '完成';
    writeNote(item, saved.prompt.negative_zh ? '已写回提示词' : '负向提示词未写回');
  } catch (err) {
    if (isStop(err) || signal?.aborted) throw stopError();
    try { await load(); } catch { /* 失败后仍刷新已写入的提示词 */ }
    throw err;
  }
}
async function runVideoShot(row, item, signal) {
  item.status = '进行中';
  await load();
  const saved = (detail.value?.shots || []).find(shotRow => String(shotRow.id) === String(row.id));
  if (!String(saved?.prompt?.positive_zh || '').trim()) {
    const err = new Error(`${row.shot_code || row.id} 没有视频提示词`);
    err.skip = true;
    throw err;
  }
  const live = (detail.value.tasks || [])
    .filter(task => String(task.shot_id) === String(row.id) && [ 'queued', 'running', 'saving' ].includes(task.status))
    .sort((a, b) => Number(b.id) - Number(a.id))[0];
  if (live) {
    writeNote(item, '已有生成任务，等待完成');
    await waitTask(live.id, item, signal);
    item.status = '完成';
    writeNote(item, '视频已生成');
    return;
  }
  const inputs = await request('/generate-inputs', { signal });
  const workflows = inputs.workflows || [];
  const workflow = workflows.find(entry => entry.id === Number(saved?.workflow_id) && entry.media === 'video');
  if (!workflow) throw new Error(`${row.shot_code || row.id} 还没有生视频工作流`);
  const bound = (detail.value.bindings || []).filter(entry => String(entry.shot_id) === String(row.id)).map(entry => Number(entry.asset_id));
  const kind = /\[refmod\]/i.test(workflow.name) ? 'refmod' : 't2v';
  const seed = rollSeed();
  writeNote(item, `种子 ${seed}`);
  const task = await request(`/projects/${projectKey()}/shots/${row.id}/generate?kind=${kind}`, {
    method: 'post',
    signal,
    data: {
      positive_zh: saved.prompt.positive_zh,
      negative_zh: saved.prompt.negative_zh || '',
      workflow_id: workflow.id,
      asset_ids: bound,
      duration_sec: shotDurationSeed(saved) || 10,
      seed,
    },
  });
  if (task?.status === 'cancelled') throw stopError();
  if (!task?.id) throw new Error('没有拿到生成任务');
  if (task.status === 'failed') {
    const err = new Error(task.error_message || '视频生成失败');
    if (isMissingPositive(err)) err.skip = true;
    throw err;
  }
  if (task.status !== 'success') await waitTask(task.id, item, signal);
  await load();
  item.status = '完成';
  writeNote(item, '视频已生成');
}
function toggleVideoAutoAll(checked) {
  videoAutoSome.value = false;
  videoAutoIds.value = checked ? runnableShots(boardShots.value).map(row => row.id) : [];
}
async function openVideoAuto() {
  const shots = runnableShots(boardShots.value);
  if (!shots.length) {
    ElMessage.error(boardShots.value.length ? '这些镜头都已停用' : '当前快照没有镜头');
    return;
  }
  videoAutoIds.value = shots.map(row => row.id);
  videoAutoGenerateEnd.value = true;
  videoAutoFace.value = true;
  videoAutoAll.value = true;
  videoAutoSome.value = false;
  videoAutoOpen.value = true;
}
function jobClock(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  const pad = part => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
function jobRecords(job) {
  const label = { success: '成功', failed: '失败', skipped: '跳过', stopped: '已停止', running: '进行中' };
  return (job?.items || []).filter(item => item.status !== 'pending').slice().reverse().map(item => ({
    id: `job-${item.id}`,
    at: jobClock(item.updated_at),
    shotCode: item.shot_code,
    action: '生成视频',
    result: label[item.status] || item.status,
    reason: item.reason || '',
  }));
}
function videoCursor(job) {
  const items = Array.isArray(job?.items) ? job.items : [];
  const runningAt = items.findIndex(item => item.status === 'running');
  if (runningAt >= 0) return runningAt;
  return items.filter(item => item.status !== 'pending' && item.status !== 'running').length;
}
function applyAutoJob(job) {
  if (!job || job.status !== 'running') return;
  const items = Array.isArray(job.items) ? job.items : [];
  const running = items.find(item => item.status === 'running');
  const round = String(running?.reason || '').match(/第\s*(\d+)\s*\/\s*(\d+)/);
  autoVideo.done = videoCursor(job);
  autoVideo.total = Number(job.total) || items.length || 0;
  autoVideo.active = 1;
  autoVideo.rounds = Math.max(1, Number(job.video_count) || (round ? Number(round[2]) : 1));
  autoVideo.round = round ? Number(round[1]) : 1;
  runMark.videoLive = true;
  runMark.serverJobId = job.id;
  autoRecords.value = jobRecords(job);
}
function finishedVideoBucket() {
  const done = Number(autoVideo.done) || 0;
  const total = Number(autoVideo.total) || 0;
  return total > 0 && done >= total;
}
function continuingBatch(liveTasks) {
  if (liveTasks.length !== 1) return null;
  const live = liveTasks[0];
  const shots = detail.value?.shots || [];
  const current = shots.find(item => String(item.id) === String(live.shot_id));
  if (!current) return null;
  const board = shots
    .filter(item => String(item.import_id || '') === String(current.import_id || ''))
    .slice()
    .sort((a, b) => (Number(a.list_order) - Number(b.list_order)) || (Number(a.id) - Number(b.id)));
  const latest = new Map();
  (detail.value?.tasks || []).forEach(task => {
    const key = String(task.shot_id);
    const prev = latest.get(key);
    if (!prev || Number(task.id) > Number(prev.id)) latest.set(key, task);
  });
  const liveAt = new Date(latest.get(String(current.id))?.created_at || 0).getTime();
  const runnable = board.filter(shot => !shot.disabled);
  let done = 0;
  for (const shot of runnable) {
    if (String(shot.id) === String(current.id)) return { done, total: runnable.length };
    const task = latest.get(String(shot.id));
    const at = new Date(task?.created_at || 0).getTime();
    if (!task || task.status !== 'success' || !liveAt || !at || at > liveAt || liveAt - at > 2 * 60 * 60 * 1000) return null;
    done += 1;
  }
  return null;
}
async function startServerVideo(shotIds, videoCount = 1, generateEnd = true, fresh = false, source = 'video', faceRefine = true, frameWorkflowId = null) {
  const count = Math.min(8, Math.max(1, Math.round(Number(videoCount) || 1)));
  const frameId = Number(frameWorkflowId);
  try {
    const job = await request(`/projects/${projectKey()}/auto-jobs`, {
      method: 'post',
      data: {
        shot_ids: shotIds,
        video_count: count,
        generate_end: generateEnd !== false,
        fresh: fresh === true,
        source: source === 'all' ? 'all' : 'video',
        face_refine: faceRefine !== false,
        ...(Number.isInteger(frameId) && frameId > 0 ? { frame_workflow_id: frameId } : {}),
      },
    });
    applyAutoJob(job);
    armServerPoll();
    ElMessage.success(count > 1
      ? `已提交 ${job?.total || shotIds.length} 个镜头，每个镜头 ${count} 条，按轮次生成。各用镜头上挂的生视频工作流`
      : `已提交 ${job?.total || shotIds.length} 条。各用镜头上挂的生视频工作流`);
    return job;
  } catch (err) {
    ElMessage.error(err.message || '没有提交');
    return null;
  }
}
function confirmVideoAuto() {
  const picked = new Set(videoAutoIds.value.map(id => String(id)));
  const chosen = boardShots.value.filter(row => picked.has(String(row.id)));
  if (!chosen.length) {
    ElMessage.error('请选择镜头');
    return;
  }
  videoAutoOpen.value = false;
  runAuto('video', chosen.map(row => row.id), false, {
    generateEnd: videoAutoGenerateEnd.value,
    faceRefine: videoAutoFace.value,
  });
}
async function openVideoReset() {
  if (!boardShots.value.length) {
    ElMessage.error('当前快照没有镜头');
    return;
  }
  videoResetCount.value = 1;
  videoResetGenerateEnd.value = true;
  videoResetFace.value = true;
  videoResetFrameId.value = null;
  videoResetOpen.value = true;
  if (videoResetWorkflows.value.length) return;
  videoResetLoading.value = true;
  try {
    const data = await request('/generate-inputs');
    videoResetWorkflows.value = (data?.workflows || []).filter(row => row.media === 'image' && !/反推|改图/.test(row.name || ''));
  } catch (err) {
    ElMessage.error(err.message || '没有读到生图工作流');
  } finally {
    videoResetLoading.value = false;
  }
}
function openAllReset() {
  if (!boardShots.value.length) {
    ElMessage.error('当前快照没有镜头');
    return;
  }
  allResetCount.value = 1;
  allResetGenerateEnd.value = true;
  allResetFace.value = true;
  allResetOpen.value = true;
}
async function confirmAllReset() {
  const shots = runnableShots(boardShots.value);
  const skipped = boardShots.value.length - shots.length;
  const count = Math.round(Number(allResetCount.value));
  if (!shots.length) {
    ElMessage.error(skipped ? '这些镜头都已停用' : '当前快照没有镜头');
    return;
  }
  if (!Number.isInteger(count) || count < 1 || count > 8) {
    ElMessage.error('生成次数需要是 1 到 8');
    return;
  }
  allResetOpen.value = false;
  if (skipped) ElMessage.info(`已跳过 ${skipped} 条停用镜头`);
  await runAuto('all', null, true, {
    videoCount: count,
    generateEnd: allResetGenerateEnd.value,
    faceRefine: allResetFace.value,
    quiet: true,
  });
}
async function confirmVideoReset() {
  const shots = runnableShots(boardShots.value);
  const skipped = boardShots.value.length - shots.length;
  const count = Math.round(Number(videoResetCount.value));
  if (!shots.length) {
    ElMessage.error(skipped ? '这些镜头都已停用' : '当前快照没有镜头');
    return;
  }
  if (!Number.isInteger(count) || count < 1 || count > 8) {
    ElMessage.error('生成次数需要是 1 到 8');
    return;
  }
  videoResetOpen.value = false;
  if (skipped) ElMessage.info(`已跳过 ${skipped} 条停用镜头`);
  await startServerVideo(shots.map(row => row.id), count, videoResetGenerateEnd.value, true, 'video', videoResetFace.value, videoResetFrameId.value);
}
async function resetAuto(mode) {
  const shots = boardShots.value;
  if (!shots.length) {
    ElMessage.error('当前快照没有镜头');
    return;
  }
  const text = mode === 'prompt'
    ? '重置会重写当前快照里每一条镜头的提示词，已经写好的也会覆盖。'
    : (mode === 'video'
      ? '重置会重新生成当前快照里每一条镜头的视频。'
      : '重置会重写当前快照的全部提示词，并重新生成全部视频。');
  try {
    await ElMessageBox.confirm(text, '重置', { type: 'warning', confirmButtonText: '重新生成', cancelButtonText: '取消' });
  } catch {
    return;
  }
  if (mode === 'video') {
    runAuto('video', shots.map(row => row.id), true);
    return;
  }
  runAuto(mode, null, true);
}
async function runAuto(mode, selectedIds, fresh = false, options = {}) {
  if (!projectKey()) {
    ElMessage.error('项目编号丢了');
    return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
  }
  let shots = boardShots.value.slice();
  if (!shots.length) {
    ElMessage.error('当前快照没有镜头');
    return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
  }
  if (mode === 'video' && Array.isArray(selectedIds)) {
    const picked = new Set(selectedIds.map(id => String(id)));
    shots = shots.filter(row => picked.has(String(row.id)));
    if (!shots.length) {
      ElMessage.error('请选择镜头');
      return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
    }
  }
  const held = shots.filter(row => row.disabled).length;
  shots = runnableShots(shots);
  if (!shots.length) {
    ElMessage.error(held ? '这些镜头都已停用' : '当前快照没有镜头');
    return { stopped: true, failed: 0, skipped: 0, succeeded: 0 };
  }
  if (held && !options.quiet) ElMessage.info(`已跳过 ${held} 条停用镜头`);
  if (mode === 'video') {
    await startServerVideo(shots.map(row => row.id), 1, options.generateEnd !== false, fresh, 'video', options.faceRefine !== false);
    return;
  }
  const jobToken = lockJob();
  const token = ++runMark.token;
  const controller = new AbortController();
  const signal = controller.signal;
  if (mode === 'prompt') promptStops.add(controller);
  else {
    allStops.add(controller);
    runMark.running = true;
  }
  bumpStops();
  recordPage.value = 1;
  autoPrompt.done = 0;
  autoPrompt.total = mode === 'video' ? 0 : shots.length;
  autoVideo.done = 0;
  autoVideo.total = mode === 'prompt' || mode === 'all' ? 0 : shots.length;
  const queue = [];
  if (mode !== 'video') {
    shots.forEach(row => queue.push({
      key: `p-${row.id}-${token}`,
      shotId: row.id,
      shotCode: row.shot_code || String(row.id),
      kind: 'prompt',
      note: '',
    }));
  }
  if (mode !== 'prompt' && mode !== 'all') {
    shots.forEach(row => queue.push({
      key: `v-${row.id}-${token}`,
      shotId: row.id,
      shotCode: row.shot_code || String(row.id),
      kind: 'video',
      note: '',
    }));
  }
  let succeeded = 0;
  let failed = 0;
  let skipped = 0;
  let stopped = false;
  let noteId = 0;
  let handedOff = false;
  try {
    if (selectedBoard.value?.importId && (mode === 'prompt' || mode === 'all')) {
      const note = await openFlowNote(
        mode === 'prompt' ? 'prompt' : 'prompt_video',
        selectedBoard.value.importId,
        mode === 'prompt' ? '正在生成提示词' : '正在生成提示词和视频',
      );
      noteId = note?.id || 0;
      if (note) pinLlmSession(note);
    }
    for (const item of queue) {
      if (signal.aborted) break;
      const record = openRecord(item);
      item.record = record;
      try {
        const row = (detail.value?.shots || []).find(shotRow => String(shotRow.id) === String(item.shotId));
        if (!row) throw new Error('镜头已不在表格里');
        if (item.kind === 'prompt') await runPromptShot(row, item, signal, fresh);
        else await runVideoShot(row, item, signal);
        record.result = '成功';
        if (!record.reason) record.reason = item.kind === 'prompt' ? '已写回提示词' : '视频已生成';
        succeeded += 1;
      } catch (err) {
        if (isStop(err) || signal.aborted) {
          record.result = '已停止';
          record.reason = '已停止';
          stopped = true;
        } else if (err?.skip || (item.kind === 'video' && isMissingPositive(err))) {
          record.result = '跳过';
          record.reason = err?.message || (item.kind === 'prompt' ? '已有视频提示词、首尾帧提示词和负向提示词' : '没有视频提示词');
          skipped += 1;
        } else {
          record.result = '失败';
          record.reason = err?.message || '失败';
          failed += 1;
        }
      } finally {
        if (item.kind === 'prompt') autoPrompt.done += 1;
        else autoVideo.done += 1;
      }
      if (stopped) break;
    }
    if (mode === 'all' && !stopped && !signal.aborted) {
      if (failed && !options.quiet) ElMessage.warning(`有 ${failed} 条提示词没写成，视频仍会按指定首帧、指定尾帧或上镜尾帧提交`);
      const count = Math.min(8, Math.max(1, Math.round(Number(options.videoCount) || 1)));
      handedOff = Boolean(await startServerVideo(shots.map(row => row.id), count, options.generateEnd !== false, fresh, 'all', options.faceRefine !== false));
    } else if (!options.quiet && !stopped && !signal.aborted) {
      const parts = [ `成功 ${succeeded}` ];
      if (failed) parts.push(`失败 ${failed}`);
      if (skipped) parts.push(`跳过 ${skipped}`);
      if (mode === 'prompt' || mode === 'all') {
        const rows = queue
          .map(item => item.record)
          .filter(row => row?.result === '失败')
          .map(row => ({ shot_code: row.shotCode, title: row.action, reason: row.reason }));
        rememberPromptRun(succeeded, failed, skipped, rows);
        if (failed) promptFailOpen.value = true;
      }
      if (failed) ElMessage.warning(`执行结束，${parts.join('，')}`);
      else if (skipped) ElMessage.success(`执行结束，${parts.join('，')}`);
      else ElMessage.success('执行结束');
    }
  } finally {
    clearLlmPin();
    if (mode === 'prompt') promptStops.delete(controller);
    else {
      allStops.delete(controller);
      runMark.running = allStops.size > 0;
    }
    bumpStops();
    unlockJob(jobToken);
    if (noteId) {
      const status = stopped || signal.aborted ? 'stopped' : (failed ? 'failed' : 'success');
      const message = handedOff
        ? `提示词成功 ${succeeded}，失败 ${failed}，跳过 ${skipped}。视频已转入后台`
        : `成功 ${succeeded}，失败 ${failed}，跳过 ${skipped}`;
      await finishFlowNote(noteId, status, message);
    }
  }
  return { stopped: stopped || signal.aborted, failed, skipped, succeeded };
}
function resetShotForm() {
  shot.description = '';
  shot.positive_zh = '';
  shot.frame_start_zh = '';
  shot.frame_end_zh = '';
  shot.shot_sizes = [ '中景' ];
  shot.camera_moves = [ '固定' ];
  shot.after_shot_id = null;
}
function shotPickLabel(row) {
  const code = row?.shot_code || row?.id || '';
  const text = String(row?.description || '').replace(/\s+/g, ' ').trim();
  const clip = text.length > 24 ? `${text.slice(0, 24)}…` : text;
  return clip ? `${code} ${clip}` : String(code);
}
const shotMoveTargets = computed(() => (detail.value?.shots || []).filter(row => (
  String(row.import_id || '') === String(shotMoveImport.value || '') && String(row.id) !== String(shotMoveId.value || '')
)));
const shotMoveCode = computed(() => {
  const row = (detail.value?.shots || []).find(item => String(item.id) === String(shotMoveId.value || ''));
  return row?.shot_code || shotMoveId.value || '';
});
function openShotMove(row) {
  shotMoveId.value = row.id;
  shotMoveImport.value = row.import_id;
  shotMoveAfter.value = null;
  shotMoveOpen.value = true;
}
async function confirmShotMove() {
  if (!shotMoveAfter.value) {
    ElMessage.warning('请选择镜头');
    return;
  }
  try {
    await request(`/projects/${projectKey()}/shots/${shotMoveId.value}/move`, {
      method: 'post',
      data: { after_shot_id: shotMoveAfter.value },
    });
    shotMoveOpen.value = false;
    await load();
    ElMessage.success('顺序已调整');
  } catch (err) {
    ElMessage.error(err.message || '没有调整顺序');
  }
}
const directorPick = ref([]);
function onDirectorPick(rows) {
  directorPick.value = rows || [];
}
function openDirector() {
  if (!selectedBoard.value) return;
  const ids = directorPick.value.map(row => row.id).join(',');
  const taskId = route.params.taskId || 'board';
  router.push({
    path: `/projects/${route.params.id}/tasks/${taskId}`,
    query: {
      node: 'director',
      shots: ids,
      import: String(selectedBoard.value.importId || ''),
    },
  });
}
function openShotCreate() {
  if (!selectedBoard.value) return;
  resetShotForm();
  shotCreateOpen.value = true;
}
async function addShot() {
  const current = selectedBoard.value;
  if (!current) return;
  const sizes = Array.isArray(shot.shot_sizes) && shot.shot_sizes.length ? shot.shot_sizes : [ '中景' ];
  const moves = Array.isArray(shot.camera_moves) && shot.camera_moves.length ? shot.camera_moves : [ '固定' ];
  try {
    await request(`/projects/${projectKey()}/shots`, {
      method: 'post',
      data: {
        ...shot,
        shot_sizes: sizes,
        shot_size: sizes.join(','),
        camera_moves: moves,
        camera_move: moves.join(','),
        import_id: current.importId,
        after_shot_id: shot.after_shot_id || undefined,
      },
    });
    shotCreateOpen.value = false;
    resetShotForm();
    await load();
    ElMessage.success('已新增镜头');
  } catch (err) {
    ElMessage.error(err.message || '没有新增');
  }
}
watch(() => props.launchShotId, (id) => {
  if (!id) return;
  shotDrawerMode.value = 'detail';
  shotDrawerSurface.value = 'all';
  generateShotId.value = id;
  generateOpen.value = true;
}, { immediate: true });
watch(step, (value, previous) => {
  if (value === 4 && previous && previous !== 4) load().catch(() => {});
});
let serverRunTimer = null;
let serverRunFlying = false;
let serverRunAlive = true;
let serverRunMisses = 0;
const serverPollKey = '__cartoonServerRunTimer';
function stopServerPoll() {
  const previous = window[serverPollKey];
  if (previous) clearInterval(previous);
  window[serverPollKey] = null;
  if (serverRunTimer) clearInterval(serverRunTimer);
  serverRunTimer = null;
}
function armServerPoll() {
  if (!serverRunAlive || serverRunTimer) return;
  stopServerPoll();
  serverRunTimer = setInterval(() => { syncServerRuns(); }, 1000);
  window[serverPollKey] = serverRunTimer;
}
async function syncServerRuns() {
  if (!serverRunAlive) {
    stopServerPoll();
    return;
  }
  if (serverRunFlying) return;
  const id = projectKey();
  if (!id) return;
  serverRunFlying = true;
  let busy = false;
  try {
    const [ data, job ] = await Promise.all([
      request(`/projects/${id}/runs`),
      request(`/projects/${id}/auto-jobs/current`).catch(() => null),
    ]);
    liveRuns.value = data?.runs || [];
    const promptRuns = liveRuns.value.filter(item => item.kind === 'prompt');
    const tasks = data?.tasks || [];
    const jobRunning = job?.status === 'running';
    const tasksLive = tasks.length > 0;
    runMark.promptLive = promptRuns.length > 0;
    runMark.prompt.active = promptRuns.length;
    noteJobSources(job, jobRunning);
    if (jobRunning) {
      applyAutoJob(job);
      takeJobPulse(job?.data_seq, job?.data_kind, refreshForPulse);
    } else if (!allStops.size) {
      if (job && (!autoRecords.value.length || String(autoRecords.value[0]?.id || '').startsWith('job-'))) {
        autoRecords.value = jobRecords(job);
      }
      if (!tasksLive || finishedVideoBucket()) {
        const resumed = tasksLive ? continuingBatch(tasks) : null;
        autoVideo.done = resumed?.done || 0;
        autoVideo.total = resumed?.total || 0;
        autoVideo.active = 0;
      }
      if (!allStops.size) autoRunning.value = false;
      runMark.videoLive = tasksLive;
      runMark.video.active = tasksLive ? tasks.length : 0;
      if (runMark.videoLive && !autoVideo.total) {
        autoVideo.total = tasks.length;
        autoVideo.done = 0;
      }
    }
    if (!jobRunning && !tasksLive) runMark.videoLive = false;
    if (tasksLive && !(Number(autoVideo.total) > 0)) {
      autoVideo.total = tasks.length;
      autoVideo.done = 0;
      autoVideo.active = tasks.length;
      runMark.videoLive = true;
    }
    if (!runMark.running && !promptBatchLive.value) {
      if (runMark.promptLive && !runMark.prompt.total) {
        runMark.prompt.total = promptRuns.length;
        runMark.prompt.done = 0;
      }
    }
    const textLive = liveRuns.value.some(item => [ 'script', 'outline', 'prompt', 'prompt-form' ].includes(item.kind));
    busy = Boolean(runMark.running || runMark.promptLive || runMark.videoLive || textLive || jobRunning || tasksLive);
    serverRunMisses = 0;
  } catch {
    serverRunMisses += 1;
    if (serverRunMisses >= 3) {
      liveRuns.value = [];
      runMark.promptLive = false;
      runMark.prompt.active = 0;
      if (!allStops.size && !promptStops.size) {
        runMark.videoLive = false;
        runMark.video.active = 0;
      }
    }
    busy = serverRunMisses < 3 || promptBatchLive.value || autoRunning.value || Boolean(runMark.controller);
  } finally {
    serverRunFlying = false;
    if (!serverRunAlive || !busy) stopServerPoll();
    else armServerPoll();
  }
}
onMounted(async () => {
  serverRunAlive = true;
  await region.run(async () => {
  const [catalog, metaRes] = await Promise.all([
    request('/novel-catalog').catch(() => []),
    request('/meta').catch(() => null),
  ]);
  novels.value = catalog || [];
  if (metaRes) {
    meta.visual_styles = metaRes.visual_styles || [];
    meta.style_classes = metaRes.style_classes || [];
    meta.shot_sizes = metaRes.shot_sizes || meta.shot_sizes;
    meta.camera_moves = metaRes.camera_moves || meta.camera_moves;
    if (metaRes.topic_options?.length) meta.topic_options = metaRes.topic_options;
  }
  await load();
  await Promise.all([
    loadChapters(projectForm.source_novel_id),
    loadNovelBrief(projectForm.source_novel_id),
  ]);
  await syncServerRuns();
  });
});
onUnmounted(() => {
  serverRunAlive = false;
  stopServerPoll();
  stopFrameBoardWatch();
  for (const shotId of frameSideWatches.keys()) stopBoardSideWatch(shotId);
});
</script>

<style scoped>
.cartoon-purpose-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.cartoon-shot-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.cartoon-full-size {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}
.cartoon-full-size span { color: #5c6b62; font-size: 13px; }
.cartoon-shot-head .cartoon-module__title { margin: 0; }
.cartoon-frame-board-pane {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cartoon-frame-board-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.cartoon-frame-board-bar .cartoon-module__hint { margin: 0; }
.cartoon-frame-board {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.cartoon-frame-card {
  min-width: 0;
  border: 1px solid #d7e4dc;
  border-radius: 10px;
  background: #fff;
  padding: 10px;
}
.cartoon-frame-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.cartoon-frame-card__code {
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cartoon-frame-card__pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.cartoon-frame-card__shot { min-width: 0; margin: 0; }
.cartoon-frame-card__shot :deep(.el-image) {
  width: 100%;
  height: 120px;
  border-radius: 6px;
  background: #e7f3eb;
}
.cartoon-frame-card__empty {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: #f4f7f5;
  color: #7d8b84;
  font-size: 12px;
}
.cartoon-frame-card__shot figcaption {
  margin-top: 4px;
  text-align: center;
  font-size: 12px;
  color: #5c6b62;
}
.cartoon-shot-head__side { display: flex; align-items: center; gap: 12px; }
.cartoon-shot-page {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
}
.cartoon-shot-page :deep(.el-tabs) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.cartoon-shot-page :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
}
.cartoon-shot-page :deep(.el-tab-pane) {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.cartoon-shot-page :deep(.el-tab-pane) > .el-table {
  flex: 1 1 0;
  min-height: 120px;
}
.cartoon-shot-page :deep(.el-tab-pane) > .cartoon-pager { margin-top: auto; }
.cartoon-drawer-footer { display: flex; flex-direction: column; gap: 8px; }
.cartoon-drawer-footer__actions { display: flex; justify-content: flex-end; gap: 8px; }
.cartoon-setting-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: 24px;
  row-gap: 0;
}
.cartoon-coverage { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.cartoon-coverage__tag { cursor: pointer; }
.cartoon-snap-page > .cartoon-snap-source {
  flex: 0 0 auto;
}
.cartoon-snap-source :deep(.el-tabs__content) {
  display: grid;
}
.cartoon-snap-source :deep(.el-tab-pane) {
  display: block !important;
  grid-area: 1 / 1;
}
.cartoon-snap-source :deep(.el-tab-pane[aria-hidden="true"]) {
  visibility: hidden;
  pointer-events: none;
  z-index: 0;
}
.cartoon-snap-source :deep(.el-tab-pane[aria-hidden="false"]) {
  visibility: visible;
  z-index: 1;
}
.cartoon-snap-source :deep(#pane-pull) {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.cartoon-snap-page > .cartoon-snap-list {
  flex: 1 1 0;
  min-height: 0;
  margin-bottom: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cartoon-snap-list :deep(.el-table) {
  flex: 1 1 0;
  min-height: 0;
}
.cartoon-snap-table { width: 100%; }
.cartoon-snap-title { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.cartoon-snap-table :deep(.cartoon-chapter-cell .cell) { overflow: hidden; }
.cartoon-snap-table :deep(.cartoon-ops-cell .cell) { white-space: normal; line-height: 1.4; }
.cartoon-shot-table :deep(.cartoon-ops-cell .cell) { white-space: normal; line-height: 1.6; }
.cartoon-chapter-clamp {
  display: block;
  width: 100%;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: #1f3d2c;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.cartoon-chapter-clamp:hover { color: #2f8a5b; }
.cartoon-col-hint { display: inline-flex; align-items: center; gap: 4px; }
.cartoon-col-hint .el-icon { color: #5c6b62; cursor: help; }
.cartoon-missing { color: #c45656; margin-left: 8px; font-size: 12px; }
.cartoon-script-tabs { flex: 1 1 auto; min-height: 280px; display: flex; flex-direction: column; }
.cartoon-script-tabs :deep(.el-tabs__content) {
  flex: 1 1 auto;
  min-height: 240px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cartoon-script-tabs :deep(.el-tab-pane) {
  flex: 1 1 auto;
  min-height: 220px;
  overflow: auto;
  display: flex;
  flex-direction: column;
}
.cartoon-script-tabs :deep(.el-tab-pane) > .cartoon-pager { margin-top: auto; flex: none; }
.cartoon-snap__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
}
.cartoon-snap__actions :deep(.el-button + .el-button) { margin-left: 0; }
.cartoon-snap__actions :deep(.el-button-group .el-button + .el-button) { margin-left: -1px; }
.cartoon-board { display: flex; gap: 16px; align-items: stretch; width: 100%; min-width: 0; min-height: 0; flex: 1; overflow: hidden; }
.cartoon-board__snaps { flex: 0 0 240px; display: flex; flex-direction: column; gap: 8px; min-height: 0; overflow: auto; }
.cartoon-board__label { margin: 0; color: #5c6b62; font-size: 13px; }
.cartoon-board__snap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  text-align: left;
  border: 1px solid rgba(47, 138, 91, 0.25);
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
}
.cartoon-board__snap.is-active { border-color: #2f8a5b; background: #eef7f1; }
.cartoon-board__snap-title { flex: 1 1 100%; font-weight: 600; }
.cartoon-board__snap-count { color: #5c6b62; font-size: 12px; }
.cartoon-board__main { flex: 1; min-width: 0; min-height: 0; overflow: hidden; display: flex; flex-direction: column; }
.cartoon-shot-table { width: 100%; }
.cartoon-prompt-models p { margin: 0; line-height: 1.5; word-break: break-all; }
.cartoon-pager { margin-top: 12px; justify-content: flex-end; }
.cartoon-board__main > .cartoon-pager,
.cartoon-shot-page :deep(.el-tab-pane) > .cartoon-pager { margin-top: auto; }
.cartoon-board__head { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 8px; margin-bottom: 12px; }
.cartoon-script { margin-top: 8px; }
.cartoon-script h4 { margin: 16px 0 8px; font-size: 15px; }
.cartoon-script__list { margin: 0; padding-left: 1.2em; }
.cartoon-script__list li { margin-bottom: 10px; }
.cartoon-script__note { margin: 6px 0 0; color: #5c6b62; white-space: pre-wrap; }
.cartoon-script__edithead { justify-content: space-between; }
.cartoon-script__edithead h4 { margin: 0; }
.cartoon-frame-thumb { object-fit: contain; border-radius: 4px; background: #e7f3eb; display: block; cursor: zoom-in; }
.cartoon-carry__item { padding: 0; border: 0; background: transparent; cursor: zoom-in; }
.cartoon-carry__item img { display: block; object-fit: contain; border-radius: 4px; background: #e7f3eb; }
.cartoon-carry__full { display: block; width: 100%; max-height: 60vh; object-fit: contain; background: #e7f3eb; }
.cartoon-carry__nav { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; }
.cartoon-script__scene { margin-bottom: 12px; padding: 10px 12px; border: 1px solid rgba(47, 138, 91, 0.18); border-radius: 8px; background: #f7fbf8; }
.cartoon-script__scene.is-wardrobe { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 12px; align-items: start; }
.cartoon-script__wardrobe { margin: 0; padding: 8px 10px; border-left: 1px solid rgba(47, 138, 91, 0.18); }
.cartoon-script__wardrobe span { display: block; margin-bottom: 4px; font-weight: 600; }
.cartoon-script__wardrobe p { margin: 0; white-space: pre-wrap; }
@media (max-width: 900px) {
  .cartoon-setting-grid { grid-template-columns: 1fr; }
}
.cartoon-status-tag {
  margin: 0 4px 4px;
}
.cartoon-pace {
  color: #2f8a5b;
  font-size: 13px;
  line-height: 32px;
  white-space: nowrap;
}
.cartoon-prompt-tabs-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.cartoon-prompt-tabs {
  display: flex;
  width: fit-content;
  margin-bottom: 0;
  border: 1px solid rgba(47, 138, 91, 0.35);
  border-radius: 6px;
  overflow: hidden;
}
.cartoon-prompt-tabs button {
  border: 0;
  background: transparent;
  padding: 6px 14px;
  color: #1f3d2c;
  cursor: pointer;
}
.cartoon-prompt-tabs button.is-active { background: #2f8a5b; color: #fff; }
</style>
