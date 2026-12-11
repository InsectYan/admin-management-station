<script setup>
import { inject } from 'vue';
import { canMake } from '../../lib/appAccess.js';
import { PAGE_SIZES, PAGER_LAYOUT } from '../../lib/pager.js';
import CartoonMarkdown from '../CartoonMarkdown.vue';
import ClampText from '../ClampText.vue';
const api = inject('cartoonProjectDetail');
</script>

<template>
<section v-show="api.step === 3" class="cartoon-module cartoon-script-page">
      <div class="cartoon-board__head" style="justify-content: space-between">
        <h3 class="cartoon-module__title" style="margin: 0">剧本</h3>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
          <el-button @click="api.goSnapshotPage">返回快照页</el-button>
          <el-button type="primary" plain @click="api.goShotsPage">镜头</el-button>
          <el-button type="danger" plain :disabled="!api.canStop" @click="api.stopWork">停止全部</el-button>
        </div>
      </div>
      <div class="cartoon-board">
        <aside class="cartoon-board__snaps">
          <p class="cartoon-board__label">章节快照</p>
          <el-empty v-if="!api.scriptBoardItems.length" description="还没有快照" />
          <div
            v-for="item in api.scriptBoardItems"
            :key="item.key"
            class="cartoon-board__snap"
            :class="{ 'is-active': item.key === api.selectedImportKey }"
            role="button"
            tabindex="0"
            @click="api.openScriptCard(item.key)"
            @keydown.enter="api.openScriptCard(item.key)"
          >
            <span class="cartoon-board__snap-title">{{ item.title }}</span>
            <el-tag v-if="item.hasScript" type="success" size="small">有剧本</el-tag>
            <span class="cartoon-board__snap-count">{{ item.count }} 镜</span>
          </div>
        </aside>
        <div v-loading="scriptSnapshotLoading" class="cartoon-board__main">
          <p v-if="!api.selectedImportKey" class="cartoon-module__hint">先在左侧选择一条章节快照。</p>
          <p v-else-if="!api.scriptSnapshot" class="cartoon-module__hint">{{ api.scriptSnapshotLoading ? '正在读取这一章…' : '这一章没有读到。' }}</p>
          <template v-else>
            <div class="cartoon-board__head">
              <el-button
                type="primary"
                plain
                :disabled="!canMake() || api.scriptBusy(api.scriptSnapshot.id)"
                :loading="api.scriptBusy(api.scriptSnapshot.id)"
                @click="api.generateScript(api.scriptSnapshot)"
              >重新生成剧本</el-button>
              <span v-if="api.paceText('script', api.scriptSnapshot.id)" class="cartoon-pace">{{ api.paceText('script', api.scriptSnapshot.id) }}</span>
              <el-button
                type="primary"
                :disabled="!canMake() || api.outlineBusy(api.scriptSnapshot.id) || !(api.scriptSnapshot.script_data?.scenes || []).length"
                :loading="api.outlineBusy(api.scriptSnapshot.id)"
                @click="api.generateShotOutline(api.scriptSnapshot)"
              >拆分分镜</el-button>
              <span v-if="api.paceText('outline', api.scriptSnapshot.id)" class="cartoon-pace">{{ api.paceText('outline', api.scriptSnapshot.id) }}</span>
              <el-button
                type="danger"
                plain
                :disabled="!canMake() || !api.scriptShotTotal"
                @click="api.clearScriptShots(api.scriptSnapshot)"
              >一键清除分镜</el-button>
            </div>
            <el-tabs v-if="api.activeScriptData" v-model="api.scriptTab" class="cartoon-script-tabs">
              <el-tab-pane label="概览" name="overview">
                <div class="cartoon-board__head cartoon-script__edithead">
                  <h4>概要</h4>
                  <el-button :disabled="!canMake()" @click="api.openScriptEdit">编辑</el-button>
                </div>
                <p v-if="api.activeScriptData.logline" class="cartoon-script__note">{{ api.activeScriptData.logline }}</p>
                <CartoonMarkdown :source="api.activeScriptData.summary || ''" empty-text="还没有概要" />
                <div class="cartoon-board__head">
                  <el-button :disabled="!canMake()" @click="api.openRoster('character')">新增人物</el-button>
                  <el-button :disabled="!canMake()" @click="api.openRoster('scene')">新增场景</el-button>
                  <el-button type="primary" plain :disabled="!canMake() || !api.missingRoster.length" @click="api.ensureRosterAssets">补齐缺少的资产</el-button>
                </div>
                <h4>人物</h4>
                <el-empty v-if="!(api.activeScriptData.characters || []).length" description="还没有人物" />
                <ul v-else class="cartoon-script__list">
                  <li v-for="(person, index) in api.activeScriptData.characters" :key="`${person.name}-${index}`">
                    <div>
                      <strong>{{ person.name }}</strong> — {{ person.look }}
                      <span v-if="!api.namedAsset('character', person.name)" class="cartoon-missing">缺少角色资产</span>
                    </div>
                    <p class="cartoon-script__note">{{ api.chapterNote('character', person) }}</p>
                  </li>
                </ul>
                <h4>所在场景</h4>
                <el-empty v-if="!api.scriptPlaces.length" description="还没有场景" />
                <ul v-else class="cartoon-script__list">
                  <li v-for="(place, index) in api.scriptPlaces" :key="`${place.name}-${index}`">
                    <div>
                      <strong>{{ place.name }}</strong>
                      <span v-if="place.note"> — {{ place.note }}</span>
                      <span v-if="!api.namedAsset('scene', place.name)" class="cartoon-missing">缺少场景资产</span>
                    </div>
                    <p class="cartoon-script__note">{{ api.chapterNote('scene', place) }}</p>
                  </li>
                </ul>
              </el-tab-pane>
              <el-tab-pane label="剧本详情" name="script">
                <CartoonMarkdown prose :source="api.activeScriptData.script_text || ''" empty-text="还没有剧本正文。点生成剧本后，这里显示按小说改好的剧本。" />
              </el-tab-pane>
              <el-tab-pane label="原文" name="source">
                <CartoonMarkdown prose :source="api.scriptSnapshot.body || ''" empty-text="还没有正文" />
              </el-tab-pane>
              <el-tab-pane :label="`场次（${(api.activeScriptData.scenes || []).length}）`" name="scenes">
                <el-empty v-if="!(api.activeScriptData.scenes || []).length" description="还没有场次" />
                <div
                  v-for="(scene, index) in (api.activeScriptData.scenes || [])"
                  :key="`${scene.title}-${index}`"
                  class="cartoon-script__scene"
                  :class="{ 'is-wardrobe': api.showWardrobe }"
                >
                  <div>
                    <strong>{{ index + 1 }}. {{ scene.title || '未命名场次' }}</strong>
                    <span v-if="scene.purpose" class="cartoon-script__note">{{ scene.purpose }}</span>
                    <p v-if="scene.source_start" class="cartoon-script__note">起：{{ scene.source_start }}</p>
                    <p v-if="scene.wardrobe" class="cartoon-script__note">服装：{{ scene.wardrobe }}</p>
                    <CartoonMarkdown :source="scene.summary || ''" />
                  </div>
                  <aside v-if="api.showWardrobe" class="cartoon-script__wardrobe">
                    <span>服装状态</span>
                    <p>{{ scene.wardrobe || '这一场还没有服装状态' }}</p>
                  </aside>
                </div>
              </el-tab-pane>
              <el-tab-pane :label="`分镜表（${api.scriptShotTotal}）`" name="shots">
                <div v-if="api.coverageNotices.length" class="cartoon-coverage">
                  <el-tag
                    v-for="(note, index) in api.coverageNotices"
                    :key="`${note.title}-${index}`"
                    type="warning"
                    class="cartoon-coverage__tag"
                    @click="api.openCoverage(note)"
                  >{{ note.label || note.title }}</el-tag>
                </div>
                <p class="cartoon-module__hint">与「镜头」页同一批数据。按情节分场，一场里的连续动作可以拆成十几条镜头。同一场只有第一镜是新的首帧，后面的镜头用上一镜尾帧。场次列用来确认这些镜头属于第几场。</p>
                <el-empty v-if="!api.scriptShotLoading && !api.scriptShotTotal" description="还没有分镜，请先点「拆分分镜」" />
                <el-table v-else v-loading="scriptShotLoading" class="cartoon-shot-table" :data="api.scriptShotRows" style="margin-top: 8px" row-key="id">
              <el-table-column label="镜头ID" width="168" fixed="left">
                <template #default="{ row }">
                  <span>{{ row.shot_code || row.id }}</span>
                  <el-button link type="primary" :disabled="!canMake()" @click.stop="api.openShotMove(row)">排序</el-button>
                </template>
              </el-table-column>
              <el-table-column label="场次" width="200">
                <template #default="{ row }">{{ api.sceneCell(row, api.activeScriptData) }}</template>
              </el-table-column>
              <el-table-column label="功能" min-width="220">
                <template #default="{ row }">
                  <div v-if="api.scenePurposes(row, api.activeScriptData).length" class="cartoon-purpose-tags">
                    <el-tag v-for="tag in api.scenePurposes(row, api.activeScriptData)" :key="tag" size="small">{{ tag }}</el-tag>
                  </div>
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column label="时长(秒)" width="110">
                <template #default="{ row }">{{ api.shotDurationLabel(row) }}</template>
              </el-table-column>
              <el-table-column label="主景别" width="180">
                <template #default="{ row }">{{ api.shotSizeText(row) }}</template>
              </el-table-column>
              <el-table-column label="主运镜" width="180">
                <template #default="{ row }">{{ api.cameraMoveText(row) }}</template>
              </el-table-column>
              <el-table-column label="涵盖的剧本内容" width="420">
                <template #default="{ row }"><ClampText title="涵盖的剧本内容" :text="row.description || ''" /></template>
              </el-table-column>
              <el-table-column label="对白" width="280">
                <template #default="{ row }"><ClampText title="对白" :text="row.dialogue || ''" /></template>
              </el-table-column>
              <el-table-column label="原文" width="280">
                <template #default="{ row }"><ClampText title="原文" :text="row.source_excerpt || ''" /></template>
              </el-table-column>
              <el-table-column v-if="api.showWardrobe" label="服装状态" width="280">
                <template #default="{ row }"><ClampText title="服装状态" :text="row.wardrobe_state || ''" /></template>
              </el-table-column>
              <el-table-column label="上镜尾帧" width="120">
                <template #default="{ row }">
                  <img v-if="row.first_frame_path" class="cartoon-frame-thumb" :style="api.frameBox(row, 'auto')" :src="api.frameSrc(row, 'auto')" alt="" />
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column label="指定首帧" width="120">
                <template #default="{ row }">
                  <img v-if="row.manual_frame_path" class="cartoon-frame-thumb" :style="api.frameBox(row, 'manual')" :src="api.frameSrc(row, 'manual')" alt="" />
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column label="提示词模型" width="240">
                <template #default="{ row }">
                  <div class="cartoon-prompt-models">
                    <p>视频 {{ api.promptModelText(row, 'positive_model') }}</p>
                    <p>首帧 {{ api.promptModelText(row, 'frame_start_model') }}</p>
                    <p>尾帧 {{ api.promptModelText(row, 'frame_end_model') }}</p>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="300" fixed="right" class-name="cartoon-ops-cell">
                <template #default="{ row }">
                  <el-button
                    link
                    type="primary"
                    :disabled="!canMake() || api.promptBusy(row.id) || row.disabled"
                    @click="api.expandOutlineRow(row)"
                  >生成分镜提示词</el-button>
                  <el-button link type="danger" :disabled="!canMake() || row.disabled" @click="api.removeShot(row)">删除</el-button>
                </template>
              </el-table-column>
                </el-table>
                <el-pagination
                  v-if="api.scriptShotTotal"
                  v-model:current-page="api.scriptPage"
                  v-model:page-size="api.scriptPageSize"
                  class="cartoon-pager"
                  :page-sizes="PAGE_SIZES"
                  :total="api.scriptShotTotal"
                  :layout="PAGER_LAYOUT"
                  @current-change="api.changeScriptShotPage"
                  @size-change="api.changeScriptShotSize"
                />
              </el-tab-pane>
            </el-tabs>
            <p v-else class="cartoon-module__hint">还没有剧本，请先生成剧本。</p>
          </template>
        </div>
      </div>
    </section>
</template>
