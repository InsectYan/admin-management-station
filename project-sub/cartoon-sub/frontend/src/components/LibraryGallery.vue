<template>
  <div class="cartoon-library-gallery">
    <p class="form-callout">{{ hint }}</p>
    <div v-for="(item, index) in rows" :key="item.key" class="cartoon-library-gallery__row">
      <el-image
        :src="item.url"
        fit="cover"
        :preview-src-list="rows.map(row => row.url)"
        :initial-index="index"
        preview-teleported
        hide-on-click-modal
      />
      <el-input v-model="item.note" maxlength="80" placeholder="这张图的说明，例如正面脸、侧面、这套服装" @change="emitRows" />
      <el-button link type="danger" @click="removeAt(index)">移除</el-button>
    </div>
    <el-upload
      v-if="unlimited || rows.length < 8"
      action="#"
      accept="image/png,image/jpeg,image/webp"
      :auto-upload="false"
      :show-file-list="false"
      :on-change="addFile"
    >
      <el-button>{{ rows.length ? '追加图片' : '选择图片' }}</el-button>
    </el-upload>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { getAccessToken } from '../lib/amsAuth.js';
import { request, resolveApiBase } from '../services/apiConfig.js';

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  unlimited: { type: Boolean, default: false },
});
const emit = defineEmits([ 'update:modelValue' ]);
const rows = ref([]);
const ownedUrls = new Set();
const hint = computed(() => (
  props.unlimited
    ? '场景图集不限张数。登记时先保存在资产库，绑定到项目后写入该项目的 RefMod。'
    : '一份图集放 1 到 8 张。登记时先保存在资产库，绑定到项目后写入该项目的 RefMod。'
));

function remember(url) {
  if (String(url || '').startsWith('blob:')) ownedUrls.add(url);
  return url;
}
function release(url) {
  if (!ownedUrls.has(url)) return;
  URL.revokeObjectURL(url);
  ownedUrls.delete(url);
}
async function previewUrl(path) {
  try {
    const token = getAccessToken();
    const res = await axios.get(`${resolveApiBase()}${path}`, {
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = res.data;
    if (!(blob instanceof Blob) || String(blob.type || '').includes('json')) return `${resolveApiBase()}${path}`;
    return remember(URL.createObjectURL(blob));
  } catch {
    return `${resolveApiBase()}${path}`;
  }
}
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ filename: file.name, data_base64: String(reader.result || '') });
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });
}
function emitRows() {
  emit('update:modelValue', rows.value.map(item => ({ path: item.path, note: item.note || '' })));
}
async function addFile(uploadFile) {
  const raw = uploadFile?.raw;
  if (!raw) return;
  if (!props.unlimited && rows.value.length >= 8) {
    ElMessage.warning('一个包最多 8 张图');
    return;
  }
  try {
    const saved = await request('/library/asset-files', { method: 'post', data: await readFile(raw) });
    rows.value = rows.value.concat({
      key: saved.path,
      path: saved.path,
      note: '',
      url: remember(URL.createObjectURL(raw)),
    });
    emitRows();
  } catch (err) {
    ElMessage.error(err.message || '上传失败');
  }
}
function removeAt(index) {
  const removed = rows.value[index];
  rows.value = rows.value.filter((_, itemIndex) => itemIndex !== index);
  if (removed) release(removed.url);
  emitRows();
}
async function sync(list) {
  const next = [];
  for (const item of list || []) {
    const path = String(item?.path || '');
    if (!path) continue;
    const kept = rows.value.find(row => row.path === path && row.url);
    next.push({
      key: path,
      path,
      note: item.note || '',
      url: kept?.url || await previewUrl(path),
    });
  }
  rows.value.forEach(item => {
    if (!next.some(row => row.url === item.url)) release(item.url);
  });
  rows.value = next;
}
watch(() => props.modelValue, (value) => {
  const current = rows.value.map(item => `${item.path}|${item.note || ''}`).join('\n');
  const incoming = (value || []).map(item => `${item.path}|${item.note || ''}`).join('\n');
  if (current !== incoming) sync(value);
}, { immediate: true, deep: true });
onBeforeUnmount(() => {
  ownedUrls.forEach(url => URL.revokeObjectURL(url));
  ownedUrls.clear();
});
</script>

<style scoped>
.cartoon-library-gallery__row { display: flex; gap: 8px; align-items: center; margin: 8px 0; }
.cartoon-library-gallery__row .el-image { width: 72px; height: 72px; border-radius: 6px; background: #eef3ef; cursor: zoom-in; }
.cartoon-library-gallery__row .el-input { flex: 1; }
</style>
