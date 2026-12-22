<script setup>
import { inject } from 'vue';
import { canMake } from '../../lib/appAccess.js';
import RandomSeedField from '../RandomSeedField.vue';
import FormTip from '../common/FormTip.vue';
import PoseAtlasField from '../PoseAtlasField.vue';
const api = inject('cartoonShotForm');
</script>

<template>
<el-tab-pane v-if="api.surface === 'frames'" label="文本" name="frame-text" :lazy="false">
          <el-form-item label="这次生成">
            <el-button :type="api.imageFrame === 'start' ? 'primary' : 'default'" @click="api.imageFrame = 'start'">首帧</el-button>
            <el-button :type="api.imageFrame === 'end' ? 'primary' : 'default'" @click="api.imageFrame = 'end'">尾帧</el-button>
          </el-form-item>
          <el-form-item :label="api.imageFrame === 'end' ? '尾帧提示词' : '首帧提示词'">
            <el-input v-model="api.framePrompt" type="textarea" :rows="8" />
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="form-field-label">工作流<FormTip :text="api.frameWorkflowTakesGallery ? `有图集时按图片页勾选的 RefMod 图集送参考图，和生视频同一套图。没有图集时只按提示词生成。${api.frameRefCapText}` : (api.frameWorkflowId ? '这条工作流只按提示词生成。' : '')" /></span>
            </template>
            <el-select v-model="api.frameWorkflowId" filterable placeholder="选择生图工作流" style="width: 100%">
              <el-option-group label="文生图">
                <el-option v-for="item in api.frameTextWorkflows" :key="`frame-text-${item.id}`" :label="api.workflowLabel(item)" :value="item.id" />
              </el-option-group>
              <el-option-group label="图生图">
                <el-option v-for="item in api.frameEditWorkflows" :key="`frame-edit-${item.id}`" :label="api.workflowLabel(item)" :value="item.id" />
              </el-option-group>
            </el-select>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="form-field-label">动作参考<FormTip text="默认不选，按提示词生图。选中后把这一张人台线稿作为姿态参考。下拉只列名称。预览里按行显示缩略图，确认后回填到下拉框。" /></span>
            </template>
            <PoseAtlasField v-model="api.poseKey" />
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="form-field-label">{{ api.frameH3 ? '分辨率' : '宽高' }}<FormTip :text="api.frameH3 ? `按 1K、2K、4K 排列，每档含 1:1、4:3、3:2、16:9、21:9、3:1 和对应竖图。16:9 为 1344×768、2720×1536、5472×3072。${api.frameWorkflowIsEdit ? '图生图可以跟随要改的图。' : ''}保存后，这一侧以后生成都用这个分辨率。` : ''" /></span>
            </template>
            <el-select v-if="api.frameH3" v-model="api.frameSizeChoice" filterable style="width: 100%">
              <el-option v-for="item in api.frameSizeOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <div v-else class="cartoon-full-size">
              <span>宽</span>
              <el-input-number v-model="api.frameWidth" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
              <span>高</span>
              <el-input-number v-model="api.frameHeight" :min="64" :max="2048" :step="32" :precision="0" controls-position="right" />
            </div>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="form-field-label">种子<FormTip text="打开随机时，每次点击生成都会换一个新种子。" /></span>
            </template>
            <RandomSeedField :ref="el => { api.frameSeedField = el }" v-model="api.frameSeed" />
          </el-form-item>
          <el-form-item label="准备提交的提示词">
            <el-input :model-value="api.frameSubmitPreview" type="textarea" :rows="8" readonly />
          </el-form-item>
          <el-button type="primary" :disabled="!canMake() || api.shot?.disabled" :loading="api.generating" @click="api.generateFrame">
            {{ api.imageFrame === 'end' ? '生成尾帧' : '生成首帧' }}
          </el-button>
          <div v-if="api.shownFrameResult" class="cartoon-frame-result">
            <el-image
              :src="api.shownFrameResult.url"
              fit="contain"
              :preview-src-list="[api.shownFrameResult.url]"
              preview-teleported
              hide-on-click-modal
            />
            <span class="form-field-label">
              <el-button :disabled="api.frameJobLive || api.shot?.disabled" :loading="api.replacingFrame" @click="api.replaceDesignatedFrame">
                {{ api.imageFrame === 'end' ? '替换指定尾帧' : '替换指定首帧' }}
              </el-button>
              <FormTip text="同时写成这一侧的本次帧。首帧替换本次首帧，尾帧替换本次尾帧。" />
            </span>
          </div>
        </el-tab-pane>
        <el-tab-pane v-if="api.surface === 'frames'" label="图片" name="frame-image" :lazy="false">
          <el-form-item label="这次编辑">
            <el-button :type="api.imageFrame === 'start' ? 'primary' : 'default'" @click="api.imageFrame = 'start'">首帧</el-button>
            <el-button :type="api.imageFrame === 'end' ? 'primary' : 'default'" @click="api.imageFrame = 'end'">尾帧</el-button>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="form-field-label">关联资产<FormTip text="只作用于这一侧。点保存后写入首尾帧，不改镜头表里的视频关联资产。" /></span>
            </template>
            <el-select v-model="api.frameSideAssetIds" multiple filterable placeholder="可单独选择这一帧的角色、场景、道具" style="width: 100%">
              <el-option-group v-for="group in api.assetGroups" :key="`frame-asset-${group.kind}`" :label="group.label">
                <el-option v-for="item in group.items" :key="`frame-asset-${item.id}`" :label="item.name" :value="item.id" />
              </el-option-group>
            </el-select>
          </el-form-item>
          <el-form-item>
            <template #label>
              <span class="form-field-label">RefMod 图集<FormTip text="勾掉这一侧不用的图。生成首尾帧时按留下的图送，和生视频用的是同一套 RefMod 图集。没有图集时会把母镜头参考图写入图集。还没有图、也没有母镜头时，才改用描述或场景设定。" /></span>
            </template>
            <p v-if="!api.frameRefmodChoices.length" class="form-callout">先选已经绑了 RefMod 的角色或场景。</p>
            <div v-else class="cartoon-refmod-pick">
              <div v-for="item in api.frameRefmodChoices" :key="item.id" class="cartoon-refmod-pick__asset">
                <p>{{ api.kindLabel(item.kind) }}「{{ item.name }}」</p>
                <label v-for="image in item.images" :key="image.name" class="cartoon-refmod-pick__row">
                  <el-checkbox
                    :model-value="image.checked"
                    @change="checked => api.setFrameRefPick(item.id, image.name, checked)"
                  />
                  <img :src="image.url" alt="" />
                  <span>{{ image.note || '参考图' }}</span>
                </label>
              </div>
            </div>
          </el-form-item>
        </el-tab-pane>
</template>
