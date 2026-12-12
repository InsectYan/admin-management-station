import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { collapseFrameStyle, referenceUseLine, withReferenceUse } from '../../lib/framePrompt.js';

export function installShotGeneratePart3(box) {
  const { savingAssets, shotId, frameWorkflowId, frameStartText, frameEndText, imageWorkflowId, projectStyle, slots, frameRefPicks, imageFrame, packOf, frameAssetIds, frameWidth, frameHeight, frameAssetTouched, frameUsedAssets, packFileUrl, frameWorkflow, framePrompt, projectAssets, cardFact, pictureLock, stageLineText, imageWorkflows, frameEditWorkflows, frameTextWorkflows, shot, frameH3, frameSizeOptions, frameSeedField, frameSeed, generating, frameJobTarget, jobKind, frameResults, jobLive, publishRunning, jobPercent, jobMax, jobNote, projectKey, promptText, negativeText, stagePayload, adoptFrameOutput, beginPoll, isStop, formTab, workflowId, needsRefmod, picturePlan, files, media, activePrompt, durationSec, shotSizes, cameraMoves, rollSeed, submitKind, mentionedAssets, assetIds, selected, audioSlots, voicePicks, refmodFilesPayload, faceRefine, pickDefault, resetFiles, contracts, videoWorkflowId, readOnly, assetKey, scheduleAssetSave, syncFrameAssets, visualAssets, ensureList, load, stopPoll, emit } = box;
  async function saveFrame() {
    savingAssets.value = true;
    try {
      await request(`/shots/${shotId.value}`, {
        method: 'put',
        data: {
          ...(frameWorkflowId.value ? { image_workflow_id: frameWorkflowId.value } : {}),
          frame_start_zh: frameStartText.value,
          frame_end_zh: frameEndText.value,
          frame_form: frameFormPayload(),
        },
      });
      if (frameWorkflowId.value) imageWorkflowId.value = frameWorkflowId.value;
      ElMessage.success('已保存');
      emit('saved');
    } catch (err) {
      ElMessage.error(err.message || '没有保存');
    } finally {
      savingAssets.value = false;
    }
  }
  function frameLead(text) {
    const label = String(projectStyle.value?.label || '').trim();
    const prompt = String(projectStyle.value?.prompt || '').trim();
    const lines = [];
    if (label && !text.includes(label)) lines.push(`画面风格：${label}`);
    if (prompt && !text.includes(prompt)) lines.push(prompt);
    return lines.join('\n');
  }
  function frameRefCap(workflow) {
    const slots = (workflow?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
    if (!slots.length) return 0;
    const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
    if (expanded) return Number(expanded.limit);
    return slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
  }
  function frameAssetLabel(asset) {
    const kind = asset.kind === 'scene' ? '场景' : (asset.kind === 'prop' ? '道具' : '人物');
    return `${kind}「${asset.name}」`;
  }
  function framePickedNames(side, assetId, pack) {
    const bag = frameRefPicks[side] || {};
    const key = String(assetId);
    if (!Object.prototype.hasOwnProperty.call(bag, key)) return (pack?.images || []).slice();
    const allow = new Set(bag[key]);
    return (pack?.images || []).filter(name => allow.has(name));
  }
  function setFrameRefPick(assetId, name, checked) {
    const side = imageFrame.value === 'end' ? 'end' : 'start';
    const pack = packOf(assetId);
    const names = pack?.images || [];
    const next = new Set(framePickedNames(side, assetId, pack));
    if (checked) next.add(name);
    else next.delete(name);
    frameRefPicks[side] = {
      ...frameRefPicks[side],
      [String(assetId)]: names.filter(item => next.has(item)),
    };
  }
  function frameSideRefPayload(side) {
    const out = {};
    (frameAssetIds[side] || []).forEach(id => {
      const key = String(id);
      if (!Object.prototype.hasOwnProperty.call(frameRefPicks[side] || {}, key)) return;
      const pack = packOf(id);
      if (!pack?.images?.length) return;
      out[id] = framePickedNames(side, id, pack);
    });
    return out;
  }
  function frameFormPayload() {
    return {
      width: Number(frameWidth.value) || 0,
      height: Number(frameHeight.value) || 0,
      start_assets: frameAssetIds.start.slice(),
      end_assets: frameAssetIds.end.slice(),
      start_refmods: frameSideRefPayload('start'),
      end_refmods: frameSideRefPayload('end'),
    };
  }
  function applyFrameForm(raw) {
    const form = raw && typeof raw === 'object' ? raw : {};
    [ 'start', 'end' ].forEach(side => {
      const assets = form[`${side}_assets`];
      if (Array.isArray(assets)) {
        frameAssetIds[side] = assets.map(id => Number(id)).filter(id => id > 0);
        frameAssetTouched[side] = true;
      }
      const bag = form[`${side}_refmods`];
      const next = {};
      if (bag && typeof bag === 'object') {
        Object.entries(bag).forEach(([ id, names ]) => {
          if (Array.isArray(names)) next[String(id)] = names.map(name => String(name));
        });
      }
      frameRefPicks[side] = next;
    });
    box.restoreFrameSize = Number(form.width) > 0 && Number(form.height) > 0
      ? { width: Number(form.width), height: Number(form.height) }
      : null;
  }
  const frameRefmodChoices = computed(() => {
    const side = imageFrame.value === 'end' ? 'end' : 'start';
    return frameUsedAssets.value.map(asset => {
      const pack = packOf(asset.id);
      if (!pack?.images?.length) return null;
      const picked = new Set(framePickedNames(side, asset.id, pack));
      return {
        id: asset.id,
        name: asset.name,
        kind: asset.kind,
        images: pack.images.map(name => ({
          name,
          note: pack.notes?.[name] || '',
          url: packFileUrl(pack, name),
          checked: picked.has(name),
        })),
      };
    }).filter(Boolean);
  });
  function frameRefsFor(workflow) {
    if (!String(workflow?.name || '').includes('图生图')) return [];
    const cap = frameRefCap(workflow);
    if (!cap) return [];
    const rows = [];
    frameRefmodChoices.value.forEach(item => {
      item.images.filter(image => image.checked).forEach(image => {
        if (rows.length >= cap) return;
        const kind = item.kind === 'scene' ? '场景' : (item.kind === 'prop' ? '道具' : '人物');
        rows.push({
          id: `${item.id}-${image.name}`,
          label: `${kind}「${item.name}」`,
          url: image.url,
        });
      });
    });
    return rows;
  }
  const frameRefAssets = computed(() => frameRefsFor(frameWorkflow.value));
  const frameRefCapText = computed(() => {
    const cap = frameRefCap(frameWorkflow.value);
    if (!cap) return '';
    const ready = frameRefmodChoices.value.reduce((sum, item) => sum + item.images.filter(image => image.checked).length, 0);
    if (ready > cap) return `这一条最多 ${cap} 张，多出来的不会送。`;
    return `这一条最多 ${cap} 张。没有勾选的 RefMod 图不会送。`;
  });
  const frameSubmitPreview = computed(() => {
    const text = String(framePrompt.value || '').trim();
    const entries = frameRefAssets.value.map(item => {
      const matched = String(item.label || '').match(/^(人物|角色|场景|道具)「([^」]+)」/);
      if (!matched) return null;
      const asset = projectAssets.value.find(row => row.name === matched[2] && (
        matched[1] === '场景' ? row.kind === 'scene' : (matched[1] === '道具' ? row.kind === 'prop' : row.kind === 'character')
      ));
      return {
        name: matched[2],
        scene: matched[1] === '场景',
        prop: matched[1] === '道具',
        note: `${matched[1]}「${matched[2]}」设定总图`,
        fact: matched[1] === '人物' || matched[1] === '角色' ? cardFact(asset) : '',
      };
    }).filter(Boolean);
    const lock = pictureLock(entries);
    const joined = [ lock, text, stageLineText.value ].filter(Boolean).join('\n');
    const styled = collapseFrameStyle(joined, projectStyle.value?.label, projectStyle.value?.prompt);
    return withReferenceUse(styled, referenceUseLine(entries));
  });
  function syncFrameSize() {
    const workflow = frameWorkflow.value;
    if (!workflow) return;
    const h3 = /minimax/i.test(String(workflow.name || ''));
    if (h3 && !(Number(workflow.width) > 0) && !(Number(workflow.height) > 0)) {
      frameWidth.value = 0;
      frameHeight.value = 0;
      return;
    }
    if (Number(workflow.width) > 0) frameWidth.value = workflow.width;
    if (Number(workflow.height) > 0) frameHeight.value = workflow.height;
  }
  function ensureFrameWorkflow() {
    if (frameWorkflowId.value && imageWorkflows.value.some(item => item.id === frameWorkflowId.value)) {
      syncFrameSize();
      return;
    }
    const found = frameEditWorkflows.value[0] || frameTextWorkflows.value[0] || null;
    box.echoing = true;
    frameWorkflowId.value = found ? found.id : null;
    box.echoing = false;
    syncFrameSize();
  }
  async function generateFrame() {
    if (shot.value?.disabled) {
      ElMessage.warning('这一镜已停用');
      return;
    }
    if (!frameWorkflowId.value) {
      ElMessage.error('请选择工作流');
      return;
    }
    const text = String(framePrompt.value || '').trim();
    if (!text) {
      ElMessage.warning(imageFrame.value === 'end' ? '请填写尾帧提示词' : '请填写首帧提示词');
      return;
    }
    const width = Number(frameWidth.value);
    const height = Number(frameHeight.value);
    const h3Size = frameH3.value && frameSizeOptions.value.some(item => item.width === width && item.height === height);
    const sizeOk = h3Size || [ width, height ].every(value => Number.isInteger(value) && value >= 64 && value <= 2048 && value % 32 === 0);
    if (!sizeOk) {
      ElMessage.warning(frameH3.value ? '请选择分辨率' : '宽高需要是 64 到 2048 之间的 32 倍数');
      return;
    }
    const nextSeed = frameSeedField.value?.takeSeed?.() ?? frameSeed.value;
    if (!Number.isSafeInteger(Number(nextSeed)) || Number(nextSeed) < 0) {
      ElMessage.warning('请填写种子');
      return;
    }
    const target = imageFrame.value === 'end' ? 'end' : 'start';
    box.haltQuiet = false;
    box.generateAbort = new AbortController();
    generating.value = true;
    frameJobTarget.value = target;
    jobKind.value = 'image';
    frameResults[target] = null;
    jobLive.value = true;
    publishRunning(true);
    jobPercent.value = 0;
    jobMax.value = 0;
    jobNote.value = '排队';
    const id = projectKey();
    if (!id) {
      generating.value = false;
      frameJobTarget.value = '';
      jobLive.value = false;
      publishRunning(false);
      ElMessage.error('项目编号丢了');
      return;
    }
    try {
      const task = await request(`/projects/${id}/shots/${shotId.value}/generate?kind=image`, {
        method: 'post',
        signal: box.generateAbort.signal,
        data: {
          positive_zh: promptText.value,
          frame_start_zh: frameStartText.value,
          frame_end_zh: frameEndText.value,
          frame_target: imageFrame.value,
          negative_zh: negativeText.value,
          workflow_id: frameWorkflowId.value,
          reference_asset_ids: (frameAssetIds[target] || []).slice(),
          refmod_files: frameSideRefPayload(target),
          width,
          height,
          seed: Number(nextSeed),
          lead_zh: frameLead(text),
          stage_notes: stagePayload(),
        },
      });
      if (task.status === 'cancelled') {
        frameJobTarget.value = '';
        jobLive.value = false;
        jobNote.value = '已停止';
        publishRunning(false);
        if (!box.haltQuiet) ElMessage.info(task.error_message || '已停止');
      } else if (task.status === 'failed') {
        frameJobTarget.value = '';
        jobLive.value = false;
        publishRunning(false);
        ElMessage.error(task.error_message || '生成失败');
      } else if (task.status === 'success') {
        frameJobTarget.value = '';
        jobLive.value = false;
        publishRunning(false);
        await adoptFrameOutput(task, target);
        ElMessage.success('生成成功');
        emit('saved');
      }
      if ([ 'queued', 'running', 'saving' ].includes(task.status)) beginPoll(task);
    } catch (err) {
      frameJobTarget.value = '';
      jobLive.value = false;
      publishRunning(false);
      if (!box.haltQuiet && !isStop(err)) ElMessage.error(err.message);
    } finally {
      generating.value = false;
    }
  }
  async function generate() {
    if (shot.value?.disabled) {
      ElMessage.warning('这一镜已停用');
      return;
    }
    if (jobLive.value) return;
    if (formTab.value === 'frames') {
      await generateFrame();
      return;
    }
    if (!workflowId.value) {
      ElMessage.error('请选择工作流');
      return;
    }
    if (needsRefmod.value && !picturePlan.value.some(item => item.count)) {
      ElMessage.error('请选择已经绑了 RefMod 的角色或场景');
      return;
    }
    const missing = slots.value.filter(slot => {
      if (slot.role === 'end') return false;
      if (files[slot.id]?.data_base64) return false;
      if (slot.role === 'start' && (shot.value?.manual_frame_path || shot.value?.first_frame_path)) return false;
      return true;
    });
    if (missing.length) {
      ElMessage.error(`请上传${missing.map(slot => slot.label).join('、')}`);
      return;
    }
    if (media.value === 'video' && !String(promptText.value || '').trim()) {
      ElMessage.warning('请填写视频提示词');
      return;
    }
    if (media.value === 'image' && !String(activePrompt.value || '').trim()) {
      ElMessage.warning(imageFrame.value === 'end' ? '请填写尾帧提示词' : '请填写首帧提示词');
      return;
    }
    if (media.value === 'video' && !(Number(durationSec.value) >= 0.5)) {
      ElMessage.warning('请填写视频时长');
      return;
    }
    if (!shotSizes.value.length) {
      ElMessage.warning('请至少选一个主景别');
      return;
    }
    if (!cameraMoves.value.length) {
      ElMessage.warning('请至少选一个主运镜');
      return;
    }
    const nextSeed = rollSeed();
    box.haltQuiet = false;
    box.generateAbort = new AbortController();
    generating.value = true;
    jobLive.value = true;
    jobKind.value = media.value === 'video' ? 'video' : 'image';
    publishRunning(true);
    jobPercent.value = 0;
    jobMax.value = 0;
    jobNote.value = '排队';
    const id = projectKey();
    if (!id) {
      generating.value = false;
      jobLive.value = false;
      publishRunning(false);
      ElMessage.error('项目编号丢了');
      return;
    }
    try {
      const task = await request(`/projects/${id}/shots/${shotId.value}/generate?kind=${submitKind.value}`, {
        method: 'post',
        signal: box.generateAbort.signal,
        data: {
          positive_zh: promptText.value,
          frame_start_zh: frameStartText.value,
          frame_end_zh: frameEndText.value,
          frame_target: imageFrame.value,
          negative_zh: negativeText.value,
          shot_sizes: shotSizes.value,
          camera_moves: cameraMoves.value,
          images: slots.value.filter(slot => files[slot.id]?.data_base64).map(slot => ({
            slot_id: slot.id,
            filename: files[slot.id].filename,
            data_base64: files[slot.id].data_base64,
          })),
          workflow_id: workflowId.value,
          stage_notes: stagePayload(),
          asset_ids: media.value === 'image' ? mentionedAssets(activePrompt.value).map(item => item.id) : assetIds.value,
          reference_asset_ids: media.value === 'image' ? frameRefsFor(selected.value, mentionedAssets(activePrompt.value)).map(item => item.id) : undefined,
          voice_inserts: audioSlots.value
            .filter(slot => voicePicks[slot.id])
            .map(slot => ({ slot_id: slot.id, asset_id: voicePicks[slot.id] })),
          refmod_files: refmodFilesPayload(),
          duration_sec: media.value === 'video' ? Number(durationSec.value) : undefined,
          face_refine: media.value === 'video' ? faceRefine.value : false,
          seed: nextSeed,
        },
      });
      if (task.status === 'cancelled') {
        jobLive.value = false;
        jobNote.value = '已停止';
        publishRunning(false);
        if (!box.haltQuiet) ElMessage.info(task.error_message || '已停止');
      } else if (task.status === 'failed') {
        jobLive.value = false;
        publishRunning(false);
        ElMessage.error(task.error_message || '生成失败');
      } else if (task.status === 'success') {
        jobLive.value = false;
        publishRunning(false);
        ElMessage.success('生成成功');
      }
      if ([ 'queued', 'running', 'saving' ].includes(task.status)) beginPoll(task);
    } catch (err) {
      jobLive.value = false;
      publishRunning(false);
      if (!box.haltQuiet && !isStop(err)) ElMessage.error(err.message);
    } finally {
      generating.value = false;
    }
  }
  watch(media, () => {
    if (box.echoing) return;
    pickDefault(media.value);
    resetFiles();
  });
  watch(workflowId, (id) => {
    if (!box.echoing && box.rememberWorkflow) {
      const row = (contracts.value.workflows || []).find(item => item.id === id);
      if (row?.media === 'video') videoWorkflowId.value = id;
      if (row?.media === 'image') imageWorkflowId.value = id;
    }
    resetFiles();
  });
  watch(frameWorkflowId, (id) => {
    if (box.echoing) return;
    if (id) imageWorkflowId.value = id;
    if (box.keepFrameSize) return;
    syncFrameSize();
  });
  watch(assetIds, () => {
    if (readOnly.value) return;
    if (assetKey(assetIds.value) === box.savedAssetKey) return;
    scheduleAssetSave();
  }, { deep: true });
  watch(frameStartText, () => syncFrameAssets('start'));
  watch(frameEndText, () => syncFrameAssets('end'));
  watch(visualAssets, () => {
    syncFrameAssets('start');
    syncFrameAssets('end');
  });
  watch(slots, next => {
    (next || []).forEach(slot => ensureList(slot.id));
  }, { immediate: true });
  watch(shotId, (id) => { if (id) load(); }, { immediate: true });
  onUnmounted(() => {
    const live = jobLive.value;
    const taskId = box.activeTaskId;
    stopPoll();
    if (live) emit('running', { live: true, taskId });
  });
  box.saveFrame = saveFrame;
  box.frameLead = frameLead;
  box.frameRefCap = frameRefCap;
  box.frameAssetLabel = frameAssetLabel;
  box.framePickedNames = framePickedNames;
  box.setFrameRefPick = setFrameRefPick;
  box.frameSideRefPayload = frameSideRefPayload;
  box.frameFormPayload = frameFormPayload;
  box.applyFrameForm = applyFrameForm;
  box.frameRefmodChoices = frameRefmodChoices;
  box.frameRefsFor = frameRefsFor;
  box.frameRefAssets = frameRefAssets;
  box.frameRefCapText = frameRefCapText;
  box.frameSubmitPreview = frameSubmitPreview;
  box.syncFrameSize = syncFrameSize;
  box.ensureFrameWorkflow = ensureFrameWorkflow;
  box.generateFrame = generateFrame;
  box.generate = generate;
}
