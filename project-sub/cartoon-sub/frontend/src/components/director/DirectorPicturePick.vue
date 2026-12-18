<template>
  <div v-if="visibleAssets.length" class="director-picks">
    <el-select
      :model-value="activeIds"
      multiple
      filterable
      collapse-tags
      collapse-tags-tooltip
      placeholder="选择要带上的资产"
      style="width: 100%"
      @change="onActive"
    >
      <el-option v-for="asset in visibleAssets" :key="asset.id" :label="asset.name" :value="asset.id" />
    </el-select>
    <p class="form-callout">已勾 {{ selectedCount }} 张，提交时最多带 9 张。</p>
    <p v-if="!shownAssets.length" class="cartoon-module__hint">还没有选中资产。</p>
    <div v-for="asset in shownAssets" :key="asset.id" class="director-picks__asset">
      <p>{{ asset.name }}</p>
      <p v-if="!(asset.images || []).length" class="cartoon-module__hint">还没有参考图集</p>
      <div v-else class="director-picks__grid">
        <figure
          v-for="(image, index) in asset.images"
          :key="imageKey(image)"
          class="director-picks__card"
          :class="{ 'is-off': !checked(asset, image) }"
        >
          <el-image
            :src="src(image)"
            :preview-src-list="asset.images.map(item => src(item))"
            :initial-index="index"
            fit="cover"
            preview-teleported
          />
          <el-checkbox
            class="director-picks__check"
            :model-value="checked(asset, image)"
            @update:model-value="value => emit('toggle', asset, imageKey(image), value === true)"
            @click.stop
          />
          <figcaption>{{ image.note || '参考图' }}</figcaption>
        </figure>
      </div>
    </div>
  </div>
  <p v-else class="cartoon-module__hint">{{ emptyText }}</p>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { resolveApiBase } from '../../services/apiConfig.js';
import { isSceneMasterNote } from '../../lib/sceneMaster.js';

const props = defineProps({
  assets: { type: Array, default: () => [] },
  picks: { type: Object, default: () => ({}) },
  emptyMeans: { type: String, default: 'none' },
  projectId: { type: [ String, Number ], default: '' },
  emptyText: { type: String, default: '这一段没有绑定图片素材' },
});
const emit = defineEmits([ 'toggle', 'active' ]);
const activeIds = ref([]);

const visibleAssets = computed(() => (props.assets || []).filter(asset => {
  return asset?.id && !/\.(mp3|wav|flac|m4a|ogg|aac)$/i.test(String(asset.name || ''));
}));
const shownAssets = computed(() => {
  const chosen = new Set(activeIds.value.map(id => String(id)));
  return visibleAssets.value.filter(asset => chosen.has(String(asset.id)));
});

function imageKey(image) {
  return `${image.packId}/${image.name}`;
}
function defaultKeys(asset) {
  const images = asset.images || [];
  if (asset.kind === 'scene') return images.filter(image => isSceneMasterNote(image.note)).map(imageKey);
  return images.map(imageKey);
}
function chosen(asset) {
  const key = String(asset.id);
  const list = props.picks?.[key];
  if (Array.isArray(list)) return list;
  if (props.emptyMeans === 'all') return defaultKeys(asset);
  return [];
}
function checked(asset, image) {
  return chosen(asset).includes(imageKey(image));
}
function src(image) {
  return `${resolveApiBase()}/projects/${props.projectId}/refmods/${image.packId}/files/${encodeURIComponent(image.name)}`;
}
const selectedCount = computed(() => shownAssets.value.reduce((sum, asset) => sum + chosen(asset).length, 0));

function readActive() {
  const assets = visibleAssets.value;
  if (props.emptyMeans === 'all') {
    const marked = assets.some(asset => Array.isArray(props.picks?.[String(asset.id)]));
    if (!marked) return assets.map(asset => asset.id);
    return assets.filter(asset => {
      const list = props.picks?.[String(asset.id)];
      return !Array.isArray(list) || list.length > 0;
    }).map(asset => asset.id);
  }
  return assets.filter(asset => {
    const list = props.picks?.[String(asset.id)];
    return Array.isArray(list) && list.length > 0;
  }).map(asset => asset.id);
}
function onActive(ids) {
  const next = new Set((ids || []).map(id => String(id)));
  const prev = new Set(activeIds.value.map(id => String(id)));
  activeIds.value = [ ...(ids || []) ];
  visibleAssets.value.forEach(asset => {
    const id = String(asset.id);
    if (prev.has(id) === next.has(id)) return;
    emit('active', asset, next.has(id));
  });
}
watch(() => props.picks, () => {
  activeIds.value = readActive();
}, { immediate: true });
watch(() => visibleAssets.value.map(asset => asset.id).join(','), () => {
  const alive = new Set(visibleAssets.value.map(asset => String(asset.id)));
  const kept = activeIds.value.filter(id => alive.has(String(id)));
  if (props.emptyMeans === 'all') {
    visibleAssets.value.forEach(asset => {
      const list = props.picks?.[String(asset.id)];
      const hidden = Array.isArray(list) && list.length === 0;
      if (!hidden && !kept.some(id => String(id) === String(asset.id))) kept.push(asset.id);
    });
  }
  activeIds.value = kept;
});
</script>

<style scoped>
.director-picks {
  width: 100%;
  min-width: 0;
}
.director-picks__asset + .director-picks__asset {
  margin-top: 8px;
}
.director-picks__grid {
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  margin-top: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.director-picks__card {
  position: relative;
  flex: 0 0 148px;
  margin: 0;
}
.director-picks__card :deep(.el-image) {
  width: 100%;
  height: 112px;
  border-radius: 8px;
  background: #111;
  cursor: zoom-in;
}
.director-picks__card.is-off :deep(.el-image) {
  opacity: 0.38;
}
.director-picks__check {
  position: absolute;
  top: 6px;
  left: 6px;
  z-index: 1;
  height: auto;
  padding: 2px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.88);
}
.director-picks__card figcaption {
  margin-top: 4px;
  color: var(--cartoon-color-muted, #5c6b62);
  font-size: 12px;
  line-height: 1.4;
  word-break: break-all;
}
</style>
