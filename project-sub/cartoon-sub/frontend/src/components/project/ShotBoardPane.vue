<script setup>
import { inject } from 'vue';
import { Delete, Plus, ZoomIn } from '@element-plus/icons-vue';
import { canMake } from '../../lib/appAccess.js';
import { framePromptText } from '../../lib/framePrompt.js';
import { PAGE_SIZES, PAGER_LAYOUT } from '../../lib/pager.js';
import ClampText from '../ClampText.vue';
const api = inject('cartoonProjectDetail');
</script>

<template>
<section v-show="api.step === 4" class="cartoon-module cartoon-shot-page">
      <div class="cartoon-shot-head">
        <h3 class="cartoon-module__title">镜头</h3>
        <div class="cartoon-shot-head__side">
          <el-button type="primary" :disabled="!canMake() || !api.selectedBoard || api.autoRunning || api.promptBatchLive || api.runMark.videoLive" @click="api.openShotCreate">新增</el-button>
        </div>
      </div>
      <p class="form-callout">先在左侧选一条快照，再点右上角新增。表单在抽屉里，打开时会清空。汇总各快照已写入的剧情段（每段 5—15 秒，按剧情需要取），不从剧本页自动跳转过来。</p>
      <el-tabs v-model="api.shotTab" class="cartoon-shot-tabs">
      <el-tab-pane label="镜头表" name="table">
      <div class="cartoon-board" v-loading="api.boardShotLoading">
        <aside class="cartoon-board__snaps">
          <p class="cartoon-board__label">章节快照</p>
          <el-empty v-if="!api.boardItems.length" description="还没有快照" />
          <div
            v-for="item in api.boardItems"
            :key="item.key"
            class="cartoon-board__snap"
            :class="{ 'is-active': item.key === api.selectedImportKey }"
            role="button"
            tabindex="0"
            @click="api.openBoardCard(item.key)"
            @keydown.enter="api.openBoardCard(item.key)"
          >
            <span class="cartoon-board__snap-title">{{ item.title }}</span>
            <el-tag v-if="item.deleted" type="danger" size="small">已删除</el-tag>
            <el-tag v-else-if="item.removed" type="warning" size="small">上游已移除</el-tag>
            <span class="cartoon-board__snap-count">{{ item.count }} 镜</span>
            <el-button
              v-if="item.raw && api.hasScript(item.raw)"
              link
              type="primary"
              @click.stop="api.openScriptPage(item.raw)"
            >查看剧本</el-button>
            <el-button
              v-if="item.deleted || item.importId == null"
              link
              type="danger"
              :disabled="!canMake()"
              @click.stop="api.removeShotGroup(item)"
            >删除</el-button>
          </div>
        </aside>
        <div class="cartoon-board__main">
          <p v-if="!api.selectedBoard" class="form-callout">先在左侧选择一条章节快照。</p>
          <div v-if="api.selectedBoard" class="cartoon-entry-actions">
            <el-button-group>
              <el-button @click="api.openPromptAuto('prompt')">生成分镜提示词</el-button>
              <el-button :disabled="!api.selectedBoard?.importId" @click="api.openPromptFails()">查看失败原因</el-button>
              <el-button @click="api.resetAuto('prompt')">重置</el-button>
            </el-button-group>
            <el-button-group>
              <el-button @click="api.openVideoAuto">自动生成视频</el-button>
              <el-button @click="api.openVideoReset">重置</el-button>
            </el-button-group>
            <el-button-group>
              <el-button type="primary" plain @click="api.openPromptAuto('all')">全自动执行</el-button>
              <el-button type="primary" plain @click="api.openAllReset">重置</el-button>
            </el-button-group>
            <el-button type="primary" plain :disabled="!api.selectedBoard" @click="api.openDirector">导演台</el-button>
          </div>
          <p v-if="api.selectedBoard && api.lastPromptSummary" class="cartoon-module__hint cartoon-prompt-summary">
            上次提示词：成功 {{ api.lastPromptSummary.succeeded }}，失败 {{ api.lastPromptSummary.failed }}，跳过 {{ api.lastPromptSummary.skipped }}
            <el-button v-if="api.lastPromptSummary.failed" link type="primary" @click="api.openPromptFails(true)">查看失败原因</el-button>
          </p>
          <p v-if="api.selectedBoard" class="form-callout">自动生成视频、全自动和对应重置都按每个镜头已经挂上的生视频工作流提交，不另选，也不改镜头上的工作流。重置只是这一轮视频从 0 条重新计。次数大于 1 时，先让全部镜头各生成一条，这一轮走完再开始下一条。停用的镜头不参与全流程、自动和全自动，提示词、首尾帧和视频都会跳过。已经生成的上镜尾帧仍给下一镜使用，只有这份尾帧不在时才按首帧提示词补首帧。任务开始后再改镜头工作流，不会影响这一轮。首帧先用指定首帧，没有再用上镜尾帧，都没有才按首尾帧工作流生成。尾帧先用指定尾帧；没有指定尾帧时，勾选尾帧才生成并交给下一镜，不勾选则截取成片最后一帧交给下一镜。</p>
          <el-table v-if="api.selectedBoard" class="cartoon-shot-table" :data="api.boardPageRows" style="margin-top: 12px" @selection-change="api.onDirectorPick">
            <el-table-column type="selection" width="42" fixed="left" />
            <el-table-column label="镜头ID" width="168" fixed="left">
              <template #default="{ row }">
                <span>{{ row.shot_code || row.id }}</span>
                <el-button link type="primary" :disabled="!canMake()" @click.stop="api.openShotMove(row)">排序</el-button>
              </template>
            </el-table-column>
            <el-table-column label="场次" width="200" fixed="left">
              <template #default="{ row }">{{ api.sceneCell(row, api.boardScript) }}</template>
            </el-table-column>
            <el-table-column label="时长" width="90" fixed="left">
              <template #default="{ row }">{{ api.shotDurationLabel(row, true) }}</template>
            </el-table-column>
            <el-table-column label="主景别" width="180">
              <template #default="{ row }">{{ api.shotSizeText(row) }}</template>
            </el-table-column>
            <el-table-column label="运镜" width="180">
              <template #default="{ row }">{{ api.cameraMoveText(row) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="140">
              <template #default="{ row }">
                <el-tag v-if="row.upstream_stale" size="small" type="warning">上游已变</el-tag>
                <el-tag v-if="api.hasOverride(row, 'dialogue')" size="small">台词已改</el-tag>
                <span v-if="!row.upstream_stale && !api.hasOverride(row, 'dialogue')">—</span>
              </template>
            </el-table-column>
            <el-table-column label="剧本信息" width="360">
              <template #default="{ row }"><ClampText title="剧本信息" :text="row.description || ''" /></template>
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
                <button
                  v-if="row.carry_frames?.length"
                  type="button"
                  class="cartoon-carry__item"
                  @click="api.openCarry(row, row.carry_frames[0].index)"
                >
                  <img :src="api.carrySrc(row, row.carry_frames[0])" :style="api.carryBox(row.carry_frames[0])" alt="" />
                </button>
                <el-image
                  v-else-if="row.first_frame_path"
                  class="cartoon-frame-thumb"
                  :style="api.frameBox(row, 'auto')"
                  :src="api.frameSrc(row, 'auto')"
                  fit="contain"
                  :preview-src-list="[api.frameSrc(row, 'auto')]"
                  preview-teleported
                  hide-on-click-modal
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="指定首帧" width="120">
              <template #default="{ row }">
                <el-image
                  v-if="row.manual_frame_path"
                  class="cartoon-frame-thumb"
                  :style="api.frameBox(row, 'manual')"
                  :src="api.frameSrc(row, 'manual')"
                  fit="contain"
                  :preview-src-list="[api.frameSrc(row, 'manual')]"
                  preview-teleported
                  hide-on-click-modal
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="指定尾帧" width="120">
              <template #default="{ row }">
                <el-image
                  v-if="row.end_frame_mtime"
                  class="cartoon-frame-thumb"
                  :style="api.frameBox(row, 'end')"
                  :src="api.frameEndSrc(row)"
                  fit="contain"
                  :preview-src-list="[api.frameEndSrc(row)]"
                  preview-teleported
                  hide-on-click-modal
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="视频提示词" width="520">
              <template #default="{ row }"><ClampText title="视频提示词" :text="row.prompt?.positive_zh || ''" /></template>
            </el-table-column>
            <el-table-column label="首尾帧提示词" width="420">
              <template #default="{ row }"><ClampText title="首尾帧提示词" :text="framePromptText(row.prompt)" /></template>
            </el-table-column>
            <el-table-column label="负向提示词" width="360">
              <template #default="{ row }"><ClampText title="负向提示词" :text="row.prompt?.negative_zh || ''" /></template>
            </el-table-column>
            <el-table-column label="关联资产" width="320">
              <template #default="{ row }">
                <div v-if="api.linkedAssetMarks(row).length" class="cartoon-asset-marks">
                  <span
                    v-for="item in api.linkedAssetMarks(row)"
                    :key="`${item.asset_id || 'x'}-${item.name}`"
                    class="cartoon-asset-mark is-have"
                  >{{ item.name }}</span>
                </div>
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="停用" width="132" fixed="right">
              <template #default="{ row }">
                <el-switch
                  :model-value="!row.disabled"
                  inline-prompt
                  active-text="启用"
                  inactive-text="停用"
                  :loading="api.shotSwitchingId === row.id"
                  :disabled="!canMake() || api.autoRunning || api.promptBatchLive || api.runMark.videoLive || api.shotSwitchingId === row.id"
                  @change="value => api.toggleShotEnabled(row, value)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="340" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" :disabled="!canMake() || row.disabled" @click.stop="api.openPromote(row)">提升台词</el-button>
                <el-button link type="primary" @click.stop="api.openShotDrawer(row, 'detail')">查看</el-button>
                <el-button-group>
                  <el-button link type="primary" :disabled="!canMake() || row.disabled" @click.stop="api.openShotDrawer(row, 'edit')">编辑</el-button>
                  <el-button link type="primary" :disabled="!canMake() || row.disabled" @click.stop="api.openShotDrawer(row, 'frames')">首尾帧</el-button>
                </el-button-group>
                <el-button link type="danger" :disabled="!canMake() || row.disabled" @click.stop="api.removeShot(row)">删除</el-button>
              </template>
            </el-table-column>
            </el-table>
            <el-pagination
              v-if="api.selectedBoard && api.boardShotTotal"
              v-model:current-page="api.boardPage"
              v-model:page-size="api.boardPageSize"
              class="cartoon-pager"
              :page-sizes="PAGE_SIZES"
              :total="api.boardShotTotal"
              :layout="PAGER_LAYOUT"
              @current-change="api.changeBoardPage"
              @size-change="api.changeBoardSize"
            />
            <div v-if="api.selectedBoard" class="cartoon-entry-actions" style="margin-top: 12px">
              <el-button type="primary" plain :disabled="!canMake() || !api.boardShotTotal" @click="api.openAssetAdjust">关联资产调整</el-button>
            </div>
        </div>
      </div>
      </el-tab-pane>
      <el-tab-pane label="首尾帧" name="frames">
        <div class="cartoon-frame-board-pane" v-loading="api.framePaneLoading">
          <div class="cartoon-frame-board-bar">
            <el-button type="primary" :disabled="!canMake() || !api.selectedBoard || !api.boardShots.length" @click="api.openFrameBoard">一键生成</el-button>
            <el-button :disabled="!canMake() || !api.selectedBoard || !api.boardShots.length" :loading="api.frameBoardConfirming" @click="api.confirmFrameBoard">确认</el-button>
            <p class="form-callout">每张卡片是一条镜头的首帧和尾帧。编辑打开首尾帧抽屉，保存提示词、工作流、分辨率和这一侧勾选的 RefMod 图。首帧、尾帧按保存的内容只生成这一侧，写到本次首帧或本次尾帧。取上镜尾帧只改这一张卡片的首帧，用上一镜在这一页上的本次尾帧，没有本次尾帧时再用上一镜的指定尾帧。确认后才写成对应镜头的指定首帧和指定尾帧。这一镜自己的本次首帧、本次尾帧可以预览和删除；这一格没有图时才能上传。</p>
          </div>
          <p v-if="!api.selectedBoard" class="form-callout">先在镜头表左侧选择一条章节快照。</p>
          <el-empty v-else-if="!api.frameTotal && !api.framePaneLoading" description="这条快照还没有镜头" />
          <div v-else class="cartoon-frame-board">
            <article v-for="row in api.framePageRows" :key="row.id" class="cartoon-frame-card">
              <header class="cartoon-frame-card__head">
                <span class="cartoon-frame-card__code">{{ row.shot_code || row.id }}</span>
                <el-button-group>
                  <el-button size="small" :disabled="!canMake() || row.disabled" @click="api.openShotDrawer(row, 'frames')">编辑</el-button>
                  <el-button size="small" :disabled="!canMake() || row.disabled || !api.hasCarryStart(row)" @click="api.takeCarryFrame(row)">取上镜尾帧</el-button>
                  <el-button size="small" :disabled="!canMake() || row.disabled" :loading="api.sideBusy(row, 'start')" @click="api.generateBoardSide(row, 'start')">首帧</el-button>
                  <el-button size="small" :disabled="!canMake() || row.disabled" :loading="api.sideBusy(row, 'end')" @click="api.generateBoardSide(row, 'end')">尾帧</el-button>
                </el-button-group>
              </header>
              <div class="cartoon-frame-card__pair">
                <figure class="cartoon-frame-card__shot">
                  <div v-if="api.boardOwnSrc(row, 'start')" class="el-upload-list el-upload-list--picture-card cartoon-frame-card__file">
                    <div class="el-upload-list__item is-success">
                      <img class="el-upload-list__item-thumbnail" :src="api.boardOwnSrc(row, 'start')" alt="" />
                      <span class="el-upload-list__item-actions">
                        <span class="el-upload-list__item-preview" title="预览" @click="api.previewBoardFrame(api.boardOwnSrc(row, 'start'))">
                          <el-icon><ZoomIn /></el-icon>
                        </span>
                        <span
                          v-if="canMake() && !row.disabled && !api.sideBusy(row, 'start')"
                          class="el-upload-list__item-delete"
                          title="删除"
                          @click="api.removeBoardFrame(row, 'start')"
                        >
                          <el-icon><Delete /></el-icon>
                        </span>
                      </span>
                    </div>
                  </div>
                  <el-image
                    v-else-if="api.shownBoardStart(row).src"
                    :src="api.shownBoardStart(row).src"
                    fit="contain"
                    :preview-src-list="[api.shownBoardStart(row).src]"
                    preview-teleported
                    hide-on-click-modal
                  />
                  <el-upload
                    v-else
                    class="cartoon-frame-card__upload"
                    list-type="picture-card"
                    :show-file-list="false"
                    :auto-upload="false"
                    accept="image/png,image/jpeg,image/webp"
                    :disabled="!canMake() || row.disabled || api.sideBusy(row, 'start')"
                    :on-change="file => api.uploadBoardFrame(row, 'start', file)"
                  >
                    <el-icon><Plus /></el-icon>
                  </el-upload>
                  <figcaption>{{ api.shownBoardStart(row).label }}</figcaption>
                </figure>
                <figure class="cartoon-frame-card__shot">
                  <div v-if="api.boardOwnSrc(row, 'end')" class="el-upload-list el-upload-list--picture-card cartoon-frame-card__file">
                    <div class="el-upload-list__item is-success">
                      <img class="el-upload-list__item-thumbnail" :src="api.boardOwnSrc(row, 'end')" alt="" />
                      <span class="el-upload-list__item-actions">
                        <span class="el-upload-list__item-preview" title="预览" @click="api.previewBoardFrame(api.boardOwnSrc(row, 'end'))">
                          <el-icon><ZoomIn /></el-icon>
                        </span>
                        <span
                          v-if="canMake() && !row.disabled && !api.sideBusy(row, 'end')"
                          class="el-upload-list__item-delete"
                          title="删除"
                          @click="api.removeBoardFrame(row, 'end')"
                        >
                          <el-icon><Delete /></el-icon>
                        </span>
                      </span>
                    </div>
                  </div>
                  <el-image
                    v-else-if="api.shownBoardEnd(row).src"
                    :src="api.shownBoardEnd(row).src"
                    fit="contain"
                    :preview-src-list="[api.shownBoardEnd(row).src]"
                    preview-teleported
                    hide-on-click-modal
                  />
                  <el-upload
                    v-else
                    class="cartoon-frame-card__upload"
                    list-type="picture-card"
                    :show-file-list="false"
                    :auto-upload="false"
                    accept="image/png,image/jpeg,image/webp"
                    :disabled="!canMake() || row.disabled || api.sideBusy(row, 'end')"
                    :on-change="file => api.uploadBoardFrame(row, 'end', file)"
                  >
                    <el-icon><Plus /></el-icon>
                  </el-upload>
                  <figcaption>{{ api.shownBoardEnd(row).label }}</figcaption>
                </figure>
              </div>
            </article>
          </div>
          <el-pagination
            v-if="api.selectedBoard && api.frameTotal"
            v-model:current-page="api.framePage"
            v-model:page-size="api.framePageSize"
            class="cartoon-pager"
            :page-sizes="PAGE_SIZES"
            :total="api.frameTotal"
            :layout="PAGER_LAYOUT"
            @current-change="api.changeFramePage"
            @size-change="api.changeFrameSize"
          />
          <el-image-viewer
            v-if="api.boardPreviewUrl"
            :url-list="[api.boardPreviewUrl]"
            teleported
            hide-on-click-modal
            @close="api.boardPreviewUrl = ''"
          />
        </div>
      </el-tab-pane>
      <el-tab-pane label="执行记录" name="log">
        <div v-loading="api.recordPaneLoading">
        <el-empty v-if="!api.recordRows.length && !api.recordPaneLoading" description="还没有执行记录" />
        <template v-else-if="api.recordRows.length">
          <el-table :data="api.recordPageRows">
            <el-table-column label="时间" width="188" prop="at" fixed="left" />
            <el-table-column label="镜头" width="120" prop="shotCode" />
            <el-table-column label="执行内容" width="140" prop="action" />
            <el-table-column label="结果" width="100">
              <template #default="{ row }">
                <el-tag :type="api.recordTag(row.result)" size="small">{{ row.result }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="反馈">
              <template #default="{ row }"><ClampText title="反馈" :text="row.reason || ''" /></template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-model:current-page="api.recordPage"
            v-model:page-size="api.recordPageSize"
            class="cartoon-pager"
            :page-sizes="PAGE_SIZES"
            :total="api.recordRows.length"
            :layout="PAGER_LAYOUT"
            @size-change="api.recordPage = 1"
          />
        </template>
        </div>
      </el-tab-pane>
      </el-tabs>
    </section>
</template>
