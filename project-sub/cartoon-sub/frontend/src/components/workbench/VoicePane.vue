<script setup>
import { inject } from 'vue';
import { PAGE_SIZES } from '../../lib/pager.js';
const api = inject('cartoonWorkbench');
</script>

<template>
<section class="cartoon-module cartoon-voice-page">
        <div class="cartoon-asset-head">
          <h3 class="cartoon-module__title cartoon-voice-switch">
            <button type="button" :class="{ 'is-on': api.voiceMode === 'dub' }" @click="api.voiceMode = 'dub'">配音</button>
            <span>|</span>
            <button type="button" :class="{ 'is-on': api.voiceMode === 'capture' }" @click="api.openCapture">收音</button>
          </h3>
          <div v-if="api.voiceMode === 'dub'" class="cartoon-asset-head__actions">
            <el-button type="primary" :disabled="!api.selectedVoice || !api.voicePicks.length" @click="api.assignLibraryVoice">用这个音色配音</el-button>
            <el-button :disabled="!api.shots.length" @click="api.openAddLine">新增对白</el-button>
          </div>
        </div>
        <template v-if="api.voiceMode === 'dub'">
        <p class="cartoon-module__hint">先在音色库里试听并选定一条，再勾选对白。点「用这个音色配音」后，勾选的对白就把这条音色记成关联音色，同一镜头里没勾选的对白保持原样。试听播放的是样本，不是这句台词的成片。AI 把多句写进一条时，用「拆分」或「新增对白」拆开。</p>
        <p v-if="api.voiceSkipped.length" class="cartoon-module__hint is-error">这些分组的文件名过长，读不到：{{ api.voiceSkipped.join('、') }}</p>
        <div class="cartoon-voice">
          <div class="cartoon-voice__library">
            <div class="cartoon-toolbar">
              <el-input v-model="api.voiceQuery" clearable placeholder="搜索音色" style="width: 180px" />
              <el-select v-model="api.voiceFolder" clearable placeholder="全部分组" style="width: 180px">
                <el-option v-for="folder in api.voiceFolders" :key="folder" :label="folder" :value="folder" />
              </el-select>
            </div>
            <el-table
              :data="api.voicePageRows"
              size="small"
              highlight-current-row
              class="cartoon-voice-table"
              @row-click="api.selectLibraryVoice"
            >
              <el-table-column prop="name" label="音色" min-width="140" fixed="left" />
              <el-table-column prop="folder" label="分组" width="140" show-overflow-tooltip />
              <el-table-column label="" width="72">
                <template #default="{ row }">
                  <el-button link type="primary" @click.stop="api.previewLibraryVoice(row)">试听</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="cartoon-voice-foot">
              <div class="cartoon-voice-foot__player">
                <audio :ref="el => { api.voiceAudio = el }" class="cartoon-voice-player" controls></audio>
                <p v-if="api.selectedVoice" class="cartoon-module__hint">已选 {{ api.selectedVoice.folder }} / {{ api.selectedVoice.name }}</p>
              </div>
              <el-pagination
                v-model:current-page="api.voicePage"
                v-model:page-size="api.voicePageSize"
                class="cartoon-pager"
                :page-sizes="PAGE_SIZES"
                :total="api.voiceFiltered.length"
                :layout="'total, sizes, prev, next'"
                @size-change="api.voicePage = 1"
              />
            </div>
          </div>
          <div class="cartoon-voice__shots">
            <div class="cartoon-preview-filter">
              <span>快照</span>
              <el-select :model-value="api.voiceImportId" clearable placeholder="全部快照" style="width: 280px" @change="api.setVoiceImport">
                <el-option v-for="item in api.previewImports" :key="item.id" :label="api.previewImportLabel(item)" :value="String(item.id)" />
              </el-select>
              <el-input
                v-model="api.voiceSpeakerDraft"
                clearable
                placeholder="人物，回车筛选"
                style="width: 180px"
                @keyup.enter="api.applySpeakerFilter"
                @clear="api.applySpeakerFilter"
              />
            </div>
            <el-table v-loading="voiceLinesLoading" :data="api.voiceVisibleLines" size="small" row-key="key" @selection-change="api.voicePicks = $event">
              <el-table-column type="selection" width="42" fixed="left" />
              <el-table-column prop="shot_code" label="镜头" width="110" />
              <el-table-column prop="snapshot" label="快照" width="180" show-overflow-tooltip />
              <el-table-column label="人物" width="120">
                <template #default="{ row }">
                  <el-input :model-value="row.speaker" @change="value => api.saveLineSpeaker(row, value)" />
                </template>
              </el-table-column>
              <el-table-column label="对白" min-width="180">
                <template #default="{ row }">
                  <el-input :model-value="row.text" @change="value => api.saveLineText(row, value)" />
                </template>
              </el-table-column>
              <el-table-column label="当前音色" width="140">
                <template #default="{ row }">{{ api.voiceLabel(row.voice_key) }}</template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="api.openSplitLine(row)">拆分</el-button>
                  <el-button link type="danger" @click="api.removeLine(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <el-dialog v-model="api.lineDialog" :title="api.lineMode === 'split' ? '拆分对白' : '新增对白'" width="520px" append-to-body>
              <el-form label-position="top">
                <el-form-item v-if="api.lineMode === 'add'" label="镜头">
                  <el-select v-model="api.lineShotId" filterable style="width: 100%">
                    <el-option v-for="item in api.voiceShotOptions" :key="item.id" :label="item.shot_code || `镜头 ${item.id}`" :value="item.id" />
                  </el-select>
                </el-form-item>
                <el-form-item :label="api.lineMode === 'split' ? '一行一句' : '对白'">
                  <el-input v-model="api.lineText" type="textarea" :rows="5" />
                </el-form-item>
              </el-form>
              <template #footer>
                <el-button @click="api.lineDialog = false">取消</el-button>
                <el-button type="primary" @click="api.submitLineDialog">保存</el-button>
              </template>
            </el-dialog>
          </div>
        </div>
        </template>
        <template v-else>
          <p class="cartoon-module__hint">从这条镜头已经生成的视频里抽出音轨，不重新生成画面。没有成片的镜头不会出现在这里。</p>
          <el-table v-loading="audioLoading" :data="api.audioRows" size="small">
            <el-table-column prop="shot_code" label="镜头" width="120" />
            <el-table-column label="音轨" min-width="280">
              <template #default="{ row }">
                <audio v-if="row.audio_ready" :src="api.audioSrc(row)" controls></audio>
                <span v-else>还没有抽出</span>
              </template>
            </el-table-column>
            <el-table-column label="" width="120">
              <template #default="{ row }">
                <el-button link type="primary" :loading="api.audioBusy === row.shot_id" @click="api.extractAudio(row)">{{ row.audio_ready ? '重新提取' : '提取音轨' }}</el-button>
              </template>
            </el-table-column>
          </el-table>
          <p v-if="!api.audioLoading && !api.audioRows.length" class="cartoon-module__hint">还没有成片，生成视频后才能收音。</p>
        </template>
      </section>
</template>
