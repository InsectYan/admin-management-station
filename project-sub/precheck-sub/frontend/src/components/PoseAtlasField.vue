<template>
  <div class="pose-atlas-field">
    <el-select-v2
      :model-value="modelValue"
      :options="options"
      filterable
      clearable
      placeholder="不使用动作参考"
      style="width: 100%"
      @update:model-value="emit('update:modelValue', $event || '')"
    />
    <el-button :disabled="!options.length" @click="openPicker">预览</el-button>
    <el-dialog v-model="open" title="动作参考" width="880px" append-to-body @open="onOpen">
      <el-input v-model="keyword" clearable placeholder="搜索名称、编号或角度" />
      <p v-if="!filtered.length" class="pose-atlas-empty">没有匹配的动作。</p>
      <div v-else ref="scroller" class="pose-atlas-scroll" @scroll="onScroll">
        <div class="pose-atlas-spacer" :style="{ height: `${totalHeight}px` }">
          <div class="pose-atlas-window" :style="{ transform: `translateY(${offset}px)` }">
            <div v-for="row in visibleRows" :key="row.key" class="pose-atlas-row">
              <button
                v-for="item in row.items"
                :key="item.value"
                type="button"
                class="pose-atlas-card"
                :class="{ 'is-on': draft === item.value }"
                @click="draft = item.value"
              >
                <img v-if="thumbs[item.value]" :src="thumbs[item.value]" alt="" />
                <span v-else class="pose-atlas-card__wait">加载中</span>
                <span class="pose-atlas-card__name">{{ item.name }}</span>
                <span class="pose-atlas-card__meta">{{ item.angleLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="pose-atlas-picked">{{ draftLabel || '未选择' }}</span>
        <el-button @click="open = false">取消</el-button>
        <el-button type="primary" @click="confirm">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import axios from 'axios';
import { getAccessToken } from '../lib/amsAuth.js';
import { request, resolveApiBase } from '../services/apiConfig.js';

const props = defineProps({
  modelValue: { type: String, default: '' },
});
const emit = defineEmits([ 'update:modelValue' ]);

const COLS = 4;
const ROW_H = 196;
const VIEW_H = 520;
const items = ref([]);
const keyword = ref('');
const open = ref(false);
const draft = ref('');
const scrollTop = ref(0);
const scroller = ref(null);
const thumbs = reactive({});
const failed = new Set();
const loading = new Set();
const owned = [];

const options = computed(() => items.value.map(item => ({ value: item.value, label: item.label })));
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase();
  if (!query) return items.value;
  return items.value.filter(item => item.search.includes(query));
});
const rowCount = computed(() => Math.ceil(filtered.value.length / COLS));
const totalHeight = computed(() => rowCount.value * ROW_H);
const startRow = computed(() => Math.max(0, Math.floor(scrollTop.value / ROW_H) - 1));
const endRow = computed(() => Math.min(rowCount.value, Math.ceil((scrollTop.value + VIEW_H) / ROW_H) + 2));
const offset = computed(() => startRow.value * ROW_H);
const visibleRows = computed(() => {
  const rows = [];
  for (let index = startRow.value; index < endRow.value; index += 1) {
    rows.push({
      key: index,
      items: filtered.value.slice(index * COLS, index * COLS + COLS),
    });
  }
  return rows;
});
const draftLabel = computed(() => items.value.find(item => item.value === draft.value)?.label || '');

function onScroll(event) {
  scrollTop.value = event.target.scrollTop;
}

function tokenHeaders() {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function loadThumb(item) {
  if (thumbs[item.value] || loading.has(item.value) || failed.has(item.value)) return;
  loading.add(item.value);
  try {
    const res = await axios.get(`${resolveApiBase()}/pose-atlas/${encodeURIComponent(item.id)}/${encodeURIComponent(item.angle)}/thumb`, {
      responseType: 'blob',
      headers: tokenHeaders(),
    });
    const blob = res.data;
    if (!(blob instanceof Blob) || String(blob.type || '').includes('json')) return;
    const url = URL.createObjectURL(blob);
    owned.push(url);
    thumbs[item.value] = url;
  } catch {
    failed.add(item.value);
  } finally {
    loading.delete(item.value);
  }
}

watch(visibleRows, rows => {
  if (!open.value) return;
  rows.forEach(row => row.items.forEach(loadThumb));
});
watch(keyword, () => {
  scrollTop.value = 0;
  if (scroller.value) scroller.value.scrollTop = 0;
});

async function loadCatalog() {
  if (items.value.length) return;
  const data = await request('/pose-atlas');
  const angles = data?.angles || {};
  const rows = [];
  (data?.poses || []).forEach(pose => {
    (pose.angles || []).forEach(angle => {
      const angleLabel = angles[angle] || angle;
      const label = `${pose.no} ${pose.name} · ${angleLabel}`;
      rows.push({
        value: `${pose.id}::${angle}`,
        id: pose.id,
        angle,
        name: pose.name,
        angleLabel,
        label,
        search: `${pose.no} ${pose.category} ${pose.name} ${angleLabel}`.toLowerCase(),
      });
    });
  });
  items.value = rows;
}

function openPicker() {
  open.value = true;
}

async function onOpen() {
  draft.value = props.modelValue || '';
  keyword.value = '';
  await nextTick();
  const index = filtered.value.findIndex(item => item.value === draft.value);
  const top = index < 0 ? 0 : Math.floor(index / COLS) * ROW_H;
  scrollTop.value = top;
  if (scroller.value) scroller.value.scrollTop = top;
  visibleRows.value.forEach(row => row.items.forEach(loadThumb));
}

function confirm() {
  emit('update:modelValue', draft.value || '');
  open.value = false;
}

loadCatalog().catch(() => {});
onBeforeUnmount(() => {
  owned.forEach(url => URL.revokeObjectURL(url));
});
</script>

<style scoped>
.pose-atlas-field { display: flex; gap: 8px; align-items: center; width: 100%; }
.pose-atlas-field :deep(.el-select-v2) { flex: 1; min-width: 0; }
.pose-atlas-empty { margin: 12px 0 0; color: #5c6b62; }
.pose-atlas-scroll { height: 520px; margin-top: 12px; overflow: auto; }
.pose-atlas-spacer { position: relative; }
.pose-atlas-window { position: absolute; left: 0; right: 0; top: 0; }
.pose-atlas-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; height: 196px; box-sizing: border-box; padding-bottom: 8px; }
.pose-atlas-card {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-width: 0;
  height: 188px;
  padding: 6px;
  border: 1px solid rgba(47, 138, 91, 0.16);
  border-radius: 10px;
  background: #f7fbf8;
  cursor: pointer;
  text-align: left;
}
.pose-atlas-card.is-on { border-color: #2f8a5b; box-shadow: inset 0 0 0 1px #2f8a5b; }
.pose-atlas-card img,
.pose-atlas-card__wait {
  width: 100%;
  height: 120px;
  object-fit: contain;
  border-radius: 8px;
  background: #eef3ef;
}
.pose-atlas-card__wait { display: flex; align-items: center; justify-content: center; color: #5c6b62; font-size: 12px; }
.pose-atlas-card__name,
.pose-atlas-card__meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pose-atlas-card__name { margin-top: 6px; font-size: 13px; }
.pose-atlas-card__meta { color: #5c6b62; font-size: 12px; }
.pose-atlas-picked { float: left; color: #5c6b62; line-height: 32px; }
</style>
