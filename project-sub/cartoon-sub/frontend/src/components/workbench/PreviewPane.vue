<script setup>
import { inject } from 'vue';
import { PAGE_SIZES, PAGER_LAYOUT } from '../../lib/pager.js';
import ClampText from '../ClampText.vue';
import ShotOutputsPage from '../../views/ShotOutputsPage.vue';
import VideoWithRate from '../VideoWithRate.vue';
const api = inject('cartoonWorkbench');
</script>

<template>
<template>
        <section v-if="api.finalQuery && !api.shotQuery" class="cartoon-module">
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
        <section v-else-if="!api.shotQuery" class="cartoon-module cartoon-workbench__note">
          <h3 class="cartoon-module__title">选择镜头</h3>
          <el-empty v-if="!api.shots.length" description="还没有镜头">
            <el-button type="primary" @click="api.selectNode('storyboard')">去镜头</el-button>
          </el-empty>
          <div v-else class="cartoon-preview-filter">
            <span>快照</span>
            <el-select :model-value="api.previewImportId" clearable placeholder="全部快照" style="width: 280px" @change="api.setPreviewImport">
              <el-option v-for="item in api.previewImports" :key="item.id" :label="api.previewImportLabel(item)" :value="String(item.id)" />
            </el-select>
          </div>
          <el-table v-if="api.previewShots.length" class="cartoon-preview-table" :data="api.previewPageRows" @row-click="api.pickShot">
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
            <el-table-column label="操作" width="220" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click.stop="api.pickShot(row)">查看产物</el-button>
                <el-button link type="primary" :disabled="!api.workflowTasks(row).length" @click.stop="api.openWorkflow(row)">查看工作流</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="api.shots.length && !api.previewShots.length" description="这个快照还没有镜头" />
          <el-pagination
            v-if="api.previewShots.length"
            v-model:current-page="api.previewPage"
            v-model:page-size="api.previewPageSize"
            class="cartoon-pager"
            :page-sizes="PAGE_SIZES"
            :total="api.previewShots.length"
            :layout="PAGER_LAYOUT"
            @size-change="api.previewPage = 1"
          />
        </section>
        <ShotOutputsPage v-if="api.shotQuery" :key="`preview-${api.shotQuery}`" :reload-token="api.navTarget" />
      </template>
</template>
