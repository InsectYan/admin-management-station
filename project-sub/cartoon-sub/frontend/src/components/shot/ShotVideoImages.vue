<script setup>
import { inject } from 'vue';
import FormTip from '../common/FormTip.vue';
const api = inject('cartoonShotForm');
</script>

<template>
<el-tab-pane v-if="api.surface !== 'frames'" label="图片" name="image" :lazy="false">
        <el-form-item>
          <template #label>
            <span class="form-field-label">关联资产<FormTip v-if="!api.readOnly" text="改这里会写到镜头表的关联资产。去掉的资产就是这一镜不用。生图按选择顺序带上人物、场景、道具的描述，这次选中的首帧或尾帧提示词附在最后。生视频只要选中角色，就把该角色的 RefMod 锁定写在提示词开头。勾选这镜要用的参考图。说明写在资产的 RefMod 里，生成时按编号分开写。" /></span>
          </template>
          <el-select v-model="api.assetIds" multiple filterable :disabled="api.readOnly" placeholder="可多选角色、场景、道具" style="width: 100%">
            <el-option-group v-for="group in api.assetGroups" :key="group.kind" :label="group.label">
              <el-option v-for="item in group.items" :key="item.id" :label="item.name" :value="item.id" />
            </el-option-group>
          </el-select>
          <div v-if="api.linkedSheets.length" class="cartoon-linked-sheets">
            <figure v-for="(item, index) in api.linkedSheets" :key="item.key">
              <el-image
                :src="item.url"
                fit="cover"
                :preview-src-list="api.linkedPreview"
                :initial-index="index"
                preview-teleported
                hide-on-click-modal
              />
              <figcaption>{{ api.kindLabel(item.kind) }} · {{ item.name }}</figcaption>
            </figure>
          </div>
          <div v-if="api.refmodChoices.length" class="cartoon-refmod-pick">
            <div v-for="item in api.refmodChoices" :key="item.id" class="cartoon-refmod-pick__asset">
              <p>{{ api.kindLabel(item.kind) }}「{{ item.name }}」</p>
              <label v-for="image in item.images" :key="image.name" class="cartoon-refmod-pick__row">
                <el-checkbox
                  :model-value="image.checked"
                  :disabled="api.readOnly"
                  @change="checked => api.setRefmodPick(item.id, image.name, checked)"
                />
                <img :src="image.url" alt="" />
                <span>{{ image.note || '参考图' }}</span>
              </label>
            </div>
          </div>
        </el-form-item>
        <el-form-item v-if="api.needsRefmod">
          <template #label>
            <span class="form-field-label">RefMod 对应<FormTip text="点图片组查看全部参考图。生成时按这个顺序把角色锁定写在提示词开头，并挂上对应参考图。还没选到带图集的角色或场景时，这里是空的。剧情里自动关联上的也算。" /></span>
          </template>
          <div class="cartoon-refmod-plan">
            <p v-if="!api.picturePlan.length" class="form-callout">先选中已经绑了 RefMod 的角色或场景。</p>
            <div v-for="item in api.picturePlan" :key="item.id" class="cartoon-refmod-bind">
              <p class="cartoon-module__hint">
                <template v-if="item.count">{{ api.kindLabel(item.kind) }}「{{ item.name }}」 · {{ item.count }} 张</template>
                <template v-else-if="item.hasPack">{{ api.kindLabel(item.kind) }}「{{ item.name }}」这镜没有勾选参考图</template>
                <template v-else>{{ api.kindLabel(item.kind) }}「{{ item.name }}」还没有 RefMod，只写入提示词</template>
              </p>
              <button v-if="item.count" type="button" class="cartoon-refmod-strip" @click="api.openRefmodDetail(item)">
                <img v-for="image in item.images.slice(0, 4)" :key="image.name" :src="image.url" alt="" />
                <span v-if="item.images.length > 4">+{{ item.images.length - 4 }}</span>
              </button>
            </div>
          </div>
        </el-form-item>
        <el-form-item v-if="api.usesFrames || api.hasStoredFrames">
          <template #label>
            <span class="form-field-label">首尾帧<FormTip text="指定首帧优先于上镜尾帧。没有指定尾帧就不传尾帧。" /></span>
          </template>
          <p v-if="api.usesFrames" class="form-callout">{{ api.frameChoiceText }}</p>
          <div class="cartoon-frame-row">
            <figure v-if="api.frameSrc('manual')">
              <el-image :src="api.frameSrc('manual')" fit="contain" :preview-src-list="[api.frameSrc('manual')]" preview-teleported hide-on-click-modal :style="api.frameBox('manual')" />
              <figcaption>指定首帧</figcaption>
            </figure>
            <figure v-if="api.frameSrc('end')">
              <el-image :src="api.frameSrc('end')" fit="contain" :preview-src-list="[api.frameSrc('end')]" preview-teleported hide-on-click-modal :style="api.frameBox('end')" />
              <figcaption>指定尾帧</figcaption>
            </figure>
            <figure v-if="api.frameSrc('auto')">
              <el-image :src="api.frameSrc('auto')" fit="contain" :preview-src-list="[api.frameSrc('auto')]" preview-teleported hide-on-click-modal :style="api.frameBox('auto')" />
              <figcaption>上镜尾帧</figcaption>
            </figure>
          </div>
        </el-form-item>
        <el-form-item v-if="api.media === 'video' && api.linkedVoices.length && !api.audioSlots.length" label="人物音色">
          <p class="form-callout">已选人物里有音色，但这套工作流没有音色入口，生成时不会写入音频。</p>
        </el-form-item>
        <el-form-item v-for="slot in api.audioSlots" :key="slot.id">
          <template #label>
            <span class="form-field-label">{{ slot.label }}<FormTip :text="`${slot.spec} 不选时，按已关联人物里设过音色的顺序写入。`" /></span>
          </template>
          <el-select v-model="api.voicePicks[slot.id]" clearable filterable placeholder="选择要插入的人物音色" style="width: 100%">
            <el-option v-for="item in api.voicedCharacters" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item v-for="slot in api.pictureSlots" :key="slot.id">
          <template #label>
            <span class="form-field-label">{{ slot.label }}<FormTip :text="slot.role === 'end' ? '上传后记为指定尾帧。有指定尾帧时，单独生成和自动化都优先用它。' : (slot.role === 'start' ? '上传后记为指定首帧，生成时优先于上镜尾帧。' : slot.spec)" /></span>
          </template>
          <div class="cartoon-image-field">
            <el-upload
              :key="`${api.workflowId}-${slot.id}`"
              v-model:file-list="api.imageLists[slot.id]"
              class="cartoon-image-upload"
              action="#"
              list-type="picture"
              accept="image/png,image/jpeg,image/webp"
              :auto-upload="false"
              :limit="1"
              :on-change="file => api.onImage(slot, file)"
              :on-remove="() => api.clearImage(slot)"
              :on-exceed="files => api.replaceImage(slot, files)"
            >
              <el-button type="primary" plain>选择图片</el-button>
            </el-upload>
          </div>
        </el-form-item>
        </el-tab-pane>
</template>
