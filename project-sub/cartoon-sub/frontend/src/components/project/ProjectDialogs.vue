<script setup>
import { inject } from 'vue';
import { canMake } from '../../lib/appAccess.js';
import { TIP_DENSE_FRAME, TIP_DENSE_VIDEO, TIP_FACE, TIP_TAIL } from '../../lib/formTips.js';
import CartoonMarkdown from '../CartoonMarkdown.vue';
import ShotGeneratePage from '../../views/ShotGeneratePage.vue';
import RegionLoad from '../RegionLoad.vue';
import PromptDraftForm from '../PromptDraftForm.vue';
import FormTip from '../common/FormTip.vue';
const api = inject('cartoonProjectDetail');
</script>

<template>
<el-drawer v-model="api.shotCreateOpen" title="新增镜头" size="640px" append-to-body>
      <el-form label-position="top" class="cartoon-entry-form" @submit.prevent="api.addShot">
        <el-form-item label="插在这个镜头后面">
          <el-select v-model="api.shot.after_shot_id" clearable filterable placeholder="不选则放在最后" style="width: 100%">
            <el-option v-for="row in api.boardShots" :key="row.id" :label="api.shotPickLabel(row)" :value="row.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="主景别">
          <el-select v-model="api.shot.shot_sizes" multiple collapse-tags style="width: 100%" placeholder="多选景别">
            <el-option v-for="item in api.meta.shot_sizes" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="运镜">
          <el-select v-model="api.shot.camera_moves" multiple collapse-tags style="width: 100%" placeholder="多选运镜">
            <el-option v-for="item in api.meta.camera_moves" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述"><el-input v-model="api.shot.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="视频提示词"><el-input v-model="api.shot.positive_zh" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="首帧提示词"><el-input v-model="api.shot.frame_start_zh" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="尾帧提示词"><el-input v-model="api.shot.frame_end_zh" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <div class="cartoon-drawer-footer__actions">
          <el-button type="primary" :disabled="!canMake() || api.autoRunning || api.promptBatchLive || api.runMark.videoLive" @click="api.addShot">创建</el-button>
        </div>
      </template>
    </el-drawer>
    <el-dialog v-model="api.shotMoveOpen" title="调整顺序" width="480px" append-to-body>
      <el-form label-position="top">
        <el-form-item>
          <template #label>
            <span class="form-field-label">放到这个镜头后面<FormTip :text="`把 ${api.shotMoveCode} 放到所选镜头的下一个。镜头编号不变。`" /></span>
          </template>
          <el-select v-model="api.shotMoveAfter" filterable placeholder="选择镜头" style="width: 100%">
            <el-option v-for="row in api.shotMoveTargets" :key="row.id" :label="api.shotPickLabel(row)" :value="row.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.shotMoveOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake() || !api.shotMoveAfter" @click="api.confirmShotMove">确定</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.frameBoardOpen" title="一键生成首尾帧" width="520px" append-to-body :close-on-click-modal="false">
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="生成哪些帧">
          <el-select v-model="api.frameBoardSides" multiple style="width: 100%" placeholder="选择首帧、尾帧">
            <el-option label="首帧" value="start" />
            <el-option label="尾帧" value="end" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">生图工作流<FormTip text="文生图和图生图都会列出来。反推和改图不在这里。" /></span>
          </template>
          <el-select v-model="api.frameBoardWorkflowId" filterable placeholder="选择生图工作流" style="width: 100%" :loading="api.frameBoardLoading" @change="api.syncFrameBoardSize">
            <el-option-group label="文生图">
              <el-option v-for="item in api.frameBoardTextWorkflows" :key="`board-text-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
            <el-option-group label="图生图">
              <el-option v-for="item in api.frameBoardEditWorkflows" :key="`board-edit-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">{{ api.frameBoardH3 ? '分辨率' : '宽高' }}<FormTip :text="api.frameBoardH3 ? '按这条工作流给出的分辨率选择。' : '这里不限制宽高。提交时会按 32 对齐。不填则沿用工作流默认宽高。'" /></span>
          </template>
          <el-select v-if="api.frameBoardH3" v-model="api.frameBoardSizeChoice" filterable style="width: 100%">
            <el-option v-for="item in api.frameBoardSizeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <div v-else class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="api.frameBoardWidth" :min="1" :step="1" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="api.frameBoardHeight" :min="1" :step="1" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.frameBoardOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!api.frameBoardSides.length || !api.frameBoardWorkflowId" :loading="api.frameBoardRunning" @click="api.runFrameBoard">生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.assetAdjustOpen" class="cartoon-asset-adjust-dialog" title="关联资产调整" width="720px" append-to-body :close-on-click-modal="false">
      <p class="form-callout">列出这一章镜头已经关联的资产，重复的只出现一次。每个资产可以换成别的资产，并勾选要用的图集。确认后会按镜头替换生视频和首尾帧的关联资产，勾选状态保持一致。两个资产换成同一个时只留一份。剧本里出现的场景会补进对应镜头，避免漏绑。</p>
      <div v-loading="api.assetAdjustLoading">
        <el-empty v-if="!api.assetAdjustLoading && !api.assetAdjustRows.length" description="这一章还没有关联资产" />
        <div v-for="row in api.assetAdjustRows" :key="row.from_id" class="cartoon-asset-adjust">
          <div class="cartoon-asset-adjust__head">
            <span>{{ api.kindLabel(row.kind) }}「{{ row.name }}」</span>
            <el-select :model-value="row.to_id" filterable style="width: 280px" @change="value => api.changeAdjustTarget(row, value)">
              <el-option-group v-for="kind in [ 'character', 'scene', 'prop' ]" :key="`${row.from_id}-${kind}`" :label="api.kindLabel(kind)">
                <el-option
                  v-for="item in api.assetAdjustChoices.filter(choice => choice.kind === kind)"
                  :key="`${row.from_id}-${item.id}`"
                  :label="item.name"
                  :value="item.id"
                />
              </el-option-group>
            </el-select>
          </div>
          <p v-if="!api.adjustImages(row).length" class="form-callout">这个资产还没有图集。</p>
          <div v-else class="cartoon-refmod-pick">
            <label v-for="image in api.adjustImages(row)" :key="`${row.from_id}-${image.name}`" class="cartoon-refmod-pick__row">
              <el-checkbox :model-value="image.checked" @change="checked => api.toggleAdjustFile(row, image.name, checked)" />
              <img :src="image.url" alt="" />
              <span>{{ image.note || '参考图' }}</span>
            </label>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="api.assetAdjustOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake() || !api.assetAdjustRows.length" :loading="api.assetAdjustSaving" @click="api.confirmAssetAdjust">确认</el-button>
      </template>
    </el-dialog>
    <el-drawer v-model="api.generateOpen" :title="api.shotDrawerTitle" size="640px" append-to-body>
      <RegionLoad pane>
      <ShotGeneratePage
        v-if="api.generateOpen"
        :ref="el => { api.shotPanel = el }"
        plain
        :key="`${api.generateShotId}-${api.shotDrawerSurface}`"
        :mode="api.shotDrawerMode"
        :surface="api.shotDrawerSurface"
        :initial-tab="api.shotDrawerTab"
        :shot-id-override="api.generateShotId"
        @saved="api.load"
        @running="api.onShotRunning"
      />
      </RegionLoad>
      <template #footer>
        <div class="cartoon-drawer-footer">
          <el-progress
            v-if="api.shotPanel?.jobLive"
            :percentage="api.shotPanel.jobPercent"
            :indeterminate="api.shotPanel.jobWaiting"
            :stroke-width="8"
            color="#2f8a5b"
          />
          <p v-if="api.shotPanel?.jobLive" class="cartoon-module__hint">{{ api.shotPanel.jobHeading }} {{ api.shotPanel.jobNote }}</p>
          <template v-if="api.shotDrawerMode === 'detail'">
            <div class="cartoon-drawer-footer__actions">
              <el-button v-if="api.shotPanel?.jobLive || api.shotPanel?.generating" type="danger" plain @click="api.shotPanel?.haltJob()">停止</el-button>
              <el-button type="primary" :disabled="!canMake() || api.shotPanel?.jobLive || api.shotPanel?.generating || api.viewedShot?.disabled" :loading="api.shotPanel?.generating || api.shotPanel?.jobLive" @click="api.shotPanel?.generate()">生成</el-button>
              <el-button @click="api.shotPanel?.openAssets()">查看资产</el-button>
              <el-button @click="api.openShotOutputs">查看产物</el-button>
            </div>
          </template>
          <div v-else class="cartoon-drawer-footer__actions">
            <el-button type="primary" :disabled="!canMake()" :loading="api.shotPanel?.savingAssets" @click="api.shotDrawerSurface === 'frames' ? api.shotPanel?.saveFrame() : api.shotPanel?.saveAssets()">保存</el-button>
          </div>
        </div>
      </template>
    </el-drawer>
    <el-dialog v-model="api.snapshotDeleteOpen" title="批量删除" width="560px" append-to-body :close-on-click-modal="false">
      <p class="form-callout">删除选中的快照，并一起去掉这些快照上的剧本、场次、镜头、提示词和产物。正在执行的快照不能删。</p>
      <el-form label-position="top">
        <el-form-item label="快照">
          <el-select v-model="api.snapshotDeleteIds" multiple filterable collapse-tags placeholder="选择快照" style="width: 100%">
            <el-option v-for="item in api.liveImports" :key="item.id" :label="item.chapter_title || '未命名章节'" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.snapshotDeleteOpen = false">取消</el-button>
        <el-button type="danger" :disabled="!api.snapshotDeleteIds.length || api.snapshotDeleting" :loading="api.snapshotDeleting" @click="api.submitSnapshotDelete">确认删除</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.batchOpen" :title="api.batchMode === 'video' ? '批量视频' : '批量生成'" width="640px" append-to-body :close-on-click-modal="false">
      <p class="form-callout">{{ api.batchMode === 'video' ? '按所选快照一轮一轮做。一个快照里勾选的步骤全部结束，才开始下一个快照。' : '分段数量为 1 时，一个任务按所选快照顺序做完。大于 1 时，把所选快照拆成对应段数，确认后同时执行。每一段里仍是一个快照做完再进入下一个。' }}</p>
      <el-form label-position="top">
        <el-form-item label="快照">
          <el-select v-model="api.batchImportIds" multiple filterable collapse-tags collapse-tags-tooltip placeholder="选择快照" style="width: 100%">
            <template #header>
              <el-checkbox v-model="api.batchImportAll" :indeterminate="api.batchImportSome" @change="api.toggleBatchImportAll">全选</el-checkbox>
            </template>
            <el-option v-for="item in api.liveImports" :key="item.id" :label="item.chapter_title || '未命名章节'" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="api.batchMode !== 'video'">
          <template #label>
            <span class="form-field-label">任务分段数量<FormTip text="整数，默认 1。填 1 时只开一个全流程任务。大于 1 时，按这个数字把所选快照拆成同样多的段，确认后同时执行这些任务。" /></span>
          </template>
          <el-input-number v-model="api.batchSegmentCount" :min="1" :max="Math.max(1, api.batchImportIds.length || 1)" :step="1" :precision="0" controls-position="right" />
        </el-form-item>
        <el-form-item label="功能">
          <el-checkbox-group v-model="api.batchSteps" class="cartoon-batch-steps">
            <el-checkbox v-for="item in api.batchStepOptions" :key="item.value" :value="item.value">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item v-if="api.batchSteps.includes('assets')" label="资产生图">
          <el-select v-model="api.batchAssetWorkflowId" filterable placeholder="选择文生图工作流" style="width: 100%" @change="api.syncBatchSize('asset')">
            <el-option v-for="item in api.batchImageWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="api.batchAssetWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="api.batchAssetHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item v-if="api.batchSteps.includes('video')" label="生成视频">
          <el-select v-model="api.batchVideoWorkflowId" filterable placeholder="选择生视频工作流" style="width: 100%" @change="api.syncBatchSize('video')">
            <el-option v-for="item in api.batchVideoWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="api.batchVideoWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="api.batchVideoHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item v-if="api.batchSteps.includes('video')">
          <template #label>
            <span class="form-field-label">脸部修复<FormTip :text="TIP_FACE" /></span>
          </template>
          <el-switch v-model="api.batchFace" />
        </el-form-item>
        <el-form-item v-if="api.batchMode !== 'video' && api.batchSteps.includes('prompts')">
          <template #label>
            <span class="form-field-label">视频高密度提示词<FormTip :text="TIP_DENSE_VIDEO" /></span>
          </template>
          <el-switch v-model="api.batchDenseVideo" />
        </el-form-item>
        <el-form-item v-if="api.batchMode !== 'video' && api.batchSteps.includes('prompts')">
          <template #label>
            <span class="form-field-label">首尾帧高密度提示词<FormTip :text="TIP_DENSE_FRAME" /></span>
          </template>
          <el-switch v-model="api.batchDenseFrame" />
        </el-form-item>
        <template v-if="api.batchMode !== 'video'">
          <el-form-item label="视频时长上限">
            <el-select v-model="api.batchVideoMax" style="width: 100%">
              <el-option v-for="item in api.videoMaxOptions" :key="`batch-max-${item}`" :label="`${item} 秒`" :value="item" />
            </el-select>
          </el-form-item>
          <el-form-item label="允许对白最长延时">
            <el-select v-model="api.batchDialogueExtra" style="width: 100%">
              <el-option v-for="item in api.dialogueExtraOptions" :key="`batch-extra-${item}`" :label="`${item} 秒`" :value="item" />
            </el-select>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="api.batchOpen = false">取消</el-button>
        <el-button type="warning" plain :disabled="!api.batchReady" :loading="api.batchStarting" @click="api.submitSnapshotBatch(true)">重置</el-button>
        <el-button type="primary" :disabled="!api.batchReady" :loading="api.batchStarting" @click="api.submitSnapshotBatch(false)">开始</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.promptFailOpen" title="提示词失败原因" width="760px" append-to-body>
      <p v-if="api.lastPromptSummary" class="cartoon-module__hint">成功 {{ api.lastPromptSummary.succeeded }}，失败 {{ api.lastPromptSummary.failed }}，跳过 {{ api.lastPromptSummary.skipped }}</p>
      <div class="cartoon-page-extra" style="margin-bottom: 12px">
        <el-button :loading="api.promptFailLoading" @click="api.loadPromptFails">读取已保存的错误记录</el-button>
      </div>
      <el-table v-if="api.promptFailRows.length" v-loading="promptFailLoading" :data="api.promptFailRows" max-height="420">
        <el-table-column label="镜头" width="140" prop="shot_code" />
        <el-table-column label="步骤" width="140" prop="title" />
        <el-table-column label="原因" min-width="280">
          <template #default="{ row }">{{ row.reason || '失败' }}</template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!api.promptFailLoading && !api.promptFailRows.length" description="没有失败记录" />
    </el-dialog>
    <el-dialog v-model="api.videoAutoOpen" title="自动生成视频" width="480px" :close-on-click-modal="false">
      <p class="form-callout">本次只执行下拉框里勾选的镜头，并按镜头顺序排列。每个镜头用自己已经挂上的生视频工作流。首帧先用指定首帧，没有再用上镜尾帧，都没有才按首尾帧工作流生成。尾帧先用指定尾帧，没有才按下面的选项决定要不要生成。任务开始后，再改镜头上的工作流，不会影响这一轮。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="镜头ID">
          <el-select
            v-model="api.videoAutoIds"
            multiple
            collapse-tags
            collapse-tags-tooltip
            filterable
            placeholder="选择镜头ID"
            style="width: 100%"
          >
            <template #header>
              <el-checkbox v-model="api.videoAutoAll" :indeterminate="api.videoAutoSome" @change="api.toggleVideoAutoAll">全选</el-checkbox>
            </template>
            <el-option
              v-for="row in api.boardShots"
              :key="row.id"
              :label="row.disabled ? `${row.shot_code || row.id}（已停用）` : (row.shot_code || String(row.id))"
              :value="row.id"
              :disabled="row.disabled"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">是否生成尾帧<FormTip :text="TIP_TAIL" /></span>
          </template>
          <el-checkbox v-model="api.videoAutoGenerateEnd">生成尾帧</el-checkbox>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">脸部修复<FormTip :text="TIP_FACE" /></span>
          </template>
          <el-switch v-model="api.videoAutoFace" />
        </el-form-item>
      </el-form>
      <p v-if="api.videoAutoHint" class="form-callout">{{ api.videoAutoHint }}</p>
      <template #footer>
        <el-button @click="api.videoAutoOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!api.videoAutoIds.length" @click="api.confirmVideoAuto">开始生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.allResetOpen" class="cartoon-dialog" title="重置全自动" width="480px" append-to-body :close-on-click-modal="false">
          <p class="form-callout">会重写当前快照里每一条镜头的提示词，已经写好的也会覆盖。然后按下面的次数，用每个镜头自己挂的生视频工作流重新生成。次数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。重置只是这一轮视频从 0 条重新计，不改工作流。首帧先用指定首帧，没有再用上镜尾帧。尾帧先用指定尾帧。已经有的视频会保留。这一轮新视频接在已有尾帧后面，下一镜用上一镜这一轮新尾帧，也就是全部尾帧的最后几条。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="每个镜头的生成次数">
          <el-input-number v-model="api.allResetCount" :min="1" :max="8" :step="1" :precision="0" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">是否生成尾帧<FormTip :text="TIP_TAIL" /></span>
          </template>
          <el-checkbox v-model="api.allResetGenerateEnd">生成尾帧</el-checkbox>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">脸部修复<FormTip :text="TIP_FACE" /></span>
          </template>
          <el-switch v-model="api.allResetFace" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">视频高密度提示词<FormTip :text="TIP_DENSE_VIDEO" /></span>
          </template>
          <el-switch v-model="api.allResetDenseVideo" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">首尾帧高密度提示词<FormTip :text="TIP_DENSE_FRAME" /></span>
          </template>
          <el-switch v-model="api.allResetDenseFrame" />
        </el-form-item>
        <el-form-item label="视频时长上限">
          <el-select v-model="api.allResetVideoMax" style="width: 100%">
            <el-option v-for="item in api.videoMaxOptions" :key="`all-max-${item}`" :label="`${item} 秒`" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="允许对白最长延时">
          <el-select v-model="api.allResetDialogueExtra" style="width: 100%">
            <el-option v-for="item in api.dialogueExtraOptions" :key="`all-extra-${item}`" :label="`${item} 秒`" :value="item" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.allResetOpen = false">取消</el-button>
        <el-button type="primary" @click="api.confirmAllReset">重新生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.videoResetOpen" class="cartoon-dialog" title="重新生成视频" width="480px" append-to-body :close-on-click-modal="false">
          <p class="form-callout">会给当前快照里每一条镜头按次数，用各自已经挂上的生视频工作流再生成。次数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。重置只是这一轮视频从 0 条重新计，不改工作流。首帧先用指定首帧，没有再用上镜尾帧。尾帧先用指定尾帧。已经有的视频会保留。这一轮新视频接在已有尾帧后面，下一镜用上一镜这一轮新尾帧，也就是全部尾帧的最后几条。</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item label="每个镜头的生成次数">
          <el-input-number v-model="api.videoResetCount" :min="1" :max="8" :step="1" :precision="0" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">是否生成尾帧<FormTip :text="TIP_TAIL" /></span>
          </template>
          <el-checkbox v-model="api.videoResetGenerateEnd">生成尾帧</el-checkbox>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">首尾帧生图工作流<FormTip text="可以不选。选了只决定这一轮补首尾帧用哪条生图工作流，不改镜头上已经挂好的生视频工作流。" /></span>
          </template>
          <el-select v-model="api.videoResetFrameId" clearable filterable placeholder="不选则沿用上次的首尾帧工作流" style="width: 100%" :loading="api.videoResetLoading">
            <el-option-group label="文生图">
              <el-option v-for="item in api.videoResetTextWorkflows" :key="`reset-text-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
            <el-option-group label="图生图">
              <el-option v-for="item in api.videoResetEditWorkflows" :key="`reset-edit-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">脸部修复<FormTip :text="TIP_FACE" /></span>
          </template>
          <el-switch v-model="api.videoResetFace" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.videoResetOpen = false">取消</el-button>
        <el-button type="primary" @click="api.confirmVideoReset">重新生成</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.carryOpen" class="cartoon-dialog" :title="api.carryTitle" width="720px" append-to-body>
      <img v-if="api.carryFrame && api.carryShot" class="cartoon-carry__full" :src="api.carrySrc(api.carryShot, api.carryFrame)" alt="" />
      <div class="cartoon-carry__nav">
        <el-button :disabled="api.carryAt <= 0" @click="api.stepCarry(-1)">上一条</el-button>
        <span>{{ api.carryAt + 1 }} / {{ api.carryList.length }}</span>
        <el-button :disabled="api.carryAt >= api.carryList.length - 1" @click="api.stepCarry(1)">下一条</el-button>
      </div>
    </el-dialog>
    <el-dialog v-model="api.fullAutoOpen" class="cartoon-dialog" title="全流程" width="560px" append-to-body :close-on-click-modal="false">
      <p class="form-callout">这次会按顺序做到视频。人物出正面图，RefMod 最少写入面部特写和三视图。三视图按 16:9 画：左侧大幅面部特写，右侧正面、侧面、背面全身。场景出一张母镜头全景，并写九宫格提示词和俯视图说明，画面里禁止人物出现。每个镜头用自己已经挂上的生视频工作流，这里不另选。</p>
      <el-form label-position="top">
        <el-form-item>
          <template #label>
            <span class="form-field-label">全新<FormTip :text="api.fullAutoFresh ? '勾选后会重新生成剧本、分镜、提示词、首尾帧和视频。已经有设定图的资产会保留，不会重画，也不会改已有说明。' : '不勾选时，已经有的剧本、分镜、提示词和图片会跳过。每个镜头已有的视频少于下面的条数时，会补到这个条数。'" /></span>
          </template>
          <el-checkbox v-model="api.fullAutoFresh">重新生成已有内容</el-checkbox>
        </el-form-item>
        <p v-if="api.fullAutoFresh && api.fullAutoShotCount" class="form-callout">当前快照已有 {{ api.fullAutoShotCount }} 条分镜，开始后会按新剧本替换。</p>
        <el-form-item label="人物和场景设定图">
          <el-select v-model="api.fullAutoAssetId" filterable placeholder="选择生图工作流" style="width: 100%" :loading="api.fullAutoLoading" @change="api.syncFullAutoSize('asset')">
            <el-option v-for="item in api.fullAutoTextWorkflows" :key="`asset-${item.id}`" :label="item.name" :value="item.id" />
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="api.fullAutoAssetWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="api.fullAutoAssetHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">首尾帧<FormTip :text="api.fullAutoFrameRefCap ? `有图集时最多送 ${api.fullAutoFrameRefCap} 张参考图。生成首尾帧时，会先补齐这一镜需要的人物和场景设定图，再按这个上限送进去，人物优先，场景占最后一格。没有图集时只按提示词生成。` : (api.fullAutoFrameId ? '这条工作流只按提示词生成。' : '')" /></span>
          </template>
          <el-select v-model="api.fullAutoFrameId" filterable placeholder="选择生图工作流" style="width: 100%" :loading="api.fullAutoLoading" @change="api.syncFullAutoSize('frame')">
            <el-option-group label="文生图">
              <el-option v-for="item in api.fullAutoTextWorkflows" :key="`frame-text-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
            <el-option-group label="图生图">
              <el-option v-for="item in api.fullAutoEditWorkflows" :key="`frame-edit-${item.id}`" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
          <div class="cartoon-full-size">
            <span>宽</span>
            <el-input-number v-model="api.fullAutoFrameWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            <span>高</span>
            <el-input-number v-model="api.fullAutoFrameHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
          </div>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">每个镜头的视频条数<FormTip :text="api.fullAutoFresh ? '每个镜头这一轮新生成这么多条，接在已有视频后面。条数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。下一镜用上一镜这一轮新尾帧，也就是全部尾帧的最后几条。没有对应尾帧时再单独生成首帧。' : '每个镜头这一轮生成这么多条视频，默认 1 条，最多 8 条。条数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。没有指定首帧时，从已有视频的下一条开始接上一镜同序号尾帧。尾帧不够的那一条再单独生成首帧，不占用指定首帧。'" /></span>
          </template>
          <el-input-number v-model="api.fullAutoVideoCount" :min="1" :max="8" :step="1" :precision="0" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">是否生成尾帧<FormTip :text="TIP_TAIL" /></span>
          </template>
          <el-checkbox v-model="api.fullAutoGenerateEnd">生成尾帧</el-checkbox>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">脸部修复<FormTip :text="TIP_FACE" /></span>
          </template>
          <el-switch v-model="api.fullAutoFace" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">视频高密度提示词<FormTip :text="TIP_DENSE_VIDEO" /></span>
          </template>
          <el-switch v-model="api.fullAutoDenseVideo" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">首尾帧高密度提示词<FormTip :text="TIP_DENSE_FRAME" /></span>
          </template>
          <el-switch v-model="api.fullAutoDenseFrame" />
        </el-form-item>
        <el-form-item label="视频时长上限">
          <el-select v-model="api.fullAutoVideoMax" style="width: 100%">
            <el-option v-for="item in api.videoMaxOptions" :key="`full-max-${item}`" :label="`${item} 秒`" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="允许对白最长延时">
          <el-select v-model="api.fullAutoDialogueExtra" style="width: 100%">
            <el-option v-for="item in api.dialogueExtraOptions" :key="`full-extra-${item}`" :label="`${item} 秒`" :value="item" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.fullAutoOpen = false">取消</el-button>
        <el-button type="primary" :loading="api.fullAutoStarting" :disabled="!api.fullAutoReady" @click="api.submitFullAuto">开始</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.promptAutoOpen" class="cartoon-dialog" :title="api.promptAutoFresh ? (api.promptAutoMode === 'all' ? '重置全自动' : '重置分镜提示词') : (api.promptAutoMode === 'all' ? '全自动执行' : '生成分镜提示词')" width="480px" append-to-body :close-on-click-modal="false">
      <p class="form-callout">{{ api.promptAutoFresh ? '会重写当前快照里每一条镜头的提示词，已经写好的也会覆盖。' : '只写当前快照里要跑的镜头。已经写全的提示词会跳过。' }}{{ api.promptAutoMode === 'all' ? '提示词写完后，再按每个镜头已经挂上的生视频工作流提交视频。' : '' }}</p>
      <el-form label-position="top" @submit.prevent>
        <el-form-item>
          <template #label>
            <span class="form-field-label">视频高密度提示词<FormTip :text="TIP_DENSE_VIDEO" /></span>
          </template>
          <el-switch v-model="api.promptAutoDenseVideo" />
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">首尾帧高密度提示词<FormTip :text="TIP_DENSE_FRAME" /></span>
          </template>
          <el-switch v-model="api.promptAutoDenseFrame" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.promptAutoOpen = false">取消</el-button>
        <el-button type="primary" @click="api.confirmPromptAuto">{{ api.promptAutoFresh ? '重新生成' : '开始' }}</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.promptFormOpen" class="cartoon-dialog" title="生成分镜提示词" width="920px" append-to-body destroy-on-close>
      <div class="cartoon-prompt-tabs-row">
      <div class="cartoon-prompt-tabs" role="tablist">
        <button
          v-for="item in api.promptFormParts"
          :key="item.key"
          type="button"
          role="tab"
          :class="{ 'is-active': api.promptFormPart === item.key }"
          :aria-selected="api.promptFormPart === item.key"
          @mousedown.prevent
          @click="api.switchPromptFormPart(item.key)"
        >{{ item.label }}</button>
      </div>
      <span v-if="api.promptFormPace" class="cartoon-pace">{{ api.promptFormPace }}</span>
      </div>
      <PromptDraftForm
        v-if="api.promptFormShot"
        :project-id="api.projectKey()"
        :import-id="api.promptFormImportId"
        :shot-id="api.promptFormShot.id"
        :part="api.promptFormPart"
        preserve-on-part
        @saved="api.load"
      />
    </el-dialog>
    <el-dialog v-model="api.promoteVisible" title="提升到叙事工作台" width="520px">
      <p class="form-callout">镜头对白是拆分进生产稿的句子，可以已经和小说不一样。原句必须是钉扎章节里的一整句，改后才是要写回小说的新句子。应用发生在叙事工作台，这里的生产稿不会被改回去。</p>
      <el-form label-position="top">
        <el-form-item label="当前镜头对白"><el-input :model-value="api.promoteDialogue" type="textarea" :rows="3" readonly /></el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">原句<FormTip text="原句必须是钉扎章节里的一整句。" /></span>
          </template>
          <el-input v-model="api.promoteBefore" type="textarea" :rows="3" />
          <p class="form-callout">{{ api.promoteMatched ? '这一句能在钉扎章节里对上。' : '钉扎章节里没有和当前对白相同的句子，请从钉扎正文抄一整句。' }}</p>
        </el-form-item>
        <el-form-item label="改后"><el-input v-model="api.promoteAfter" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.promoteVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake()" @click="api.submitPromote">提交</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="api.coverageOpen" class="cartoon-dialog" :title="api.coverageNote.title || '说明'" width="640px" append-to-body>
      <p class="cartoon-coverage__body">{{ api.coverageNote.reason }}</p>
    </el-dialog>
    <el-dialog v-model="api.chapterBodyOpen" class="cartoon-dialog cartoon-body-dialog" :title="api.chapterBodyTitle" width="70%" append-to-body>
      <CartoonMarkdown prose :source="api.chapterBodyText" empty-text="还没有正文" />
    </el-dialog>
    <el-drawer v-model="api.scriptEditOpen" title="编辑概要" size="640px" append-to-body>
      <el-form label-position="top">
        <p class="form-callout">点保存时，镜头里空着的说明会补上；生图、生视频各自只补空着的那一种工作流。点重置时，这一剧本下全部镜头的说明改成当前表单。选了生图就改每镜的生图工作流，选了生视频就改每镜的生视频工作流，两种互不影响。自动任务和重置都不会改镜头上已经挂好的生视频工作流。</p>
        <el-form-item v-for="(person, index) in api.scriptDraft.characters" :key="`person-${person.name}-${index}`" :label="`角色说明·${person.name}`">
          <el-input v-model="person.stage_note" type="textarea" :rows="2" maxlength="500" placeholder="留空则使用该角色的资产说明。有需要再写这一章不一样的地方" />
        </el-form-item>
        <el-form-item v-for="(place, index) in api.scriptDraft.places" :key="`place-${place.name}-${index}`" :label="`场景说明·${place.name}`">
          <el-input v-model="place.stage_note" type="textarea" :rows="2" maxlength="500" placeholder="留空则使用该场景的资产说明。有需要再写这一章不一样的地方" />
        </el-form-item>
        <el-form-item label="生成类型">
          <el-button :type="api.bulkMedia === 'image' ? 'primary' : 'default'" @click="api.bulkMedia = 'image'">生图</el-button>
          <el-button :type="api.bulkMedia === 'video' ? 'primary' : 'default'" @click="api.bulkMedia = 'video'">生视频</el-button>
        </el-form-item>
        <el-form-item label="工作流">
          <el-select v-model="api.bulkWorkflowId" clearable filterable :placeholder="api.bulkMedia === 'image' ? '不选则不改生图工作流' : '不选则不改生视频工作流'" style="width: 100%">
            <el-option v-for="item in api.bulkWorkflows" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.scriptEditOpen = false">取消</el-button>
        <el-button :loading="api.scriptSaving" @click="api.saveScriptEdit('reset')">重置</el-button>
        <el-button type="primary" :loading="api.scriptSaving" @click="api.saveScriptEdit('fill')">保存</el-button>
      </template>
    </el-drawer>
    <el-dialog v-model="api.rosterOpen" :title="api.rosterKind === 'character' ? '新增人物' : '新增场景'" width="480px">
      <el-form label-position="top">
        <el-form-item :label="api.rosterKind === 'character' ? '人物名称' : '场景名称'">
          <el-input v-model="api.rosterForm.name" />
        </el-form-item>
        <el-form-item :label="api.rosterKind === 'character' ? '外观' : '场景说明'">
          <el-input v-model="api.rosterForm.detail" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="api.rosterOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!canMake()" @click="api.submitRoster">保存</el-button>
      </template>
    </el-dialog>
</template>
