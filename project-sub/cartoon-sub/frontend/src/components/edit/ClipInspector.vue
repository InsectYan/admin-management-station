<template>
  <section class="cartoon-edit-inspector cartoon-module">
    <h3 class="cartoon-module__title">片段</h3>
    <div class="cartoon-edit-snapshot">
      <span class="form-field-label">快照<FormTip text="选中或清除快照，都会按产物重新排列时间线，并换掉这里可选的片段。" /></span>
      <el-select
        :model-value="importId"
        clearable
        placeholder="全部快照"
        :disabled="busy"
        @change="value => emit('snapshot', value || '')"
      >
        <el-option v-for="item in imports" :key="item.id" :label="snapshotLabel(item)" :value="String(item.id)" />
      </el-select>
    </div>
    <el-empty v-if="!clip" description="点时间线上的一段" />
    <el-form v-else label-position="top">
      <el-form-item label="绑定的视频">
        <el-select :model-value="boundValue" @change="onSource">
          <el-option
            v-for="item in store.videos"
            :key="item.id"
            :label="optionLabel(item)"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="入点（秒）">
        <el-input-number :model-value="seconds(clip.trim_in_ms)" :min="0" :step="0.1" :precision="1" @change="onTrimIn" />
      </el-form-item>
      <el-form-item label="片段时长（秒）">
        <el-input-number :model-value="seconds(clip.duration_ms)" :min="0.2" :step="0.1" :precision="1" @change="onDuration" />
      </el-form-item>
      <p v-if="clip.missing" class="cartoon-module__hint is-error">素材文件不在磁盘上，预览和导出都会停在这里。</p>
      <p v-else class="form-callout">源时长 {{ seconds(clip.source_duration_ms || 0) }} 秒。出点不能超过源片。</p>
      <span class="form-field-label">
        <el-button type="danger" plain :disabled="!canMake()" @click="removeClip">删除这段</el-button>
        <FormTip text="从时间线去掉这一段，后面的片段会往前接上。点保存后写入。可以撤销。" />
      </span>
    </el-form>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { useEditTimelineStore } from '../../stores/editTimeline.js';
import { canMake } from '../../lib/appAccess.js';
import FormTip from '../common/FormTip.vue';

defineProps({
  imports: { type: Array, default: () => [] },
  importId: { type: String, default: '' },
  busy: { type: Boolean, default: false },
});
const emit = defineEmits([ 'snapshot' ]);
const store = useEditTimelineStore();
function snapshotLabel(item) {
  const title = String(item?.chapter_title || '').trim();
  return title || `快照 #${item.id}`;
}
const clip = computed(() => store.clips.find(item => item.id === store.selectedClipId) || null);
const boundValue = computed(() => (clip.value?.source_import ? `import:${clip.value.source_import}` : clip.value?.source_output_id));

function seconds(ms) {
  return Math.round(Number(ms || 0) / 100) / 10;
}
function optionLabel(item) {
  if (item.local) return `${item.description || '导入视频'} · 导入`;
  const name = item.description || `分镜 ${item.shot_id || item.id}`;
  return `${name} · #${item.id}`;
}
function commit(patch) {
  if (!clip.value) return;
  store.begin();
  store.updateClip(clip.value.id, patch);
  store.end();
}
function limit(trim, duration, max) {
  let nextTrim = Math.max(0, Math.round(trim));
  let nextDuration = Math.max(200, Math.round(duration));
  if (max && nextTrim + nextDuration > max) nextDuration = Math.max(200, max - nextTrim);
  if (max && nextTrim > max - 200) nextTrim = Math.max(0, max - 200);
  return { trim_in_ms: nextTrim, duration_ms: nextDuration };
}
function onSource(id) {
  const source = store.videos.find(item => item.id === id);
  const duration = source?.duration_ms || clip.value.duration_ms;
  commit({
    source_output_id: source?.local ? null : id,
    source_import: source?.local ? source.name : '',
    trim_in_ms: 0,
    duration_ms: duration,
    missing: Boolean(source?.missing),
    source_duration_ms: source?.duration_ms || null,
    shot_description: source?.description || '',
  });
}
function onTrimIn(value) {
  const max = clip.value.source_duration_ms;
  const next = limit(Number(value) * 1000, clip.value.duration_ms, max);
  commit(next);
}
function onDuration(value) {
  const max = clip.value.source_duration_ms;
  commit(limit(clip.value.trim_in_ms, Number(value) * 1000, max));
}
function removeClip() {
  if (!clip.value || !canMake()) return;
  store.removeClip(clip.value.id);
}
</script>

<style scoped>
.cartoon-edit-snapshot { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.cartoon-edit-snapshot span { flex: none; color: #5c6b62; }
.cartoon-edit-snapshot .el-select { flex: 1; min-width: 0; }
</style>
