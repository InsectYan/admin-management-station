<script setup>
import { inject } from 'vue';
import LoadMask from '../LoadMask.vue';
const api = inject('cartoonWorkbench');
</script>

<template>
<el-dialog v-model="api.liveDetailOpen" title="任务详情" width="560px" append-to-body>
      <div v-loading="liveDetailLoading" class="cartoon-live-detail">
        <template v-if="api.liveDetail">
          <p><span>项目</span>{{ api.liveDetail.project_name }}</p>
          <p><span>任务</span>{{ api.liveDetail.task_label }}</p>
          <p><span>当前</span>{{ api.liveDetail.category_label }} · {{ api.liveProgress(api.liveDetail) }}</p>
          <h3 v-if="api.liveDetail.current_stage || api.liveDetail.stages?.length">执行阶段</h3>
          <p v-if="api.liveDetail.current_stage"><span>现在</span>{{ api.liveDetail.current_stage }}</p>
          <ul v-if="api.liveDetail.stages?.length">
            <li v-for="row in api.liveDetail.stages" :key="row.id">
              <span>{{ row.state }}</span>{{ row.label }}<em v-if="row.detail">{{ row.detail }}</em>
            </li>
          </ul>
          <h3>镜头</h3>
          <ul v-if="api.liveDetail.shots?.length">
            <li v-for="shot in api.liveDetail.shots" :key="`${shot.code}-${shot.label}`">
              {{ shot.code }}<em v-if="shot.label">{{ shot.label }}</em>
            </li>
          </ul>
          <p v-else class="cartoon-module__hint">这一步不针对某一镜</p>
          <p v-if="api.liveClock(api.liveDetail)"><span>开始</span>{{ api.liveClock(api.liveDetail).replace(/^开始\s*/, '') }}</p>
          <h3>章节</h3>
          <ul v-if="api.liveDetail.chapters.length">
            <li v-for="(chapter, index) in api.liveDetail.chapters" :key="`${chapter.title}-${index}`">
              {{ chapter.title }}<em v-if="chapter.current">当前</em>
            </li>
          </ul>
          <p v-else class="cartoon-module__hint">不涉及章节</p>
          <h3>功能</h3>
          <ul v-if="api.liveDetail.functions.length">
            <li v-for="name in api.liveDetail.functions" :key="name">{{ name }}</li>
          </ul>
          <p v-else class="cartoon-module__hint">没有记下勾选的功能</p>
          <h3>工作流</h3>
          <ul v-if="api.liveDetail.workflows.length">
            <li v-for="(row, index) in api.liveDetail.workflows" :key="`${row.role}-${index}`">
              <span>{{ row.role }}</span>{{ row.name }}
            </li>
          </ul>
          <p v-else class="cartoon-module__hint">这一步没有单独指定工作流</p>
        </template>
      </div>
    </el-dialog>
    <el-dialog v-model="api.assetGenerateOpen" :title="api.assetGenerateReset ? '重置设定图' : '自动生成资产'" width="560px" append-to-body :close-on-click-modal="false">
      <p v-if="api.assetGenerateReset" class="form-callout">会重画这一章剧本里的全部人物和场景。人物重写正面图，并覆盖 RefMod 里的面部特写和三视图。三视图按 16:9 画：左侧大幅面部特写，右侧正面、侧面、背面全身。场景重写母镜头、九宫格提示词和俯视图说明，画面里禁止人物出现。</p>
      <p v-else class="form-callout">人物补正面图；RefMod 最少补齐面部特写和三视图。三视图按 16:9 画：左侧大幅面部特写，右侧正面、侧面、背面全身。场景补母镜头，并补还空着的九宫格提示词和俯视图说明。已有的图不覆盖。</p>
      <el-form label-position="top">
        <el-form-item label="人物和场景设定图">
          <el-select v-model="api.assetGenerateWorkflowId" filterable placeholder="选择文生图工作流" style="width: 100%" :loading="api.assetGenerateLoading" @change="api.syncAssetGenerateSize">
            <el-option v-for="item in api.assetGenerateWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="api.assetGenerateWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="api.assetGenerateHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.assetGenerateOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!api.assetGenerateReady" :loading="api.assetGenerateStarting" @click="api.submitAssetGenerate">{{ api.assetGenerateReset ? '开始重绘' : '开始生成' }}</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.workflowOpen" :title="api.workflowTitle" width="760px" append-to-body destroy-on-close>
      <div v-if="api.workflowChoices.length > 1" class="cartoon-workflow-pick">
        <span>记录</span>
        <el-select v-model="api.workflowTaskId" style="width: 220px" @change="api.loadWorkflow">
          <el-option v-for="item in api.workflowChoices" :key="item.id" :label="`记录 #${item.id}`" :value="item.id" />
        </el-select>
      </div>
      <div class="cartoon-workflow-body">
        <pre v-if="!api.workflowLoading" class="cartoon-workflow-json">{{ api.workflowText }}</pre>
        <LoadMask :loading="api.workflowLoading" />
      </div>
    </el-dialog>
    <el-dialog v-model="api.localQueueOpen" title="本地排队" width="920px" append-to-body>
      <el-table :data="api.localQueue.items || []" empty-text="没有本地任务" size="small">
        <el-table-column prop="project_name" label="项目" min-width="140" />
        <el-table-column prop="chain_label" label="工作流或单独任务" min-width="160" />
        <el-table-column prop="content" label="任务内容" min-width="120" />
        <el-table-column prop="focus" label="当前任务" min-width="180" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">{{ row.status === 'running' ? '执行中' : '待开始' }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
</template>
