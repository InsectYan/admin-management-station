<script setup>
import { inject, onMounted, ref, watch } from 'vue';
import { PAGE_SIZES, PAGER_LAYOUT } from '../../lib/pager.js';
import { request } from '../../services/apiConfig.js';
import ClampText from '../ClampText.vue';
import ShotOutputsPage from '../../views/ShotOutputsPage.vue';
import VideoWithRate from '../VideoWithRate.vue';
const api = inject('cartoonWorkbench');
const takes = ref([]);
const previewTab = ref('shots');

function segmentText(take) {
  return (take.segments || []).map(item => item.shot_code || item.shot_id).filter(Boolean).join('、');
}
function pieceCount(take) {
  return (take.outputs || []).filter(item => item.media_kind === 'video' && item.version_stage !== 'frame_first' && item.version_stage !== 'frame_last').length;
}
function marks(row) {
  return takes.value.filter(take => (take.segments || []).some(item => String(item.shot_id) === String(row.id)));
}
async function loadTakes() {
  if (!api.projectId) return;
  try {
    const rows = await request(`/projects/${api.projectId}/director-takes`);
    takes.value = Array.isArray(rows) ? rows : [];
  } catch {
    takes.value = [];
  }
}
onMounted(loadTakes);
watch(() => api.navTarget, loadTakes);
watch(() => api.projectId, loadTakes);
</script>

<template>
  <section v-if="api.finalQuery && !api.shotQuery && !api.takeQuery" class="cartoon-module">
    <el-button link type="primary" @click="api.backToReel">← 返回片库</el-button>
    <el-empty v-if="api.finalMissing" description="没有找到这条成片" />
    <article v-else-if="api.finalDetail" class="cartoon-final-detail">
      <header>
        <strong>{{ api.finalDetail.title || '成片' }}</strong>
        <span>记录 #{{ api.finalDetail.job_id || api.finalDetail.id }}</span>
      </header>
      <p class="cartoon-module__hint">{{ api.finalDetail.project_name || api.project.name }}<template v-if="api.finalDetail.width && api.finalDetail.height"> · {{ api.finalDetail.width }}×{{ api.finalDetail.height }}</template></p>
      <VideoWithRate :src="api.finalFileUrl" controls />
    </article>
  </section>
  <section v-else-if="!api.shotQuery && !api.takeQuery" class="cartoon-module cartoon-workbench__note">
    <el-tabs v-model="previewTab" class="cartoon-preview-tabs">
      <el-tab-pane label="镜头" name="shots">
    <div v-loading="api.previewLoading">
    <el-empty v-if="!api.previewLoading && !api.previewTotal && !Number(api.bundle?.shot_total)" description="还没有镜头">
      <el-button type="primary" @click="api.selectNode('storyboard')">去镜头</el-button>
    </el-empty>
    <div v-else class="cartoon-preview-filter">
      <span>快照</span>
      <el-select :model-value="api.previewImportId" clearable placeholder="全部快照" style="width: 280px" @change="api.setPreviewImport">
        <el-option v-for="item in api.previewImports" :key="item.id" :label="api.previewImportLabel(item)" :value="String(item.id)" />
      </el-select>
    </div>
    <el-table v-if="api.previewPageRows.length" v-loading="api.previewLoading" class="cartoon-preview-table" :data="api.previewPageRows" @row-click="api.pickShot">
      <el-table-column prop="shot_code" label="镜头" width="130" fixed="left" />
      <el-table-column prop="chapter_title" label="章节" width="220" show-overflow-tooltip />
      <el-table-column label="描述" width="560">
        <template #default="{ row }"><ClampText title="描述" :text="row.description || ''" /></template>
      </el-table-column>
      <el-table-column label="景别" width="160">
        <template #default="{ row }">{{ (row.shot_sizes || []).join('、') || row.shot_size || '—' }}</template>
      </el-table-column>
      <el-table-column label="运镜" width="180">
        <template #default="{ row }">{{ (row.camera_moves || []).join('、') || row.camera_move || '—' }}</template>
      </el-table-column>
      <el-table-column label="导演台" width="160" show-overflow-tooltip>
        <template #default="{ row }">
          <el-tag v-if="marks(row).length" size="small">导演台</el-tag>
          <span v-if="marks(row).length">{{ marks(row).map(item => item.title || `组合 ${item.id}`).join('、') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click.stop="api.pickShot(row)">查看产物</el-button>
          <el-button link type="primary" :disabled="!api.workflowTasks(row).length" @click.stop="api.openWorkflow(row)">查看工作流</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-if="!api.previewLoading && Number(api.bundle?.shot_total) && !api.previewTotal" description="这个快照还没有镜头" />
    <el-pagination
      v-if="api.previewTotal"
      v-model:current-page="api.previewPage"
      v-model:page-size="api.previewPageSize"
      class="cartoon-pager"
      :page-sizes="PAGE_SIZES"
      :total="api.previewTotal"
      :layout="PAGER_LAYOUT"
      @current-change="api.loadPreviewShots"
      @size-change="api.previewPage = 1; api.loadPreviewShots()"
    />
    </div>
      </el-tab-pane>
      <el-tab-pane label="导演台" name="director">
        <p v-if="!takes.length" class="cartoon-module__hint">还没有导演台组合。</p>
        <el-table v-else :data="takes" class="cartoon-preview-table cartoon-preview-takes" @row-click="api.pickTake">
          <el-table-column label="组合" min-width="180">
            <template #default="{ row }">{{ row.title || `组合 ${row.id}` }}</template>
          </el-table-column>
          <el-table-column label="镜头" min-width="280" show-overflow-tooltip>
            <template #default="{ row }">{{ segmentText(row) || '—' }}</template>
          </el-table-column>
          <el-table-column label="成片" width="90">
            <template #default="{ row }">{{ pieceCount(row) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click.stop="api.pickTake(row)">查看产物</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </section>
  <ShotOutputsPage v-else :key="`preview-${api.shotQuery || 'take-' + api.takeQuery}`" :reload-token="api.navTarget" />
</template>
