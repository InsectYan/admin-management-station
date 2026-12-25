<template>
  <div :class="['ollama-unload-bar', { collapsed }]">
    <el-tooltip
      :content="collapsed ? '释放显存' : '卸载 Ollama 已加载模型，并释放 ComfyUI 占用的显存'"
      :placement="collapsed ? 'right' : 'top'"
    >
      <el-button
        class="ollama-unload-btn"
        size="small"
        :loading="unloading"
        :aria-label="'释放显存'"
        @click="onUnload"
      >
        <el-icon v-if="collapsed && !unloading"><Delete /></el-icon>
        <span v-else>释放显存</span>
      </el-button>
    </el-tooltip>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Delete } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { unloadOllamaVram } from '../services/ollamaService.js';

defineProps({
  collapsed: { type: Boolean, default: false },
});

const unloading = ref(false);

function formatVram(bytes) {
  const n = Number(bytes) || 0;
  if (n <= 0) return '';
  const gb = n / (1024 ** 3);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${Math.max(1, Math.round(n / (1024 ** 2)))} MB`;
}

function sideNote(data) {
  const notes = [];
  const ollama = data.ollama || {};
  const comfy = data.comfy || {};
  if (ollama.status === 'failed') notes.push(ollama.error || 'Ollama 没有释放');
  else if (ollama.remaining?.length) notes.push(`Ollama 仍占用：${ollama.remaining.join('、')}`);
  if (comfy.status === 'failed') notes.push(comfy.error || 'ComfyUI 没有释放');
  else if (comfy.status === 'partial') notes.push(comfy.busy ? 'ComfyUI 仍有任务在执行' : 'ComfyUI 仍有显存占用');
  return notes.join('；');
}

async function onUnload() {
  if (unloading.value) return;
  unloading.value = true;
  try {
    const data = await unloadOllamaVram();
    const warning = sideNote(data);
    if (data.status === 'idle') {
      ElMessage.success('当前没有占用显存的 Ollama 模型或 ComfyUI 任务');
      return;
    }
    const ollamaFreed = (Number(data.ollama?.vram_before) || 0) - (Number(data.ollama?.vram_after) || 0);
    const comfyFreed = (Number(data.comfy?.vram_free_after) || 0) - (Number(data.comfy?.vram_free_before) || 0);
    const torchFreed = (Number(data.comfy?.torch_before) || 0) - (Number(data.comfy?.torch_after) || 0);
    const freed = formatVram(Math.max(0, ollamaFreed) + Math.max(0, comfyFreed, torchFreed));
    const names = (data.unloaded || data.ollama?.unloaded || []).join('、');
    if (warning) {
      ElMessage.warning(warning);
      return;
    }
    const parts = [];
    if (data.ollama?.status === 'unloaded') parts.push(names ? `Ollama（${names}）` : 'Ollama');
    if (data.comfy?.status === 'unloaded') parts.push('ComfyUI');
    ElMessage.success(freed
      ? `已释放 ${freed}${parts.length ? `（${parts.join('、')}）` : ''}`
      : (parts.length ? `已释放 ${parts.join('、')} 显存` : '已释放显存'));
  } catch (err) {
    ElMessage.error(err.message || '释放显存失败');
  } finally {
    unloading.value = false;
  }
}
</script>

<style scoped>
.ollama-unload-bar {
  display: flex;
  align-items: center;
  padding: 0 12px 10px;
  border-bottom: 1px solid rgba(47, 138, 91, 0.14);
}

.ollama-unload-bar.collapsed {
  justify-content: center;
  padding: 0 4px 8px;
}

.ollama-unload-btn {
  width: 100%;
  color: #2c4336;
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(47, 138, 91, 0.18);
}

.ollama-unload-bar.collapsed .ollama-unload-btn {
  width: 52px;
  padding: 5px 0;
}

.ollama-unload-btn:hover,
.ollama-unload-btn:focus {
  color: #2f8a5b;
  border-color: rgba(47, 138, 91, 0.4);
  background: rgba(255, 255, 255, 0.92);
}
</style>
