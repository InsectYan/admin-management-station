<script setup>
import { inject } from 'vue';
import FormTip from '../common/FormTip.vue';
import { TIP_FACE } from '../../lib/formTips.js';
const api = inject('cartoonShotForm');
</script>

<template>
<el-tab-pane v-if="api.surface !== 'frames'" label="文本" name="text" :lazy="false">
        <el-form-item label="类型">
          <el-button :type="api.media === 'image' ? 'primary' : 'default'" :disabled="api.readOnly" @click="api.media = 'image'">生图</el-button>
          <el-button :type="api.media === 'video' ? 'primary' : 'default'" :disabled="api.readOnly" @click="api.media = 'video'">生视频</el-button>
        </el-form-item>
        <el-form-item>
          <template #label>
            <span class="form-field-label">工作流<FormTip text="生图列出文生图和改图。生视频列出文生视频、首尾帧、图生视频。这条镜头还没保存过工作流时，生视频默认是满血 H3 首尾帧 [RefMod]。有图集时，文生图和文生视频会把勾选的参考图交给模型；文生视频会改走同名的 [RefMod] 工作流。没有图集时只按提示词生成。选了首尾帧后要确认首帧；尾帧可以不传，不传就只按首帧生成。" /></span>
          </template>
          <el-select v-model="api.workflowId" filterable placeholder="选择工作流" style="width: 100%">
            <el-option v-for="item in api.choices" :key="item.id" :label="api.workflowLabel(item)" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="主景别">
          <el-select v-model="api.shotSizes" multiple collapse-tags :disabled="api.readOnly" style="width: 100%" placeholder="多选景别">
            <el-option v-for="item in api.sizeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="主运镜">
          <el-select v-model="api.cameraMoves" multiple collapse-tags :disabled="api.readOnly" style="width: 100%" placeholder="多选运镜">
            <el-option v-for="item in api.moveOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <template v-if="api.media === 'image'">
        <el-form-item label="这次生成">
          <el-button :type="api.imageFrame === 'start' ? 'primary' : 'default'" :disabled="api.readOnly" @click="api.imageFrame = 'start'">首帧</el-button>
          <el-button :type="api.imageFrame === 'end' ? 'primary' : 'default'" :disabled="api.readOnly" @click="api.imageFrame = 'end'">尾帧</el-button>
        </el-form-item>
        <el-form-item label="首帧提示词">
          <el-input v-model="api.frameStartText" type="textarea" :rows="8" :readonly="api.readOnly" />
        </el-form-item>
        <el-form-item label="尾帧提示词">
          <el-input v-model="api.frameEndText" type="textarea" :rows="8" :readonly="api.readOnly" />
        </el-form-item>
        </template>
        <el-form-item v-else label="视频提示词">
          <el-input v-model="api.promptText" type="textarea" :rows="12" :readonly="api.readOnly" />
        </el-form-item>
        <el-form-item label="负向提示词">
          <el-input v-model="api.negativeText" type="textarea" :rows="4" :readonly="api.readOnly" />
        </el-form-item>
        <el-form-item v-for="row in api.stageRows" :key="row.key" :label="row.label">
          <el-tooltip
            :content="api.shownStage(row)"
            placement="top-start"
            :disabled="!api.stageOverflow(row)"
            :show-after="400"
            popper-class="cartoon-stage-tip"
          >
            <p v-if="api.readOnly" class="cartoon-stage-clamp">{{ api.shownStage(row) }}</p>
            <el-input
              v-else
              v-model="api.stageNotes[row.bucket][row.name]"
              class="cartoon-stage-clamp"
              type="textarea"
              :rows="2"
              resize="none"
              maxlength="500"
              placeholder="留空则使用资产说明。这里只写这一章不一样的地方"
              @change="api.persistStage"
            />
          </el-tooltip>
        </el-form-item>
        <el-form-item v-if="api.conditionAssets.length || api.stageLineText" :label="api.media === 'video' ? '送给模型的提示词' : '这次的生成条件'">
          <el-input :model-value="api.conditionPreview" type="textarea" :rows="6" readonly />
        </el-form-item>
        <el-form-item v-if="api.media === 'video'">
          <template #label>
            <span class="form-field-label">时长（秒）<FormTip text="有视频提示词时，时长取时间轴结尾。提交时再按工作流帧率对齐。生图不用填。" /></span>
          </template>
          <el-input-number v-model="api.durationSec" :min="0.5" :max="60" :step="0.5" :precision="1" />
        </el-form-item>
        <el-form-item v-if="api.media === 'video'">
          <template #label>
            <span class="form-field-label">脸部修复<FormTip :text="TIP_FACE" /></span>
          </template>
          <el-switch v-model="api.faceRefine" />
        </el-form-item>
        <p v-if="api.contractError" class="cartoon-module__hint is-error">{{ api.contractError }}</p>
        </el-tab-pane>
</template>
