<template>
<PageShell v-if="api.shot" :title="api.plain ? '' : (api.shot.description || '生成产物')">
    <template v-if="!api.plain" #extra>
      <el-button link type="primary" @click="api.back">← 返回</el-button>
      <el-button @click="api.openOutputs">查看产物</el-button>
    </template>
    <section class="cartoon-module">
      <p class="cartoon-module__hint">{{ api.chapterTitle }}</p>
      <div v-if="api.jobLive && !api.plain" class="cartoon-job-progress">
        <el-progress
          :percentage="api.jobPercent"
          :indeterminate="api.jobWaiting"
          :stroke-width="8"
          color="#2f8a5b"
        />
        <p class="cartoon-module__hint">{{ api.jobHeading }} {{ api.jobNote || '排队' }}</p>
      </div>
      <el-form label-position="top">
        <el-tabs v-model="api.formTab">

<ShotVideoText />


<ShotVideoImages />

        <el-tab-pane v-if="api.surface === 'all'" label="首尾帧" name="frames" :lazy="false">
          <p class="cartoon-module__hint">首尾帧的文本和图片在单独的首尾帧抽屉里修改并保存。</p>
        </el-tab-pane>

<ShotFrameForm />

        </el-tabs>
      </el-form>
    </section>
    <el-dialog v-model="api.refmodDetailOpen" :title="api.refmodDetailTitle" width="720px" append-to-body>
      <div v-if="api.refmodDetail" class="cartoon-refmod-detail">
        <figure v-for="image in api.refmodDetail.images" :key="image.name">
          <img :src="image.url" alt="" />
          <figcaption>{{ image.note || '参考图' }}</figcaption>
        </figure>
      </div>
    </el-dialog>
  </PageShell>
</template>
<script setup>
import { computed, provide, reactive } from 'vue';
import { installShotGenerate } from '../composables/shotGenerate/index.js';
import '../styles/shot-generate.css';
import ShotVideoText from '../components/shot/ShotVideoText.vue';
import ShotVideoImages from '../components/shot/ShotVideoImages.vue';
import ShotFrameForm from '../components/shot/ShotFrameForm.vue';
import PageShell from '../components/PageShell.vue';
const props = defineProps({
  plain: { type: Boolean, default: false },
  shotIdOverride: { type: [ String, Number ], default: '' },
  mode: { type: String, default: 'detail' },
  initialTab: { type: String, default: 'text' },
  surface: { type: String, default: 'all' },
});
const emit = defineEmits([ 'saved', 'running' ]);
const box = {};
box.props = props;
box.emit = emit;
box.plain = computed(() => props.plain);
box.shotIdOverride = computed(() => props.shotIdOverride);
box.mode = computed(() => props.mode);
box.initialTab = computed(() => props.initialTab);
box.surface = computed(() => props.surface);
installShotGenerate(box);
const api = reactive(box);
provide('cartoonShotForm', api);
defineExpose({
  saveAssets: box.saveAssets,
  saveFrame: box.saveFrame,
  generate: box.generate,
  haltJob: box.haltJob,
  openAssets: box.openAssets,
  savingAssets: box.savingAssets,
  generating: box.generating,
  jobLive: box.jobLive,
  jobHeading: box.jobHeading,
  jobPercent: box.jobPercent,
  jobWaiting: box.jobWaiting,
  jobNote: box.jobNote,
});
</script>
