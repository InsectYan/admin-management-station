<template>
  <aside class="director-rail">
    <h3 class="cartoon-module__title">产物</h3>
    <p v-if="pending" class="cartoon-module__hint">最近一次任务正在生成，完成后留在下面。</p>
    <p v-if="!pieces.length && !pending" class="cartoon-module__hint">这个组合还没有成片。生成完成后会留在这里。</p>
    <article v-for="item in pieces" :key="item.id" class="director-rail__card">
      <video v-if="item.media_kind === 'video'" :src="fileUrl(item.id)" controls preload="metadata"></video>
      <el-image v-else :src="fileUrl(item.id)" fit="contain" :preview-src-list="[fileUrl(item.id)]" preview-teleported />
      <p>记录 #{{ item.task_id }} · {{ statusText(item.task_status) }}</p>
      <div class="director-rail__ops">
        <el-button size="small" @click="openPreview(item)">预览</el-button>
        <el-button size="small" type="danger" plain :disabled="busy(item)" @click="remove(item)">删除</el-button>
      </div>
    </article>
    <el-dialog v-model="previewOpen" title="预览" width="720px" append-to-body destroy-on-close>
      <video v-if="previewItem && previewItem.media_kind === 'video'" class="director-rail__player" :src="fileUrl(previewItem.id)" controls autoplay></video>
      <el-image v-else-if="previewItem" :src="fileUrl(previewItem.id)" fit="contain" />
    </el-dialog>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';

const props = defineProps({
  outputs: { type: Array, default: () => [] },
  pending: { type: Boolean, default: false },
});
const emit = defineEmits([ 'changed' ]);
const previewOpen = ref(false);
const previewItem = ref(null);
const pieces = computed(() => (props.outputs || []).filter(item => {
  if (item.version_stage === 'frame_first' || item.version_stage === 'frame_last') return false;
  return item.media_kind === 'video' || item.media_kind === 'image';
}));

function fileUrl(id) {
  return `${resolveApiBase()}/outputs/${id}/file`;
}
function statusText(status) {
  return { queued: '排队', running: '生成中', saving: '保存中', success: '成功', failed: '失败', cancelled: '已取消' }[status] || status || '已生成';
}
function busy(item) {
  return [ 'queued', 'running', 'saving' ].includes(item.task_status);
}
function openPreview(item) {
  previewItem.value = item;
  previewOpen.value = true;
}
async function remove(item) {
  if (busy(item)) {
    ElMessage.warning('正在生成的产物不能删除');
    return;
  }
  try {
    await ElMessageBox.confirm('删除这条产物？剪辑里用到它的片段会失去画面。', '删除产物', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    });
  } catch {
    return;
  }
  try {
    await request(`/outputs/${item.id}`, { method: 'delete' });
    ElMessage.success('已删除产物');
    emit('changed');
  } catch (err) {
    ElMessage.error(err.message || '没有删除');
  }
}
</script>

<style scoped>
.director-rail {
  min-width: 0;
  min-height: 0;
  overflow: auto;
  padding-right: 4px;
}
.director-rail__card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding: 8px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}
.director-rail__card video,
.director-rail__card :deep(.el-image) {
  width: 100%;
  aspect-ratio: 1;
  height: auto;
  object-fit: contain;
  background: #111;
}
.director-rail__card :deep(.el-image__inner) {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.director-rail__card p {
  margin: 0;
  color: var(--cartoon-color-muted, #5c6b62);
  font-size: 12px;
}
.director-rail__ops {
  display: flex;
  gap: 8px;
}
.director-rail__ops .el-button { flex: 1; }
.director-rail__player {
  display: block;
  width: 100%;
  max-height: 70vh;
  background: #000;
}
</style>
