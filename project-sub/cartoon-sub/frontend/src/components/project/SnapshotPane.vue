<script setup>
import { inject } from 'vue';
import { canMake } from '../../lib/appAccess.js';
import { QuestionFilled } from '@element-plus/icons-vue';
const api = inject('cartoonProjectDetail');
</script>

<template>
<section v-show="api.step === 2 && !api.isLocal" class="cartoon-snap-page">
      <div class="cartoon-module cartoon-snap-source">
        <el-tabs v-model="api.snapSourceTab">
          <el-tab-pane label="从小说拉取" name="pull">
            <p class="form-callout">新项目按叙事工作台已发布的故事包版本拉取。旧项目仍可直接拉章节，并标记为未钉扎。</p>
            <el-form label-position="top">
              <el-form-item v-if="api.packageVersions.length" label="故事包版本">
                <el-select v-model="api.packageVersion" placeholder="选择已发布版本" style="width: 100%" @change="api.onPackageVersion">
                  <el-option v-for="item in api.packageVersions" :key="item.version" :label="`v${item.version} · ${item.published_at || ''}`" :value="item.version" />
                </el-select>
              </el-form-item>
              <el-alert v-else-if="api.pinRequired" type="info" show-icon :closable="false" title="还没有已发布的故事包。可以直接拉取这一章正文，快照会标为未钉扎。" />
              <el-form-item label="章节">
                <el-select v-model="api.chapterId" filterable placeholder="选择章节" style="width: 100%" :disabled="!api.projectForm.source_novel_id">
                  <el-option v-for="item in api.pullChapters" :key="item.id" :label="item.label || item.title" :value="String(item.id)" />
                </el-select>
              </el-form-item>
              <el-button type="primary" :disabled="!api.chapterId || !canMake() || (api.pinRequired && api.packageVersions.length && !api.packageVersion)" @click="api.pull">{{ api.pullLabel }}</el-button>
              <el-button :disabled="!api.projectForm.source_novel_id || !canMake() || api.pullingAll || (api.pinRequired && api.packageVersions.length && !api.packageVersion)" :loading="api.pullingAll" @click="api.pullAll">一键添加快照</el-button>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="手工快照" name="manual">
            <el-form label-position="top">
              <el-form-item label="标题"><el-input v-model="api.chapterTitle" /></el-form-item>
              <el-form-item label="正文"><el-input v-model="api.body" type="textarea" :rows="6" /></el-form-item>
              <el-button :disabled="!canMake()" @click="api.saveImport">保存手工快照</el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="cartoon-module cartoon-snap-list">
        <div class="cartoon-module__head">
          <h3 class="cartoon-module__title">已有快照</h3>
          <div class="cartoon-page-extra">
            <el-button-group>
              <el-button type="primary" :disabled="api.snapshotBatchLive" @click="api.openSnapshotBatch('generate')">批量生成</el-button>
              <el-button type="primary" :disabled="api.snapshotVideoLive" @click="api.openSnapshotBatch('video')">批量视频</el-button>
            </el-button-group>
            <el-button type="danger" plain :disabled="!canMake() || !api.liveImports.length" @click="api.openSnapshotDelete">批量删除</el-button>
          </div>
        </div>
        <p v-if="api.snapshotBatchLive" class="cartoon-module__hint">{{ api.batchRunMessage('snapshot-batch') }}</p>
        <p v-if="api.snapshotVideoLive" class="cartoon-module__hint">{{ api.batchRunMessage('snapshot-video') }}</p>
        <el-table :data="api.liveImports" row-key="id" class="cartoon-snap-table" height="100%" empty-text="还没有章节快照">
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
              <button type="button" class="cartoon-chapter-clamp" @click="api.openChapterBody(row)">{{ api.chapterPreview(row.body_preview || row.body) || '还没有正文' }}</button>
            </template>
          </el-table-column>
          <el-table-column label="是否已有剧本" width="120">
            <template #default="{ row }">{{ api.hasScript(row) ? '有' : '无' }}</template>
          </el-table-column>
          <el-table-column label="场次数" width="88">
            <template #default="{ row }">{{ api.sceneCount(row) }}</template>
          </el-table-column>
          <el-table-column label="分镜数" width="88">
            <template #default="{ row }">{{ api.shotCountOf(row) }}</template>
          </el-table-column>
          <el-table-column width="130">
            <template #header>
              <span class="cartoon-col-hint">视频产物
                <el-tooltip content="左边是已有视频的镜头数，右边是该章节的镜头数。一个镜头有多条视频只计 1。" placement="top">
                  <el-icon><QuestionFilled /></el-icon>
                </el-tooltip>
              </span>
            </template>
            <template #default="{ row }">{{ api.productRatio(row, 'video') }}</template>
          </el-table-column>
          <el-table-column width="130">
            <template #header>
              <span class="cartoon-col-hint">图片产物
                <el-tooltip content="左边是已有图片的镜头数，右边是该章节的镜头数。一个镜头有多张图片只计 1。" placement="top">
                  <el-icon><QuestionFilled /></el-icon>
                </el-tooltip>
              </span>
            </template>
            <template #default="{ row }">{{ api.productRatio(row, 'image') }}</template>
          </el-table-column>
          <el-table-column label="执行中任务" min-width="140">
            <template #default="{ row }">{{ api.runningLabel(row) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="460" fixed="right" class-name="cartoon-ops-cell">
            <template #default="{ row }">
              <div class="cartoon-snap__actions">
                <el-button type="primary" :disabled="!canMake() || api.autoModeId === row.id || api.scriptBusy(row.id)" @click="api.generateScript(row)">生成剧本</el-button>
                <el-button-group>
                  <el-button :disabled="!canMake() || api.autoModeId === row.id || api.scriptBusy(row.id) || api.outlineBusy(row.id)" title="从剧本一直做到视频" @click="api.runFullAuto(row)">全流程</el-button>
                  <el-button type="primary" :disabled="!canMake() || api.scriptBusy(row.id) || api.outlineBusy(row.id)" title="先生成剧本，再按剧本拆分分镜" @click="api.runSemiAuto(row)">到分镜</el-button>
                </el-button-group>
                <el-button v-if="api.hasScript(row)" type="primary" plain @click="api.openScriptPage(row)">查看剧本</el-button>
                <el-button type="danger" plain :disabled="!canMake()" @click="api.removeSnapshot(row)">删除快照</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>
</template>
