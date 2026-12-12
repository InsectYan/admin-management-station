<template>
<div v-if="!api.project" class="cartoon-workbench cartoon-workbench--boot">
    <LoadMask :loading="api.entryLoading" />
    <p v-if="api.error && !api.entryLoading" class="cartoon-module__hint is-error">{{ api.error }}</p>
  </div>
  <div v-else class="cartoon-workbench" :class="{ 'is-live-wide': api.liveWide }">
    <aside class="cartoon-workbench__nav">
      <el-button link type="primary" @click="api.router.push(`/projects/${api.projectId}`)">← 返回项目</el-button>
      <h1>{{ api.project.name }}</h1>
      <button
        v-for="item in api.nodes"
        :key="item.id"
        type="button"
        class="cartoon-workbench__node"
        :class="{ 'is-active': api.node === item.id }"
        @click="api.selectNode(item.id)"
      >
        <i class="cartoon-workbench__dot" :class="`is-${api.nodeMark(item.id)}`" />
        {{ item.title }}
      </button>
    </aside>
    <RegionLoad class="cartoon-workbench__main" :loading="api.entryLoading || api.voiceLoading">
      <div class="cartoon-pipeline-bar cartoon-local-bar">
        <button type="button" class="cartoon-local-bar__queue" @click="api.openLocalQueue">{{ api.localQueueText }}</button>
        <el-button size="small" type="danger" plain :disabled="!api.liveItems.length || api.stoppingAll" @click="api.stopAllWork">停止全部</el-button>
      </div>
      <section v-if="api.customNodes.length || api.episode?.warning" class="cartoon-module cartoon-workbench__note">
        <h3 class="cartoon-module__title">专项检查</h3>
        <p v-if="api.episode?.warning" class="cartoon-module__hint is-warning">{{ api.episode.warning }}</p>
        <div class="cartoon-toolbar">
          <el-button v-for="item in api.customNodes" :key="item.node_key" @click="api.runCustom(item)">运行{{ item.title }}</el-button>
        </div>
      </section>
      <ProjectDetailPage v-if="api.scriptStep" :key="api.projectId" :forced-step="api.scriptStep" :nav-target="api.navTarget" :launch-shot-id="api.launchShotId" :pipeline-running="api.pipelineRunning" :pipeline-run="api.pipeline" :stop-all-token="api.stopAllToken" :live-stop="api.liveStop" @saved="api.load(false)" />
      <DirectorPage v-else-if="api.node === 'director'" :stop-all-token="api.stopAllToken" />
      <FullAutoPage v-else-if="api.node === 'pipeline'" />

<AssetPane v-else-if="api.node === 'assets'" />


<VoicePane v-else-if="api.node === 'voice'" />

      <section v-else-if="api.node === 'subtitle'" class="cartoon-module cartoon-workbench__note">
        <h3 class="cartoon-module__title">字幕</h3>
        <p class="cartoon-module__hint">用镜头台词和已登记的字幕样式排时间轴，不调用技能。节点未启用时不能排。</p>
        <div class="cartoon-toolbar">
          <el-button type="primary" @click="api.buildSubtitles">按台词排时间轴</el-button>
        </div>
      </section>
      <section v-else-if="api.node === 'review'" class="cartoon-module cartoon-workbench__note">
        <h3 class="cartoon-module__title">AI 初审</h3>
        <p class="cartoon-module__hint">初审只列出问题。通过或驳回仍在人工确认里完成。</p>
        <div class="cartoon-toolbar">
          <el-button @click="api.suggestReview">请技能建议</el-button>
          <el-button type="primary" :disabled="!api.reviewSuggestions.length" @click="api.applyReview">记下问题</el-button>
        </div>
        <el-table v-if="api.findings.length" :data="api.findings" size="small">
          <el-table-column prop="level" label="级别" width="90" fixed="left" />
          <el-table-column prop="message" label="问题" />
          <el-table-column prop="node" label="回到" width="100" />
        </el-table>
      </section>

<PreviewPane v-else-if="api.node === 'preview'" />

      <template v-else-if="api.node === 'compose'">
        <ProjectEditPage />
      </template>
      <template v-else-if="api.node === 'export'">
        <ExportSpecs class="cartoon-workbench__note" :project-id="api.projectId" />
        <p class="cartoon-module__hint cartoon-workbench__note">这里按规格重新编码已有成片。有台词时烧进画面，长版可以混入背景音乐。原来的成片在「合成」页点「导出成片」。</p>
      </template>
    </RegionLoad>
    <aside class="cartoon-workbench__side">
      <div class="cartoon-live__head">
        <h2>执行中</h2>
        <el-button link type="primary" @click="api.liveWide = !api.liveWide">{{ api.liveWide ? '收起' : '展开' }}</el-button>
      </div>
      <p v-if="!api.liveItems.length" class="cartoon-live__empty">没有正在执行的任务</p>
      <div v-else class="cartoon-live__list">
        <article v-for="item in api.liveItems" :key="item.key" class="cartoon-live-card">
          <el-tooltip placement="left" :content="item.project_name" :show-after="300">
            <p class="cartoon-live-card__title">{{ item.project_name }}</p>
          </el-tooltip>
          <el-tooltip v-if="item.snapshot_title" placement="left" :content="item.snapshot_title" :show-after="300">
            <p class="cartoon-live-card__snap">{{ item.snapshot_title }}</p>
          </el-tooltip>
          <el-tooltip placement="left" :content="item.category_label" :show-after="300">
            <p>{{ item.category_label }}</p>
          </el-tooltip>
          <el-tooltip placement="left" :content="api.liveProgress(item)" :show-after="300">
            <p>{{ api.liveProgress(item) }}</p>
          </el-tooltip>
          <el-tooltip v-if="!item.waiting" placement="left" :content="api.liveElapsed(item) ? `已执行 ${api.liveElapsed(item)}` : '已执行'" :show-after="300">
            <p>{{ api.liveElapsed(item) ? `已执行 ${api.liveElapsed(item)}` : '已执行' }}</p>
          </el-tooltip>
          <el-tooltip v-if="!item.waiting && api.liveClock(item)" placement="left" :content="api.liveClock(item)" :show-after="300">
            <p>{{ api.liveClock(item) }}</p>
          </el-tooltip>
          <el-button-group class="cartoon-live-card__actions">
            <el-button size="small" @click="api.openLiveDetail(item)">详情</el-button>
            <el-button size="small" type="danger" plain :loading="api.stoppingKey === item.key" @click="api.stopLive(item)">停止</el-button>
          </el-button-group>
        </article>
      </div>
    </aside>

<WorkbenchDialogs />

  </div>
</template>
<script setup>
import { provide, reactive } from 'vue';
import { installWorkbench } from '../composables/workbench/index.js';
import '../styles/workbench.css';
import AssetPane from '../components/workbench/AssetPane.vue';
import VoicePane from '../components/workbench/VoicePane.vue';
import PreviewPane from '../components/workbench/PreviewPane.vue';
import WorkbenchDialogs from '../components/workbench/WorkbenchDialogs.vue';
import ProjectDetailPage from './ProjectDetailPage.vue';
import ProjectEditPage from './ProjectEditPage.vue';
import ExportSpecs from '../components/ExportSpecs.vue';
import RegionLoad from '../components/RegionLoad.vue';
import LoadMask from '../components/LoadMask.vue';
import FullAutoPage from './FullAutoPage.vue';
import DirectorPage from './DirectorPage.vue';
const box = {};
installWorkbench(box);
const api = reactive(box);
provide('cartoonWorkbench', api);
</script>
