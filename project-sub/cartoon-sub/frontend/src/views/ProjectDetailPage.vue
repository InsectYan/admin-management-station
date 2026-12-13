<template>
<PageShell v-if="api.detail" :title="api.embedded ? '' : api.detail.project.name" :loading="!api.region.covered && api.region.loading">
    <template v-if="!api.embedded" #extra>
      <el-button link type="primary" @click="api.router.push(`/projects/${api.projectKey()}`)">返回详情</el-button>
    </template>
    <FlowSteps v-if="!api.embedded" :steps="api.steps" :current="api.step" @select="api.step = $event" />

    <section v-show="api.step === 1" class="cartoon-module">
      <h3 class="cartoon-module__title">项目设定</h3>
      <el-form label-position="top">
        <div class="cartoon-setting-grid">
          <el-form-item label="项目名称">
            <el-input v-model="api.projectForm.name" />
          </el-form-item>
          <el-form-item v-if="!api.isLocal" label="来源小说">
            <el-select v-model="api.projectForm.source_novel_id" filterable clearable placeholder="从小说平台选择" style="width: 100%" @change="api.onNovelChange">
              <el-option v-for="item in api.novels" :key="item.id" :label="item.title" :value="String(item.id)" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="supportsAv(api.detail.project.content_type)">
            <template #label>
              <span class="form-field-label">专题<FormTip text="可多选。选了的专题都会在常规提示词之后各走一次收口。AV 仍先写常规稿，双方都写明满二十一岁才套亲密子模版。健身只改动作路径。" /></span>
            </template>
            <el-select v-model="api.projectForm.topics" multiple clearable placeholder="可不选" style="width: 100%">
              <el-option v-for="item in api.meta.topic_options" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="画面风格">
            <el-select v-model="api.projectForm.visual_style" filterable clearable placeholder="选择画风" style="width: 100%">
              <el-option-group v-for="group in api.styleGroups" :key="group.label" :label="group.label">
                <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
              </el-option-group>
            </el-select>
          </el-form-item>
          <StyleClassFields v-model="api.projectForm.style_layers" :classes="api.meta.style_classes" />
        </div>
        <el-form-item>
          <template #label>
            <span class="form-field-label">时代背景<FormTip text="自动抽资产、生图、写提示词和生视频都会带上。画风只管怎么画。这里写年代、地域、日常穿着，以及不要出现的时代。正文已经写明的衣服和房间仍以正文为准。" /></span>
          </template>
          <el-input v-model="api.projectForm.era_note" type="textarea" :rows="4" maxlength="2000" show-word-limit placeholder="例如：现代中国都市，日常是当代便装和城市室内。不要汉服、铠甲、西式古堡和未来制服。" />
        </el-form-item>
        <el-button type="primary" :disabled="!canMake()" @click="api.saveProject">保存设定</el-button>
      </el-form>
      <NovelBriefPanel v-if="!api.isLocal" :novel="api.novelBrief" :loading="api.novelLoading" />
    </section>

    <section v-if="api.step === 2 && api.isLocal" class="cartoon-module">
      <h3 class="cartoon-module__title">本地文案</h3>
      <CopyBlocks :project-id="api.route.params.id" />
    </section>


<SnapshotPane />



<ScriptChapterPane />



<ShotBoardPane />



<ProjectDialogs />

  </PageShell>
</template>
<script setup>
import { computed, provide, reactive } from 'vue';
import { installProjectDetail } from '../composables/projectDetail/index.js';
import '../styles/project-detail.css';
import SnapshotPane from '../components/project/SnapshotPane.vue';
import ScriptChapterPane from '../components/project/ScriptChapterPane.vue';
import ShotBoardPane from '../components/project/ShotBoardPane.vue';
import ProjectDialogs from '../components/project/ProjectDialogs.vue';
import PageShell from '../components/PageShell.vue';
import FlowSteps from '../components/FlowSteps.vue';
import NovelBriefPanel from '../components/NovelBriefPanel.vue';
import CopyBlocks from '../components/CopyBlocks.vue';
import StyleClassFields from '../components/StyleClassFields.vue';
import FormTip from '../components/common/FormTip.vue';
import { canMake } from '../lib/appAccess.js';
import { supportsAv } from '../lib/contentTypes.js';
const props = defineProps({
  forcedStep: { type: Number, default: 0 },
  navTarget: { type: String, default: '' },
  launchShotId: { type: String, default: '' },
  pipelineRunning: { type: Boolean, default: false },
  pipelineRun: { type: Object, default: null },
  stopAllToken: { type: Number, default: 0 },
  liveStop: { type: Object, default: null },
});
const emit = defineEmits([ 'saved' ]);
const box = {};
box.props = props;
box.emit = emit;
box.forcedStep = computed(() => props.forcedStep);
box.navTarget = computed(() => props.navTarget);
box.launchShotId = computed(() => props.launchShotId);
box.pipelineRunning = computed(() => props.pipelineRunning);
box.pipelineRun = computed(() => props.pipelineRun);
box.stopAllToken = computed(() => props.stopAllToken);
box.liveStop = computed(() => props.liveStop);
installProjectDetail(box);
const api = reactive(box);
provide('cartoonProjectDetail', api);
</script>
