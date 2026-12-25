'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { Op } = require('sequelize');
const Service = require('egg').Service;
const { outputRoot, resolveInside } = require('../lib/mediaPaths');
const { bins, run } = require('../lib/mediaTools');
const { reportAudit } = require('../lib/reportAudit');
const { complianceCheck } = require('../lib/complianceCheck');
const { begin, finish, cancelProject, cancelOne, noteChain } = require('../lib/activeRuns');
const { usageSummary } = require('../lib/usageSummary');
const { cardLine } = require('../lib/assetProfile');
const { sceneSubmitText } = require('../lib/sceneSpace');
const { promptCoveredMs, fitDurationSec, durationLimitsOf } = require('../lib/promptDuration');
const { poseReferenceLine, prependProjectStyle, referenceUseLine, withReferenceUse } = require('../lib/framePrompt');
const { withFreezeLock } = require('../lib/frameFreeze');
const { composeProjectStyle } = require('../lib/cartoonMeta');
const { neighborWhere, neighborOrder } = require('../lib/shotList');
const { applyVideoFace } = require('../lib/videoFace');
const { isLocalProfile } = require('../lib/localGate');
const {
  takesImageGallery,
  isPlainTextVideo,
  findRefmodTwin,
  imageSlots,
  assertReferenceGraph,
} = require('../lib/galleryRefs');

let faceProbe = { at: 0, ok: false };

function snap32(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 32) return 0;
  return Math.floor(n / 32) * 32;
}

function readFrameForm(raw) {
  const form = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const ids = value => [ ...new Set((Array.isArray(value) ? value : []).map(id => Number(id)).filter(id => id > 0)) ];
  const bag = value => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  return {
    width: Number(form.width) || 0,
    height: Number(form.height) || 0,
    start_assets: ids(form.start_assets),
    end_assets: ids(form.end_assets),
    start_refmods: bag(form.start_refmods),
    end_refmods: bag(form.end_refmods),
  };
}

function frameSize(apiJson) {
  let graph = apiJson;
  if (typeof graph === 'string') {
    try { graph = JSON.parse(graph); } catch { graph = {}; }
  }
  const nodes = Object.values(graph || {});
  const node = nodes.find(item => /video/i.test(item?.class_type || '') && Number(item?.inputs?.width) > 0 && Number(item?.inputs?.height) > 0)
    || nodes.find(item => Number(item?.inputs?.width) > 0 && Number(item?.inputs?.height) > 0);
  if (!node) return { width: 0, height: 0 };
  return { width: snap32(node.inputs.width), height: snap32(node.inputs.height) };
}

function alignGraph(graph) {
  Object.values(graph || {}).forEach(node => {
    const width = snap32(node?.inputs?.width);
    const height = snap32(node?.inputs?.height);
    if (!width || !height) return;
    node.inputs.width = width;
    node.inputs.height = height;
  });
  return graph;
}

function applySize(graph, width, height) {
  const nextWidth = snap32(width);
  const nextHeight = snap32(height);
  if (!nextWidth || !nextHeight) return graph;
  Object.values(graph || {}).forEach(node => {
    const inputs = node?.inputs;
    if (!inputs) return;
    const numeric = value => typeof value === 'number' || (typeof value === 'string' && String(value).trim() && Number.isFinite(Number(value)));
    if (!numeric(inputs.width) || !numeric(inputs.height)) return;
    const filled = Number(inputs.width) > 0 && Number(inputs.height) > 0;
    const qwen = node.class_type === 'TextEncodeQwenImage21';
    if (!filled && !qwen) return;
    inputs.width = nextWidth;
    inputs.height = nextHeight;
  });
  return graph;
}

function unwrap(json) {
  if (json && Object.prototype.hasOwnProperty.call(json, 'data')) return json.data;
  return json;
}

function collectMedia(outputs) {
  const files = [];
  Object.values(outputs || {}).forEach(entry => {
    (entry?.images || []).forEach(file => {
      const video = /\.(mp4|webm|mkv)$/i.test(file.filename || '');
      files.push({ ...file, media_kind: video ? 'video' : 'image' });
    });
    (entry?.gifs || []).forEach(file => files.push({ ...file, media_kind: 'video' }));
    (entry?.videos || []).forEach(file => files.push({ ...file, media_kind: 'video' }));
  });
  return files;
}

const FIXTURES = [
  { kind: 'image', name: '文生图夹具', file: 't2i-cartoon-v1.api.json', category: 'text_to_image' },
  { kind: 'video', name: '首尾帧夹具', file: 'flf2v-cartoon-v1.api.json', category: 'image_to_video' },
  { kind: 'i2v', name: 'Wan2.2图生视频', file: 'wan22-i2v-cartoon-v1.api.json', category: 'image_to_video' },
  { kind: 'edit', name: '千问改图', file: 'qwen-edit-cartoon-v1.api.json', category: 'image_edit' },
];

function formatPrecheckBlock(diff, workflowId) {
  if (!diff.online) return `连不上 ComfyUI：${diff.error || '离线'}。预检工作流 ${workflowId}`;
  const parts = [ `预检拦住：工作流 ${workflowId}` ];
  if (diff.missing_nodes?.length) parts.push(`缺失节点 ${diff.missing_nodes.join('、')}`);
  if (diff.missing_models?.length) {
    parts.push(`缺失模型 ${diff.missing_models.map(item => item.name).join('、')}`);
  }
  if (diff.low_vram) parts.push(`空闲显存 ${diff.vram_free_gb} GB，低于建议 ${diff.suggested_vram_gb} GB`);
  if (diff.version_ok === false && parts.length === 1) parts.push(`版本 ${diff.version || '未知'} 与期望不符`);
  if (parts.length === 1) parts.push(diff.error || '依赖不满足');
  parts.push('到预检工作流页选择来源并梳理目录');
  return parts.join('。');
}

function blockingReason(diff, workflowId) {
  if (!diff) return `预检拦住：工作流 ${workflowId}`;
  const hard = !diff.online
    || diff.version_ok === false
    || (diff.missing_nodes || []).length
    || (diff.missing_models || []).length
    || (!diff.ok && !diff.low_vram);
  if (!hard) return '';
  return formatPrecheckBlock({ ...diff, low_vram: false }, workflowId);
}

const VIDEO_CLASS = /video|wan|vhs_|svd|hunyuan|ltxv|animatediff|mochi|createvideo|savevideo/i;
const FRAME_KEYS = [ 'length', 'frames', 'num_frames', 'frame_count', 'fps', 'frame_rate' ];

function looksLikeVideo(apiJson) {
  return Object.values(apiJson || {}).some(node => {
    if (!node?.class_type) return false;
    if (VIDEO_CLASS.test(node.class_type)) return true;
    const inputs = node.inputs || {};
    return FRAME_KEYS.some(key => {
      const value = inputs[key];
      return value != null && !Array.isArray(value) && typeof value !== 'object';
    });
  });
}

function mediaOf(row, detail) {
  const category = String(row?.category || detail?.category || '');
  const videoCategory = category === 'text_to_video' || category === 'image_to_video';
  return videoCategory || looksLikeVideo(detail?.api_json) ? 'video' : 'image';
}

const PROMPT_KEYS = [ 'text', 'prompt', 'positive_prompt', 'caption', 'string', 'text_g', 'text_l', 'value', 'negative_prompt' ];

function sceneKey(shot) {
  const index = Number(shot?.scene_index);
  if (Number.isInteger(index) && index > 0) return `n:${index}`;
  const label = String(shot?.scene_label || '').trim();
  return label ? `l:${label}` : '';
}

function chainBatchOf(value) {
  if (value == null || value === '') return null;
  const batch = Number(value);
  return Number.isInteger(batch) && batch >= 0 ? batch : null;
}

function parseBrief(raw) {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch { return null; }
  }
  return typeof raw === 'object' ? raw : null;
}

function decodeReference(file) {
  const raw = String(file?.data_base64 || file?.data || '');
  if (!raw) return null;
  const marked = raw.match(/^data:([^;,]+);base64,([\s\S]*)$/);
  const body = marked ? marked[2] : raw;
  const bytes = Buffer.from(body, 'base64');
  if (!bytes.length) return null;
  const fromName = path.extname(String(file.filename || '')).toLowerCase();
  const ext = /^\.(png|jpe?g|webp|gif)$/.test(fromName) ? (fromName === '.jpeg' ? '.jpg' : fromName) : '.png';
  const filename = path.basename(String(file.filename || ''));
  let label = String(file.label || '').trim();
  if (!label && filename === 'first.png') label = '首帧';
  if (!label && filename === 'end.png') label = '尾帧';
  return { bytes, ext, label: label || '参考图' };
}

function linkedText(graph, field) {
  if (!graph || typeof graph !== 'object') return '';
  const seeds = [];
  Object.values(graph).forEach(node => {
    if (Array.isArray(node?.inputs?.[field])) seeds.push(node.inputs[field]);
  });
  for (const seed of seeds) {
    let currentId = String(seed[0]);
    const seen = new Set();
    while (currentId && !seen.has(currentId)) {
      seen.add(currentId);
      const node = graph[currentId];
      if (!node) break;
      const key = PROMPT_KEYS.find(item => typeof node.inputs?.[item] === 'string' && String(node.inputs[item]).trim());
      if (key) return node.inputs[key];
      const next = node.inputs?.[field];
      if (!Array.isArray(next)) break;
      currentId = String(next[0]);
    }
  }
  return '';
}

function directPrompt(graph) {
  const preferred = [];
  const rest = [];
  Object.values(graph || {}).forEach(node => {
    const inputs = node?.inputs || {};
    [ 'prompt', 'positive_prompt', 'text', 'caption' ].forEach(key => {
      const value = inputs[key];
      if (typeof value !== 'string' || !value.trim()) return;
      const bucket = /MiniMax|CLIPText|TextEncode|Prompt/i.test(node?.class_type || '') ? preferred : rest;
      bucket.push(value);
    });
  });
  const pool = preferred.length ? preferred : rest;
  return pool.reduce((best, value) => (value.length > best.length ? value : best), '');
}

function directNumber(graph, key) {
  for (const node of Object.values(graph || {})) {
    const value = node?.inputs?.[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return null;
}

function mentionsInPrompt(text) {
  const found = [];
  const seen = new Set();
  const re = /(人物|角色|场景|道具)「([^」]{1,40})」/g;
  let match;
  while ((match = re.exec(String(text || '')))) {
    const kind = { 人物: 'character', 角色: 'character', 场景: 'scene', 道具: 'prop' }[match[1]];
    const name = match[2].trim();
    const id = `${kind}:${name}`;
    if (!name || seen.has(id)) continue;
    seen.add(id);
    found.push({ id, name, kind });
  }
  return found;
}

function submittedPrompt(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return snapshot;
  const prompt = snapshot.prompt;
  if (!prompt || typeof prompt !== 'object' || Array.isArray(prompt)) return snapshot;
  const nodes = Object.values(prompt);
  if (nodes.some(node => node && typeof node === 'object' && node.class_type)) return prompt;
  return snapshot;
}

function graphUsesDual(snapshot) {
  const graph = submittedPrompt(snapshot);
  if (!graph || typeof graph !== 'object' || Array.isArray(graph)) return false;
  return Object.keys(graph).some(key => key.startsWith('dual-'));
}

function dualFlag(value) {
  if (value === true || value === 't' || value === 'true') return true;
  if (value === false || value === 'f' || value === 'false') return false;
  return null;
}

function briefFromSnapshot(snapshot) {
  const graph = submittedPrompt(snapshot);
  return {
    positive: linkedText(graph, 'positive') || directPrompt(graph),
    negative: linkedText(graph, 'negative'),
    seed: directNumber(graph, 'noise_seed') ?? directNumber(graph, 'seed'),
  };
}


function precheckGap(diff, workflowId) {
  return {
    workflow_id: workflowId,
    missing_nodes: diff.missing_nodes || [],
    missing_models: (diff.missing_models || []).map(item => item.name),
    low_vram: Boolean(diff.low_vram),
  };
}

class GenerateService extends Service {
  precheckBase() {
    return this.config.precheck.baseUrl.replace(/\/$/, '');
  }

  comfyBase() {
    return this.config.comfy.baseUrl.replace(/\/$/, '');
  }

  async videoFaceReady() {
    if (Date.now() - faceProbe.at < 15000) return faceProbe.ok;
    let ok = false;
    try {
      const res = await fetch(`${this.comfyBase()}/object_info/MiniMaxH3VideoFaceRefine`, {
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const body = await res.json();
        ok = Boolean(body?.MiniMaxH3VideoFaceRefine);
      }
    } catch (err) {
      this.ctx.logger.warn('[cartoon] face node %s', err.message);
    }
    faceProbe = { at: Date.now(), ok };
    return ok;
  }

  async start(projectId, shotId, payload, kind = 'image') {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    if (shot.disabled) this.ctx.throw(400, `${shot.shot_code || shot.id} 已停用`);
    const claim = begin(this.app, { projectId, kind: 'generate', targetId: shot.id });
    if (claim.joined) return claim.done;
    if (!this.ctx.state.localChain?.chainId) {
      this.ctx.state.localChain = {
        projectId: Number(projectId),
        chainId: `shot:${shot.id}`,
        chainLabel: '单镜生成',
      };
    }
    noteChain(
      claim.row,
      this.ctx.state.localChain?.chainId,
      [ 'video', 'i2v', 't2v', 'refmod' ].includes(kind) ? 'video' : 'image',
    );
    if (payload.httpSignal) {
      payload.httpSignal.addEventListener('abort', () => claim.controller.abort(), { once: true });
    }
    const stop = {
      signal: claim.signal,
      stopped() { return claim.signal.aborted; },
      release() {},
    };
    try {
    let requestedIds = (Array.isArray(payload.asset_ids) ? payload.asset_ids : [])
      .map(id => Number(id))
      .filter(id => id > 0);
    const referenceIds = (Array.isArray(payload.reference_asset_ids) ? payload.reference_asset_ids : [])
      .map(id => Number(id))
      .filter(id => id > 0);
    const videoKind = [ 'video', 'i2v', 't2v', 'refmod' ].includes(kind);
    const frameTarget = payload.frame_target === 'end' ? 'end' : 'start';
    const frameForm = readFrameForm(shot.frame_form);
    const text = videoKind
      ? String(payload.positive_zh || '').trim()
      : String((frameTarget === 'end' ? payload.frame_end_zh : payload.frame_start_zh) || '').trim();
    if (!text) {
      this.ctx.throw(400, videoKind
        ? '需要一句视频提示词'
        : (frameTarget === 'end' ? '需要一句尾帧提示词' : '需要一句首帧提示词'));
    }
    const storedPrompt = await this.ctx.model.Prompt.findOne({ where: { shot_id: shot.id } });
    const storedNegative = videoKind && payload.negative_zh == null ? (storedPrompt?.negative_zh || '') : '';
    const promptModel = videoKind
      ? storedPrompt?.positive_model
      : (frameTarget === 'end' ? storedPrompt?.frame_end_model : storedPrompt?.frame_start_model);
    const assetKey = frameTarget === 'end' ? 'end_assets' : 'start_assets';
    const pickKey = frameTarget === 'end' ? 'end_refmods' : 'start_refmods';
    const frameAssetIds = videoKind
      ? []
      : (referenceIds.length ? referenceIds : frameForm[assetKey].slice());
    const assetIds = videoKind
      ? await this.ctx.service.refmod.lockCharacterIds(projectId, shot, requestedIds, {
        description: shot.description,
        dialogue: shot.dialogue,
        positive_zh: text,
        frame_start_zh: payload.frame_start_zh,
        frame_end_zh: payload.frame_end_zh,
        negative_zh: payload.negative_zh != null ? payload.negative_zh : storedNegative,
      })
      : requestedIds;
    const savedBag = frameForm[pickKey];
    const picks = videoKind
      ? (this.ctx.service.refmod.normalizePicks(payload.refmod_files)
        ?? await this.ctx.service.refmod.storedPicks(projectId, shot.id))
      : (this.ctx.service.refmod.normalizePicks(payload.refmod_files)
        ?? (savedBag && Object.keys(savedBag).length ? savedBag : null));
    let workflowOverride = Number(payload.workflow_id) || 0;
    let workflowName = '';
    let chosen = null;
    if (workflowOverride) {
      chosen = await this.choiceById(workflowOverride);
      workflowName = chosen.name || '';
      if (videoKind && chosen.media !== 'video') this.ctx.throw(400, '请选择生视频工作流');
      if (!videoKind && chosen.media !== 'image') this.ctx.throw(400, '请选择生图工作流');
    }
    if (kind === 'refmod' && workflowName && !/\[refmod\]/i.test(workflowName) && !isPlainTextVideo(chosen)) {
      this.ctx.throw(400, '请选择一条 [RefMod] 工作流');
    }
    const ephemeralId = Number(payload.ephemeral_refmod_id) || 0;
    const lookIds = videoKind ? assetIds : frameAssetIds;
    if (lookIds.length) {
      const lookAssets = await this.ctx.model.Asset.findAll({
        where: { project_id: projectId, id: lookIds, disabled: false },
      });
      await this.ctx.service.refmod.ensureMasterGalleries(projectId, lookAssets);
    }
    if (videoKind && chosen && isPlainTextVideo(chosen)) {
      const preview = await this.ctx.service.refmod.composePrompt(
        projectId,
        ephemeralId ? [] : assetIds,
        text,
        { pictures: true, lock: true, picks },
      );
      if (preview.refmodIds.length || ephemeralId) {
        const twin = findRefmodTwin(await this.choices(), chosen);
        if (twin) {
          chosen = twin;
          workflowOverride = twin.id;
          workflowName = twin.name || workflowName;
        }
      }
    }
    const imageTakesRefs = !videoKind && takesImageGallery(chosen);
    const imageSlotRefs = imageTakesRefs && imageSlots(chosen).length > 0;
    const imagePackRefs = imageTakesRefs && !imageSlotRefs;
    const useRefs = videoKind && (kind === 'refmod' || /\[refmod\]/i.test(workflowName));
    if (kind === 'refmod' && !/\[refmod\]/i.test(workflowName)) {
      this.ctx.throw(400, '请选择一条 [RefMod] 工作流');
    }
    const composed = await this.ctx.service.refmod.composePrompt(
      projectId,
      ephemeralId ? [] : (videoKind ? assetIds : (imagePackRefs ? frameAssetIds : assetIds)),
      text,
      videoKind && !ephemeralId
        ? { pictures: true, lock: true, picks }
        : (imagePackRefs ? { pictures: true, lock: true, picks } : (imageSlotRefs ? { useRefs: true, picks } : false)),
    );
    if (videoKind && composed.refmodIds.length && !useRefs) {
      this.ctx.throw(400, `工作流「${workflowName || '未选择'}」不能引用 RefMod 图片。这条镜头已经绑了参考图，用这条工作流提交时 ComfyUI 收不到图，成片不会像参考人物。请改用带 [RefMod] 的工作流。`);
    }
    let pictureNote = '';
    if (ephemeralId) {
      const pack = await this.ctx.model.Refmod.findByPk(ephemeralId);
      if (!pack || String(pack.project_id) !== String(projectId)) this.ctx.throw(400, '临时参考包不存在');
      const presented = this.ctx.service.refmod.present(pack);
      const entries = (presented.images || []).map(name => {
        const raw = String(presented.notes?.[name] || '').trim();
        const matched = raw.match(/^(人物|角色|场景)「([^」]+)」\s*(.*)$/);
        if (!matched) return { name: '', note: raw || '设定总图' };
        return {
          name: matched[2],
          scene: matched[1] === '场景',
          note: String(matched[3] || '').trim() || '设定总图',
        };
      });
      pictureNote = this.ctx.service.refmod.lockLines(await this.withPictureFacts(projectId, entries));
    }
    if (useRefs && !composed.refmodIds.length && !ephemeralId) {
      this.ctx.throw(400, '请勾选已经绑了 RefMod 的角色、场景或道具，并至少留一张参考图');
    }
    if (payload.stage_notes) {
      await this.ctx.service.project.updateShot(shot.id, { stage_notes: payload.stage_notes });
    }
    const freshShot = await this.ctx.model.Shot.findByPk(shot.id);
    let stageText = await this.ctx.service.project.stageSuffix(freshShot);
    if (!videoKind) {
      const source = String(text || '');
      stageText = String(stageText || '').split('\n').filter(line => {
        const named = String(line || '').match(/「([^」]+)」/);
        return Boolean(named) && source.includes(named[1]);
      }).join('\n');
    }
    let positive = pictureNote ? `${pictureNote}\n${composed.positive}` : composed.positive;
    const lead = String(payload.lead_zh || '').trim();
    const tail = String(payload.tail_zh || '').trim();
    const sheetTail = tail.includes('人物图是一张白底排版');
    if (lead) positive = `${lead}\n${positive}`;
    if (stageText) positive = `${positive}\n${stageText}`;
    if (tail && !sheetTail) positive = `${positive}\n${tail}`;
    let rawImages = Array.isArray(payload.images) ? payload.images : [];
    let frameEntries = [];
    let genWidth = Number(payload.width);
    let genHeight = Number(payload.height);
    if (!videoKind && !(genWidth > 0 && genHeight > 0) && frameForm.width > 0 && frameForm.height > 0) {
      genWidth = frameForm.width;
      genHeight = frameForm.height;
    }
    if (!videoKind && imageSlotRefs) {
      const choice = workflowOverride ? await this.choiceById(workflowOverride) : chosen;
      const bundle = await this.frameRefmodBundle(projectId, frameAssetIds, picks, choice);
      if (/图生图/.test(workflowName) && !bundle.slots.length) {
        this.ctx.throw(400, '请勾选已经绑了 RefMod 的角色、场景或道具，并至少留一张参考图');
      }
      rawImages = rawImages.concat(bundle.slots);
      frameEntries = bundle.entries;
    }
    if (!videoKind) {
      frameEntries = await this.withPictureFacts(projectId, frameEntries);
      const lock = this.ctx.service.refmod.lockLines(frameEntries);
      if (lock) {
        if (lead && positive.startsWith(`${lead}\n`)) positive = `${lead}\n${lock}\n${positive.slice(lead.length + 1)}`;
        else positive = `${lock}\n${positive}`;
      }
    }
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!videoKind) positive = withReferenceUse(positive, referenceUseLine(frameEntries));
    if (!videoKind) {
      const videoPrompt = String(payload.positive_zh || storedPrompt?.positive_zh || '').trim();
      positive = withFreezeLock(positive, videoPrompt, frameTarget);
    }
    let poseId = '';
    let poseAngle = '';
    if (!videoKind && payload.pose_id && payload.pose_angle) {
      this.ctx.service.poseAtlas.imagePath(payload.pose_id, payload.pose_angle);
      poseId = String(payload.pose_id);
      poseAngle = String(payload.pose_angle);
      positive = `${positive}\n${poseReferenceLine()}`;
    }
    positive = await this.appendSceneSpace(projectId, videoKind ? assetIds : frameAssetIds, positive, {
      picks,
      useImages: videoKind || imageTakesRefs,
    });
    const compliance = await complianceCheck(this.ctx, positive);
    const hit = compliance?.hits?.[0];
    if (hit) this.ctx.throw(400, `命中规则 ${hit.id}`);
    if (project?.deleted_at) this.ctx.throw(400, '项目已删除');
    const caps = project
      ? await this.ctx.model.Rule.findAll({ where: { content_type: project.content_type, kind: 'cost', enabled: true } })
      : [];
    const cap = caps.reduce((min, rule) => {
      const value = Number(rule.cost_cap);
      if (!value) return min;
      return min === null || value < min ? value : min;
    }, null);
    if (cap) {
      const usage = await usageSummary(this.ctx, projectId);
      if (usage && Number(usage.call_count) >= cap) this.ctx.throw(400, '超过成本上限');
    }
    const shotPatch = {};
    if (videoKind) shotPatch.positive_zh = text;
    else if (payload.positive_zh != null) shotPatch.positive_zh = String(payload.positive_zh);
    if (payload.negative_zh != null) shotPatch.negative_zh = String(payload.negative_zh);
    if (!payload.preserve_frame_prompt) {
      if (!videoKind || payload.frame_start_zh != null) {
        shotPatch.frame_start_zh = !videoKind && frameTarget === 'start' ? text : String(payload.frame_start_zh ?? '');
      }
      if (!videoKind || payload.frame_end_zh != null) {
        shotPatch.frame_end_zh = !videoKind && frameTarget === 'end' ? text : String(payload.frame_end_zh ?? '');
      }
    }
    if (payload.shot_sizes != null) shotPatch.shot_sizes = payload.shot_sizes;
    if (payload.camera_moves != null) shotPatch.camera_moves = payload.camera_moves;
    else if (payload.camera_move != null) shotPatch.camera_move = payload.camera_move;
    await this.ctx.service.project.updateShot(shot.id, shotPatch);
    const packRefs = useRefs || (imagePackRefs && (composed.refmodIds.length || ephemeralId));
    const refmodIds = packRefs ? (ephemeralId ? [ ephemeralId ] : composed.refmodIds) : [];
    const taskKind = useRefs ? 'refmod' : kind;
    let durationSec;
    if (videoKind) {
      const covered = promptCoveredMs(text);
      const seconds = fitDurationSec(covered ? covered / 1000 : payload.duration_sec, shot.dialogue, 10, durationLimitsOf(shot, payload));
      if (!Number.isFinite(seconds) || seconds <= 0) this.ctx.throw(400, '请填写视频时长');
      if (seconds > 60) this.ctx.throw(400, '时长不能超过 60 秒');
      durationSec = seconds;
    }
    if (useRefs) await this.assertRefmodWorkflow(workflowOverride);
    if (videoKind && workflowOverride) {
      const voiceChoice = await this.choiceById(workflowOverride);
      const voices = await this.voicesFromAssets(projectId, assetIds, voiceChoice, rawImages, payload.voice_inserts);
      if (voices.length) rawImages = rawImages.concat(voices);
    }
    if (payload.generate_end === false && workflowOverride) {
      const chosen = await this.choiceById(workflowOverride);
      const endIds = new Set((chosen.images || []).filter(slot => slot.role === 'end').map(slot => slot.id));
      rawImages = rawImages.filter(item => !endIds.has(item.slot_id || item.id));
    }
    const plantBatch = chainBatchOf(payload.chain_batch);
    const readBatch = payload.chain_tail == null ? plantBatch : chainBatchOf(payload.chain_tail);
    const images = await this.attachFrames(freshShot, workflowOverride, rawImages, {
      chainBatch: readBatch,
    });

    const profileRow = project
      ? await this.ctx.model.AgentConfig.findOne({ where: { content_type: project.content_type, role: 'video' } })
      : null;
    const task = await this.ctx.model.Task.create({
      project_id: Number(projectId),
      shot_id: shot.id,
      kind: taskKind,
      status: 'queued',
      model_profile: profileRow?.model_profile || 'comfy-local',
      package_version: project?.package_version || null,
      node_name: '生成',
      operator_name: String(this.ctx.state.user?.username || '').slice(0, 128),
    });
    const boardChain = String(this.ctx.state.localChain?.chainId || '');
    if (boardChain.startsWith('frame-board:')) {
      const boardJob = this.app.frameBoardJobs?.get(boardChain.slice('frame-board:'.length));
      if (boardJob) {
        boardJob.taskIds.add(Number(task.id));
        boardJob.currentTaskId = Number(task.id);
      }
    }
    await reportAudit(this.ctx, {
      action: 'video.generate',
      external_id: task.id,
      detail: { project_id: Number(projectId), shot_id: shot.id, kind },
    });
    const seed = Number(payload.seed);
    if (durationSec) await shot.update({ duration_ms: Math.round(durationSec * 1000) });
    if (stop.stopped()) {
      await task.update({ status: 'cancelled', error_message: '已停止' });
      const cancelled = await task.reload();
      finish(this.app, claim.row, null, cancelled);
      return cancelled;
    }
    return await this.execute(task, positive, images, {
      refmodIds,
      workflowOverride,
      assetIds,
      seed: Number.isSafeInteger(seed) && seed >= 0 ? seed : undefined,
      faceRefine: videoKind && !(payload.face_refine === false || payload.face_refine === 0 || payload.face_refine === '0' || payload.face_refine === 'false'),
      durationSec,
      width: genWidth > 0 && genHeight > 0 ? genWidth : undefined,
      height: genWidth > 0 && genHeight > 0 ? genHeight : undefined,
      part: videoKind ? 'video' : frameTarget,
      promptModel: String(promptModel || '').trim(),
      frames: payload.frame_tasks && typeof payload.frame_tasks === 'object' ? payload.frame_tasks : null,
      negative: payload.negative_zh != null ? String(payload.negative_zh) : '',
      signal: stop.signal,
      refmodPicks: picks,
      poseId,
      poseAngle,
      chainBatch: plantBatch,
      chainEnd: payload.generate_end !== false,
    }).then(saved => {
      finish(this.app, claim.row, null, saved);
      return saved;
    });
    } catch (err) {
      finish(this.app, claim.row, err);
      throw err;
    } finally {
      stop.release();
    }
  }

  async previousFrame(shot, batchIndex) {
    const key = sceneKey(shot);
    if (!key || !shot) return { same: false, relative: '' };
    const prev = await this.ctx.model.Shot.findOne({
      where: {
        project_id: shot.project_id,
        import_id: shot.import_id || null,
        ...neighborWhere(Op, shot, 'before'),
      },
      order: neighborOrder('before'),
    });
    if (!prev || sceneKey(prev) !== key) return { same: false, relative: '' };
    const designated = `frames/${shot.project_id}/${prev.id}/end.png`;
    const designatedFile = resolveInside(outputRoot(this.app), designated);
    if (designatedFile && fs.existsSync(designatedFile)) return { same: true, relative: designated };
    const batch = Number.isInteger(batchIndex) ? batchIndex : 0;
    const relatives = [
      `frames/${shot.project_id}/${prev.id}/b${batch}-end.png`,
      `frames/${shot.project_id}/${prev.id}/b${batch}-last.png`,
    ];
    for (const relative of relatives) {
      const absolute = resolveInside(outputRoot(this.app), relative);
      if (absolute && fs.existsSync(absolute)) return { same: true, relative };
    }
    return { same: true, relative: '' };
  }

  async attachFrames(shot, workflowId, images, options = {}) {
    const list = Array.isArray(images) ? images.slice() : [];
    if (!workflowId || !shot) return list;
    const chosen = await this.choiceById(workflowId);
    const slots = chosen.images || [];
    const start = slots.find(slot => slot.role === 'start');
    const end = slots.find(slot => slot.role === 'end');
    if (!start && !end) return list;
    const current = await this.ctx.model.Shot.findByPk(shot.id);
    const stored = relative => {
      const absolute = resolveInside(outputRoot(this.app), String(relative || '').split('?')[0]);
      return absolute && fs.existsSync(absolute) ? String(relative).split('?')[0] : '';
    };
    const pushFile = async (slot, relative, label) => {
      const absolute = resolveInside(outputRoot(this.app), relative);
      const bytes = await this.scaleFrame(absolute, snap32(chosen.width), snap32(chosen.height));
      list.push({
        slot_id: slot.id,
        filename: label === '指定尾帧' ? 'end.png' : 'first.png',
        data_base64: bytes.toString('base64'),
        label,
      });
    };
    if (start) {
      const uploaded = list.find(item => String(item.slot_id || item.id) === String(start.id) && (item.data_base64 || item.data));
      if (uploaded) {
        if (uploaded.persist !== false) await this.ctx.service.project.saveManualFrame(shot.project_id, shot.id, uploaded);
      } else {
        const chained = current ? await this.previousFrame(current, options.chainBatch) : { same: false, relative: '' };
        const manual = stored(current?.manual_frame_path);
        let carried = '';
        if (manual) carried = manual;
        else if (chained?.same) carried = stored(chained.relative);
        else carried = stored(current?.first_frame_path);
        if (!carried) {
          const error = new Error(chained?.same
            ? '这一条没有对应的上镜尾帧'
            : '这条工作流需要首帧。没有上镜尾帧时，请先上传指定首帧');
          error.status = 400;
          throw error;
        }
        await pushFile(start, carried, manual ? '指定首帧' : '上镜尾帧');
      }
    }
    if (end) {
      const uploaded = list.find(item => String(item.slot_id || item.id) === String(end.id) && (item.data_base64 || item.data));
      if (uploaded) {
        if (uploaded.persist !== false) {
          await this.ctx.service.project.saveManualFrame(shot.project_id, shot.id, { ...uploaded, target: 'end' });
        }
      } else {
        const designated = stored(`frames/${shot.project_id}/${shot.id}/end.png`);
        if (designated) await pushFile(end, designated, '指定尾帧');
      }
    }
    return list;
  }

  async scaleFrame(absolute, width, height) {
    const source = await fs.promises.readFile(absolute);
    if (!width || !height) return source;
    const { ffmpeg } = bins(this.app);
    const target = path.join(os.tmpdir(), `cartoon-frame-${process.pid}-${Date.now()}.png`);
    try {
      await run(ffmpeg, [
        '-y',
        '-i', absolute,
        '-vf', `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}`,
        '-frames:v', '1',
        '-update', '1',
        target,
      ]);
      return await fs.promises.readFile(target);
    } finally {
      fs.promises.unlink(target).catch(() => {});
    }
  }

  async captureFrames(task, output) {
    const root = outputRoot(this.app);
    const video = resolveInside(root, output.file_path);
    if (!video) return;
    const { ffmpeg } = bins(this.app);
    const dir = path.join(path.dirname(video), 'frames');
    await fs.promises.mkdir(dir, { recursive: true });
    const first = path.join(dir, 'first.png');
    const last = path.join(dir, 'last.png');
    await run(ffmpeg, [ '-y', '-ss', '0', '-i', video, '-frames:v', '1', first ]);
    await run(ffmpeg, [ '-y', '-sseof', '-0.08', '-i', video, '-frames:v', '1', last ]);
    const relative = file => path.relative(root, file).split(path.sep).join('/');
    await this.ctx.model.Output.create({
      task_id: task.id,
      file_path: relative(first),
      media_kind: 'image',
      version_stage: 'frame_first',
    });
    await this.ctx.model.Output.create({
      task_id: task.id,
      file_path: relative(last),
      media_kind: 'image',
      version_stage: 'frame_last',
    });
    await this.plantTail(task, last);
  }

  async plantTail(task, lastFile) {
    if (!task.shot_id) return;
    const brief = parseBrief(task.generation_brief) || {};
    const shot = await this.ctx.model.Shot.findByPk(task.shot_id);
    if (!shot) return;
    const batch = chainBatchOf(brief.chain_batch);
    if (batch != null) {
      const relative = `frames/${shot.project_id}/${shot.id}/b${batch}-last.png`;
      const absolute = resolveInside(outputRoot(this.app), relative);
      if (absolute) {
        await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
        await fs.promises.copyFile(lastFile, absolute);
      }
    }
    let source = lastFile;
    if (batch != null && brief.chain_end === false) {
      const stale = resolveInside(outputRoot(this.app), `frames/${shot.project_id}/${shot.id}/b${batch}-end.png`);
      if (stale && fs.existsSync(stale)) await fs.promises.unlink(stale).catch(() => {});
    } else if (brief.chain_end !== false && batch != null) {
      const generated = resolveInside(outputRoot(this.app), `frames/${shot.project_id}/${shot.id}/b${batch}-end.png`);
      if (generated && fs.existsSync(generated)) source = generated;
    }
    const next = await this.ctx.model.Shot.findOne({
      where: {
        project_id: shot.project_id,
        import_id: shot.import_id || null,
        ...neighborWhere(Op, shot, 'after'),
      },
      order: neighborOrder('after'),
    });
    if (!next) return;
    const shotKey = sceneKey(shot);
    const nextKey = sceneKey(next);
    if (!shotKey || shotKey !== nextKey) return;
    const relative = `frames/${shot.project_id}/${next.id}/auto.png`;
    const absolute = resolveInside(outputRoot(this.app), relative);
    if (!absolute) return;
    await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
    await fs.promises.copyFile(source, absolute);
    next.set('first_frame_path', relative);
    next.changed('first_frame_path', true);
    await next.save();
  }

  workflowEnvId(kind) {
    const ids = {
      image: this.config.precheck.t2iWorkflowId,
      video: this.config.precheck.videoWorkflowId,
      i2v: this.config.precheck.i2vWorkflowId,
      edit: this.config.precheck.editWorkflowId,
    };
    const id = Number(ids[kind] || 0);
    return id > 0 ? id : 0;
  }

  async ensureFixtures() {
    if (this.app.cartoonWorkflowIds) return this.app.cartoonWorkflowIds;
    const listUrl = `${this.precheckBase()}/api/workflows`;
    const res = await fetch(listUrl, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`预检返回 ${res.status}`);
    const rows = unwrap(await res.json()) || [];
    const ids = {};
    for (const fixture of FIXTURES) {
      const configured = this.workflowEnvId(fixture.kind);
      if (configured) {
        ids[fixture.kind] = configured;
        continue;
      }
      const existing = rows.find(row => row.name === fixture.name);
      if (existing) {
        ids[fixture.kind] = existing.id;
        continue;
      }
      const apiJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../../fixtures', fixture.file), 'utf8'));
      const created = await fetch(listUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: fixture.name, category: fixture.category, api_json: apiJson }),
        signal: AbortSignal.timeout(20000),
      });
      if (!created.ok) throw new Error(`导入${fixture.name}失败 ${created.status}`);
      const row = unwrap(await created.json());
      ids[fixture.kind] = row.id;
    }
    this.app.cartoonWorkflowIds = ids;
    return ids;
  }

  async assertRefmodWorkflow(workflowId) {
    const res = await fetch(`${this.precheckBase()}/api/workflows/${workflowId}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`预检返回 ${res.status}`);
    const workflow = unwrap(await res.json());
    if (!String(workflow?.name || '').includes('[RefMod]')) {
      this.ctx.throw(400, '这条工作流不能挂 RefMod 包');
    }
    return workflow;
  }

  async workflowIdFor(kind) {
    const configured = this.workflowEnvId(kind);
    if (configured) return configured;
    const ids = await this.ensureFixtures();
    if (!ids[kind]) this.ctx.throw(400, '没有配置这一类工作流');
    return ids[kind];
  }

  async rerun(taskId) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task) this.ctx.throw(404, '任务不存在');
    if (![ 'failed', 'cancelled' ].includes(task.status)) {
      this.ctx.throw(400, '只有失败或已取消的任务可以重跑');
    }
    const prompt = task.shot_id
      ? await this.ctx.model.Prompt.findOne({ where: { shot_id: task.shot_id } })
      : null;
    const text = String(prompt?.positive_zh || '').trim();
    if (!text) this.ctx.throw(400, '没有提示词，不能重跑');
    const brief = parseBrief(task.generation_brief) || {};
    const part = brief.part === 'end' || brief.part === 'start' ? brief.part : 'video';
    const promptModel = part === 'end'
      ? prompt?.frame_end_model
      : (part === 'start' ? prompt?.frame_start_model : prompt?.positive_model);
    await task.update({ status: 'queued', error_message: '', prompt_id: null });
    const snapshot = task.workflow_snapshot;
    if (snapshot && typeof snapshot === 'object' && Object.keys(snapshot).length) {
      return this.submit(task, snapshot, task.precheck_workflow_id);
    }
    return this.execute(task, text, [], {
      promptModel: String(promptModel || brief.prompt_model || '').trim(),
      faceRefine: brief.face_refine === true,
    });
  }

  async workflowNames() {
    const cached = this.app.cartoonWorkflowNames;
    if (cached && Date.now() - cached.at < 60000) return cached.map;
    const res = await fetch(`${this.precheckBase()}/api/workflows`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`预检返回 ${res.status}`);
    const rows = unwrap(await res.json()) || [];
    const map = new Map(rows.map(row => [ Number(row.id), row.name || '' ]));
    this.app.cartoonWorkflowNames = { at: Date.now(), map };
    return map;
  }

  async choices() {
    const cached = this.app.cartoonWorkflowChoices;
    if (cached && Date.now() - cached.at < 20000) return cached.rows;
    const res = await fetch(`${this.precheckBase()}/api/workflows`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`预检返回 ${res.status}`);
    const rows = unwrap(await res.json()) || [];
    const choices = [];
    const queue = rows.slice();
    const workers = Array.from({ length: Math.min(4, rows.length) }, async () => {
      while (queue.length) {
        const row = queue.shift();
        try {
          const detailRes = await fetch(`${this.precheckBase()}/api/workflows/${row.id}`, { signal: AbortSignal.timeout(20000) });
          if (!detailRes.ok) continue;
          const detail = unwrap(await detailRes.json());
          if (row.line === 'director' || detail?.line === 'director') {
            choices.push({
              id: row.id,
              name: row.name,
              media: 'director',
              line: 'director',
              images: [],
              width: frameSize(detail.api_json).width,
              height: frameSize(detail.api_json).height,
            });
            continue;
          }
          if (!detail?.call_inputs?.positive) continue;
          const media = mediaOf(row, detail);
          const images = detail.call_inputs.images || [];
          choices.push({
            id: row.id,
            name: row.name,
            media,
            images,
            gallery: media === 'image'
              ? takesImageGallery({ name: row.name, media, images }, detail.api_json)
              : /\[refmod\]/i.test(String(row.name || '')),
            width: frameSize(detail.api_json).width,
            height: frameSize(detail.api_json).height,
          });
        } catch (err) {
          this.ctx.logger.warn('[cartoon] workflow %s %s', row.id, err.message);
        }
      }
    });
    await Promise.all(workers);
    choices.forEach(item => {
      if (item.media === 'video' && isPlainTextVideo(item) && findRefmodTwin(choices, item)) item.gallery = true;
    });
    choices.sort((a, b) => a.id - b.id);
    this.app.cartoonWorkflowChoices = { at: Date.now(), rows: choices };
    return choices;
  }

  async choiceById(workflowId) {
    const rows = await this.choices();
    const found = rows.find(item => item.id === Number(workflowId));
    if (!found) this.ctx.throw(400, '工作流不存在，或没有正向提示词');
    return found;
  }

  async inputs() {
    const result = {
      image: { workflow_id: null, images: [] },
      video: { workflow_id: null, images: [] },
      i2v: { workflow_id: null, images: [] },
      edit: { workflow_id: null, images: [] },
      refmod: { workflow_id: null, images: [] },
      workflows: [],
    };
    try {
      result.workflows = await this.choices();
    } catch (err) {
      result.error = err.message;
    }
    for (const kind of [ 'image', 'video', 'i2v', 'edit' ]) {
      try {
        const workflowId = await this.workflowIdFor(kind);
        const found = result.workflows.find(item => item.id === workflowId);
        result[kind] = { workflow_id: workflowId, images: found?.images || [] };
      } catch (err) {
        result[kind] = { workflow_id: null, images: [], error: err.message };
      }
    }
    result.refmod_workflows = result.workflows.filter(item => String(item.name || '').includes('[RefMod]'));
    return result;
  }

  async bindWorkflow(workflowId, positive, images, refImages = [], seed, durationSec, negative, poseId, poseAngle) {
    const res = await fetch(`${this.precheckBase()}/api/workflows/${workflowId}/bind`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        positive,
        negative,
        images: images || [],
        ref_images: refImages,
        seed,
        duration_sec: durationSec,
        pose_id: poseId || '',
        pose_angle: poseAngle || '',
      }),
      signal: AbortSignal.timeout(60000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(body.message || `预检返回 ${res.status}`);
      error.status = res.status >= 400 && res.status < 500 ? res.status : 502;
      throw error;
    }
    const data = unwrap(body);
    if (!data?.prompt) throw new Error('预检没有返回可执行的工作流');
    return data.prompt;
  }

  async stopped(task, signal) {
    const fresh = await this.ctx.model.Task.findByPk(task.id);
    if (!fresh) return true;
    if (fresh.status === 'cancelled') return true;
    if (!signal?.aborted) return false;
    if ([ 'success', 'failed' ].includes(fresh.status)) return true;
    await fresh.update({ status: 'cancelled', error_message: '已停止' });
    return true;
  }

  async dropComfyPrompts(promptIds) {
    const ids = [ ...new Set((promptIds || []).filter(Boolean)) ];
    if (!ids.length) return;
    const base = this.comfyBase();
    try {
      await fetch(`${base}/queue`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ delete: ids }),
        signal: AbortSignal.timeout(8000),
      });
    } catch (err) {
      this.ctx.logger.warn('[cartoon] queue delete %s', err.message);
    }
    const queue = await this.comfyQueue();
    const running = queue?.queue_running || [];
    const hit = ids.some(id => running.some(row => row?.[1] === id));
    if (!hit) return;
    try {
      await fetch(`${base}/interrupt`, { method: 'POST', signal: AbortSignal.timeout(8000) });
    } catch (err) {
      this.ctx.logger.warn('[cartoon] interrupt %s', err.message);
    }
  }

  async stopProject(projectId) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    await this.ctx.service.fullAuto.stop(project.id).catch(err => {
      this.ctx.logger.warn('[cartoon] stop full %s', err.message);
    });
    await this.ctx.service.autoJob.halt(project.id);
    await this.ctx.service.localQueue.cancelProject(project.id);
    await this.ctx.service.caption.stop(project.id).catch(err => {
      this.ctx.logger.warn('[cartoon] stop caption %s', err.message);
    });
    cancelProject(this.app, project.id);
    const tasks = await this.ctx.model.Task.findAll({
      where: {
        project_id: project.id,
        status: [ 'pending', 'queued', 'running', 'saving' ],
      },
    });
    await this.dropComfyPrompts(tasks.map(item => item.prompt_id));
    let stopped = 0;
    for (const task of tasks) {
      const [ count ] = await this.ctx.model.Task.update(
        { status: 'cancelled', error_message: '已停止' },
        { where: { id: task.id, status: [ 'pending', 'queued', 'running', 'saving' ] } },
      );
      stopped += count;
      this.ctx.service.localQueue.releaseTask(task.id);
    }
    const takes = await this.ctx.model.DirectorTake.findAll({
      where: { project_id: project.id, status: [ 'running', 'queued', 'saving' ] },
    });
    for (const take of takes) {
      await this.ctx.service.director.stop(take.id).catch(err => {
        this.ctx.logger.warn('[cartoon] stop director %s', err.message);
      });
    }
    return { stopped };
  }

  async waitComfyQuiet(ms = 2500) {
    const until = Date.now() + Math.max(0, Number(ms) || 0);
    while (Date.now() < until) {
      const queue = await this.comfyQueue();
      if (!queue) return false;
      const busy = (queue.queue_running || []).length + (queue.queue_pending || []).length;
      if (!busy) return true;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    const queue = await this.comfyQueue();
    if (!queue) return false;
    return !((queue.queue_running || []).length + (queue.queue_pending || []).length);
  }

  async cancelOpenTasks(tasks) {
    const OPEN = [ 'pending', 'queued', 'running', 'saving' ];
    const rows = Array.isArray(tasks) ? tasks : [];
    if (!rows.length) return 0;
    await this.dropComfyPrompts(rows.map(item => item.prompt_id));
    let stopped = 0;
    for (const task of rows) {
      const [ count ] = await this.ctx.model.Task.update(
        { status: 'cancelled', error_message: '已停止' },
        { where: { id: task.id, status: OPEN } },
      );
      stopped += count;
      this.ctx.service.localQueue.releaseTask(task.id);
    }
    return stopped;
  }

  async stopShot(projectId, shotId, payload = {}) {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    const OPEN = [ 'pending', 'queued', 'running', 'saving' ];
    cancelOne(this.app, projectId, 'generate', shot.id);
    const taskId = Number(payload.task_id) || 0;
    const where = {
      project_id: Number(projectId),
      shot_id: shot.id,
      status: OPEN,
    };
    let tasks = await this.ctx.model.Task.findAll({ where });
    if (taskId && !tasks.some(item => Number(item.id) === taskId)) {
      const extra = await this.ctx.model.Task.findOne({
        where: { id: taskId, project_id: Number(projectId), status: OPEN },
      });
      if (extra) tasks = tasks.concat(extra);
    }
    let stopped = await this.cancelOpenTasks(tasks);
    for (let i = 0; i < 4; i += 1) {
      const leftover = await this.ctx.model.Task.findAll({ where });
      if (!leftover.length) break;
      stopped += await this.cancelOpenTasks(leftover);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    const openLeft = await this.ctx.model.Task.count({ where: { status: OPEN } });
    let memory = { comfy: 'skipped' };
    if (!openLeft) {
      await this.waitComfyQuiet(8000);
      const stillOpen = await this.ctx.model.Task.count({ where: { status: OPEN } });
      memory.comfy = stillOpen ? 'skipped' : await this.freeComfy();
    }
    return { stopped, memory };
  }

  ollamaBases() {
    const configured = String(process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434')
      .replace(/\/v1\/?$/, '')
      .replace(/\/$/, '');
    const bases = [ configured ];
    if (/127\.0\.0\.1|localhost/.test(configured)) {
      bases.push(configured.replace(/127\.0\.0\.1|localhost/, 'host.docker.internal'));
    }
    return bases;
  }

  async freeComfy() {
    try {
      const res = await fetch(`${this.comfyBase()}/free`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ unload_models: true, free_memory: true }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        this.ctx.logger.warn('[cartoon] free comfy %s', res.status);
        return 'failed';
      }
      return 'unloaded';
    } catch (err) {
      this.ctx.logger.warn('[cartoon] free comfy %s', err.message);
      return 'failed';
    }
  }

  async freeOllama() {
    let saw = false;
    for (const base of this.ollamaBases()) {
      try {
        const res = await fetch(`${base}/api/ps`, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) continue;
        saw = true;
        const body = await res.json().catch(() => ({}));
        const models = [ ...new Set((body.models || []).map(item => item.name || item.model).filter(Boolean)) ];
        if (!models.length) return 'idle';
        let failed = false;
        for (const model of models) {
          const payload = JSON.stringify({ model, keep_alive: 0, stream: false });
          const unload = await fetch(`${base}/api/generate`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: payload,
            signal: AbortSignal.timeout(8000),
          });
          if (unload.ok) continue;
          const chat = await fetch(`${base}/api/chat`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ model, messages: [], keep_alive: 0, stream: false }),
            signal: AbortSignal.timeout(8000),
          });
          if (!chat.ok) {
            failed = true;
            this.ctx.logger.warn('[cartoon] unload ollama %s %s', model, chat.status);
          }
        }
        return failed ? 'failed' : 'unloaded';
      } catch (err) {
        this.ctx.logger.warn('[cartoon] free ollama %s %s', base, err.message);
      }
    }
    return saw ? 'failed' : 'idle';
  }

  async releaseLocalMemory() {
    const comfy = await this.freeComfy();
    const ollama = await this.freeOllama();
    return { comfy, ollama };
  }

  async execute(task, text, images = [], options = {}) {
    if (await this.stopped(task, options.signal)) return task.reload();
    let workflowId;
    let workflowName = '';
    let refImages = [];
    try {
      if (options.workflowOverride) {
        workflowId = options.workflowOverride;
        const chosen = await this.choiceById(workflowId);
        workflowName = chosen.name || '';
        const expectVideo = [ 'video', 'i2v', 't2v', 'refmod' ].includes(task.kind);
        if (expectVideo && chosen.media !== 'video') throw new Error('请选择生视频工作流');
        if (!expectVideo && chosen.media !== 'image') throw new Error('请选择生图工作流');
        if (task.kind === 'refmod' && !String(chosen.name || '').includes('[RefMod]')) {
          throw new Error('这条工作流不能挂 RefMod 包');
        }
        if ((options.refmodIds || []).length) {
          refImages = await this.ctx.service.refmod.imageFiles(task.project_id, options.refmodIds || [], options.refmodPicks || null);
        }
      } else if (task.kind === 'refmod') {
        throw new Error('请选择一条 [RefMod] 工作流');
      } else {
        workflowId = await this.workflowIdFor(task.kind);
      }
    } catch (err) {
      if (await this.stopped(task, options.signal)) return task.reload();
      await task.update({ status: 'failed', error_message: err.message });
      return task.reload();
    }
    if (await this.stopped(task, options.signal)) return task.reload();
    const project = await this.ctx.model.Project.findByPk(task.project_id);
    const style = composeProjectStyle(project);
    const visual = [ 'image', 'video', 'i2v', 't2v', 'refmod' ].includes(task.kind);
    const styled = visual
      ? prependProjectStyle(text, style.visual_style_label, style.visual_style_prompt)
      : text;
    options.references = await this.archiveReferences(task, images, refImages);
    await this.rememberGeneration(task, workflowId, styled, options, workflowName);
    const depUrl = `${this.precheckBase()}/api/workflows/${workflowId}/dependencies`;
    this.ctx.logger.info('[cartoon] precheck GET %s', depUrl);
    let diff;
    try {
      const res = await fetch(depUrl, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`预检返回 ${res.status}`);
      diff = unwrap(await res.json());
    } catch (err) {
      if (await this.stopped(task, options.signal)) return task.reload();
      await task.update({
        status: 'failed',
        error_message: `连不上预检：${err.message}`,
        precheck_workflow_id: workflowId,
      });
      return task.reload();
    }

    if (!diff) {
      await task.update({
        status: 'failed',
        error_message: `连不上预检：依赖检测没有返回`,
        precheck_workflow_id: workflowId,
      });
      return task.reload();
    }

    const reason = blockingReason(diff, workflowId);
    if (reason) {
      await task.update({
        status: 'failed',
        error_message: reason,
        precheck_workflow_id: workflowId,
        precheck_gap: precheckGap(diff, workflowId),
      });
      return task.reload();
    }

    if (await this.stopped(task, options.signal)) return task.reload();
    let graph;
    try {
      graph = await this.bindWorkflow(workflowId, styled, images, refImages, options.seed, options.durationSec, options.negative, options.poseId, options.poseAngle);
      alignGraph(graph);
      applySize(graph, options.width, options.height);
      if (refImages.length) assertReferenceGraph(graph, refImages.length);
      if ([ 'video', 'i2v', 't2v', 'refmod' ].includes(task.kind)) {
        const enabled = options.faceRefine === true;
        const ready = await this.videoFaceReady();
        if (enabled && !ready) throw new Error('脸部修复节点还没加载，请先重启 ComfyUI');
        if (ready) {
          const wired = applyVideoFace(graph, enabled);
          if (enabled && !wired.applied && wired.reason !== 'director') {
            throw new Error('这条生视频工作流接不上脸部修复，可以关掉开关再生成');
          }
        }
      }
    } catch (err) {
      if (await this.stopped(task, options.signal)) return task.reload();
      await task.update({ status: 'failed', error_message: err.message, precheck_workflow_id: workflowId });
      return task.reload();
    }
    return this.submit(task, graph, workflowId, options.signal);
  }

  comfyContent(task, workflowName) {
    const name = String(workflowName || '');
    if (/反推/.test(name)) return '反推';
    if (task.kind === 'refmod' || /\[refmod\]/i.test(name)) return '图生视频';
    if ([ 'video', 't2v', 'i2v' ].includes(task.kind)) return /图生/.test(name) ? '图生视频' : '文生视频';
    if (/图生图/.test(name)) return '图生图';
    return '生图';
  }

  async submit(task, graph, workflowId, signal) {
    if (await this.stopped(task, signal)) return task.reload();
    const chain = this.ctx.state?.localChain || {};
    const brief = parseBrief(task.generation_brief) || {};
    const briefName = brief.workflow_name || '';
    const localModel = isLocalProfile(brief.model_profile || task.model_profile || 'comfy-local');
    let ticket = null;
    if (localModel) {
      try {
        ticket = await this.ctx.service.localQueue.acquire({
          projectId: task.project_id,
          chainId: chain.chainId || `shot:${task.shot_id || task.id}`,
          chainLabel: chain.chainLabel || '单镜生成',
          content: chain.content || this.comfyContent(task, briefName),
          shotId: task.shot_id,
          engine: 'comfy',
          signal,
        });
      } catch (err) {
        if (err?.stop) {
          await task.update({ status: 'cancelled', error_message: '已停止' });
          return task.reload();
        }
        throw err;
      }
    }
    const promptUrl = `${this.comfyBase()}/prompt`;
    this.ctx.logger.info('[cartoon] comfy POST %s', promptUrl);
    const submission = { prompt: submittedPrompt(graph) || graph, client_id: 'precheck-watch' };
    let submitted;
    try {
      const signals = [ AbortSignal.timeout(20000) ];
      if (ticket?.signal) signals.push(ticket.signal);
      else if (signal) signals.push(signal);
      const res = await fetch(promptUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(submission),
        signal: AbortSignal.any(signals),
      });
      submitted = await res.json();
      if (!res.ok || !submitted.prompt_id) {
        const message = submitted.error?.message || `ComfyUI 返回 ${res.status}`;
        throw new Error(message);
      }
    } catch (err) {
      if (ticket) this.ctx.service.localQueue.release(ticket);
      if (await this.stopped(task, signal)) return task.reload();
      await task.update({
        status: 'failed',
        error_message: `连不上 ComfyUI：${err.message}`,
        workflow_snapshot: submission,
        precheck_workflow_id: workflowId || task.precheck_workflow_id,
      });
      return task.reload();
    }

    if (await this.stopped(task, signal)) {
      await this.dropComfyPrompts([ submitted.prompt_id ]);
      if (ticket) this.ctx.service.localQueue.release(ticket);
      return task.reload();
    }
    if (ticket) {
      ticket.onCancel = () => this.dropComfyPrompts([ submitted.prompt_id ]);
      this.ctx.service.localQueue.attach(ticket, task.id);
    }
    const runningBrief = parseBrief(task.generation_brief) || {};
    const sent = briefFromSnapshot(submission);
    if (sent.positive) runningBrief.positive = sent.positive;
    runningBrief.started_at = new Date().toISOString();
    runningBrief.dual_sample = graphUsesDual(submission);
    await task.update({
      status: 'running',
      prompt_id: submitted.prompt_id,
      workflow_snapshot: submission,
      generation_brief: runningBrief,
      error_message: '',
      precheck_workflow_id: workflowId || task.precheck_workflow_id,
      precheck_gap: null,
    });
    return task.reload();
  }

  async liveProgress(promptIds) {
    const ids = [ ...new Set((promptIds || []).filter(Boolean)) ];
    if (!ids.length) return {};
    try {
      const res = await fetch(`${this.precheckBase()}/api/comfy/progress?prompt_id=${encodeURIComponent(ids.join(','))}`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return {};
      return unwrap(await res.json()) || {};
    } catch (err) {
      this.ctx.logger.warn('[cartoon] progress %s', err.message);
      return {};
    }
  }

  async settleProject(projectId) {
    const tasks = await this.ctx.model.Task.findAll({
      where: { project_id: projectId, status: 'running' },
      attributes: { exclude: [ 'workflow_snapshot' ] },
    });
    if (!tasks.length) return;
    const queue = await this.comfyQueue();
    for (const task of tasks) {
      await this.settleTask(task, queue);
    }
  }

  async comfyQueue() {
    try {
      const res = await fetch(`${this.comfyBase()}/queue`, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      this.ctx.logger.warn('[cartoon] queue %s', err.message);
      return null;
    }
  }

  promptPlace(queue, promptId) {
    if (!queue) return 'unknown';
    const running = queue.queue_running || [];
    const pending = queue.queue_pending || [];
    if (running.some(row => row?.[1] === promptId)) return 'running';
    if (pending.some(row => row?.[1] === promptId)) return 'pending';
    return 'gone';
  }

  releaseLocal(task) {
    if (task?.id) this.ctx.service.localQueue.releaseTask(task.id);
  }

  async settleTask(task, queue) {
    if (!task) return task;
    if ([ 'success', 'failed', 'cancelled' ].includes(task.status)) {
      await this.syncDirectorTake(task);
      this.releaseLocal(task);
      return task;
    }
    if (!task.prompt_id) return task;
    const historyUrl = `${this.comfyBase()}/history/${task.prompt_id}`;
    let item;
    try {
      const res = await fetch(historyUrl, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return task;
      const history = await res.json();
      item = history[task.prompt_id];
    } catch (err) {
      this.ctx.logger.warn('[cartoon] history %s %s', task.prompt_id, err.message);
      return task;
    }
    if (!item) {
      const place = this.promptPlace(queue, task.prompt_id);
      if (place !== 'gone') return task;
      const started = new Date(task.updatedAt || task.createdAt || 0).getTime();
      if (Number.isFinite(started) && Date.now() - started < 30000) return task;
      await task.update({ status: 'failed', error_message: 'ComfyUI 里已经没有这个任务，生成中断了' });
      const gone = await task.reload();
      await this.syncDirectorTake(gone);
      this.releaseLocal(gone);
      return gone;
    }
    const statusStr = item.status?.status_str;
    if (statusStr === 'error') {
      const messages = item.status?.messages || [];
      const found = messages.find(row => Array.isArray(row) && row[0] === 'execution_error');
      const detail = String(found?.[1]?.exception_message || '').replace(/\s+/g, ' ').trim().slice(0, 240);
      await task.update({ status: 'failed', error_message: detail ? `ComfyUI 执行失败：${detail}` : 'ComfyUI 执行失败' });
      const broken = await task.reload();
      await this.syncDirectorTake(broken);
      this.releaseLocal(broken);
      return broken;
    }
    if (!item.status?.completed && statusStr !== 'success') return task;

    const [ claimed ] = await this.ctx.model.Task.update(
      { status: 'saving' },
      { where: { id: task.id, status: 'running' } },
    );
    if (!claimed) return task.reload();

    try {
      const files = collectMedia(item.outputs);
      if (!files.length) throw new Error('ComfyUI 没有返回图片');
      for (const file of files) {
        const output = await this.saveOutput(task, file);
        if (output.media_kind === 'video') {
          try {
            await this.captureFrames(task, output);
          } catch (err) {
            this.ctx.logger.warn('[cartoon] frames %s', err.message);
          }
        }
      }
      const fresh = await task.reload();
      const brief = parseBrief(fresh.generation_brief) || {};
      const started = Date.parse(brief.started_at || fresh.created_at || fresh.createdAt || '') || Date.now();
      const finished = Date.now();
      brief.finished_at = new Date(finished).toISOString();
      brief.elapsed_ms = Math.max(0, finished - started);
      const [ saved ] = await this.ctx.model.Task.update(
        { status: 'success', error_message: '', generation_brief: brief },
        { where: { id: task.id, status: 'saving' } },
      );
      if (saved && task.shot_id) {
        await this.ctx.model.Shot.update({ upstream_stale: false }, { where: { id: task.shot_id } });
      }
    } catch (err) {
      await task.update({ status: 'failed', error_message: err.message });
    }
    this.releaseLocal(task);
    const settled = await task.reload();
    await this.syncDirectorTake(settled);
    return settled;
  }

  async syncDirectorTake(task) {
    if (!task?.take_id) return;
    const status = task.status === 'cancelled' ? 'stopped' : task.status;
    if (![ 'success', 'failed', 'stopped' ].includes(status)) return;
    await this.ctx.model.DirectorTake.update(
      { status },
      { where: { id: task.take_id, status: [ 'pending', 'queued', 'running', 'saving' ] } },
    );
  }

  async saveOutput(task, file) {
    const filename = path.basename(file.filename || '');
    if (!filename) throw new Error('产物文件名无效');
    const view = new URL('/view', `${this.comfyBase()}/`);
    view.searchParams.set('filename', file.filename);
    view.searchParams.set('subfolder', file.subfolder || '');
    view.searchParams.set('type', file.type || 'output');
    const res = await fetch(view, { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`拉取产物失败 ${res.status}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    if (!bytes.length) throw new Error('产物是空文件');
    const relative = path.join(String(task.project_id), String(task.id), filename);
    const root = outputRoot(this.app);
    const absolute = path.resolve(root, relative);
    const fromRoot = path.relative(root, absolute);
    if (fromRoot.startsWith('..') || path.isAbsolute(fromRoot)) throw new Error('产物路径越界');
    await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
    await fs.promises.writeFile(absolute, bytes);
    return this.ctx.model.Output.create({
      task_id: task.id,
      file_path: relative.split(path.sep).join('/'),
      media_kind: file.media_kind || 'image',
      version_stage: 'generated',
    });
  }

  assetAbsolute(projectId, referencePath) {
    const name = path.basename(String(referencePath || '').split('?')[0]);
    if (!name) return null;
    const relative = path.join('asset-files', String(projectId), name);
    const absolute = resolveInside(outputRoot(this.app), relative);
    if (!absolute || !fs.existsSync(absolute)) return null;
    return absolute;
  }

  async appendSceneSpace(projectId, assetIds, positive, options = {}) {
    const ids = [ ...new Set((assetIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) return positive;
    const rows = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, id: ids, kind: 'scene', disabled: false },
    });
    if (!rows.length) return positive;
    const byId = new Map(rows.map(row => [ row.id, row ]));
    const blocks = [];
    for (const id of ids) {
      const asset = byId.get(id);
      if (!asset) continue;
      if (String(positive || '').includes(`是场景「${asset.name}」的参考图`)) continue;
      if (options.useImages) {
        const selected = await this.ctx.service.refmod.selectedFiles(projectId, asset, options.picks || null);
        if (selected.length) continue;
      }
      const text = sceneSubmitText(asset);
      if (!text) continue;
      const block = `场景「${asset.name}」\n${text}`;
      const mark = text.slice(0, Math.min(48, text.length));
      if (mark && String(positive || '').includes(mark)) continue;
      blocks.push(block);
    }
    if (!blocks.length) return positive;
    return [ positive, blocks.join('\n') ].filter(Boolean).join('\n');
  }

  async withPictureFacts(projectId, entries) {
    const list = Array.isArray(entries) ? entries : [];
    const names = list.filter(item => item && !item.scene && item.name).map(item => String(item.name).trim());
    if (!names.length) return list;
    const cards = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, kind: 'character', disabled: false },
    });
    const byName = new Map(cards.map(card => [ String(card.name || '').trim(), card ]));
    return list.map(entry => {
      if (!entry || entry.scene || !entry.name) return entry;
      const fact = cardLine(byName.get(String(entry.name).trim()), true);
      return fact ? { ...entry, fact } : entry;
    });
  }

  referenceEntries(images) {
    const entries = [];
    const visit = file => {
      const label = String(file?.label || '').trim();
      if (!label || /帧$/.test(label)) return;
      const matched = label.match(/^(人物|角色|场景|道具)「([^」]+)」\s*(.*)$/);
      if (!matched) return;
      const extra = String(matched[3] || '').trim();
      entries.push({
        name: matched[2],
        scene: matched[1] === '场景',
        prop: matched[1] === '道具',
        note: extra || `${matched[1]}「${matched[2]}」设定总图`,
      });
    };
    (images || []).forEach(slot => {
      const listed = Array.isArray(slot?.files) ? slot.files : [];
      if (listed.length) listed.forEach(visit);
      else visit(slot);
    });
    return entries;
  }

  async voicesFromAssets(projectId, assetIds, choice, existing, inserts) {
    const slots = (choice?.images || []).filter(slot => slot.role === 'audio');
    if (!slots.length) return [];
    const taken = new Set((existing || []).map(item => item.slot_id || item.id).filter(Boolean));
    const open = slots.filter(slot => !taken.has(slot.id));
    if (!open.length) return [];
    const requested = [ ...new Set((assetIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    const pinned = (Array.isArray(inserts) ? inserts : [])
      .map(item => ({ slot_id: String(item?.slot_id || item?.id || ''), asset_id: Number(item?.asset_id) }))
      .filter(item => item.slot_id && item.asset_id > 0);
    const ids = [ ...new Set([ ...pinned.map(item => item.asset_id), ...requested ]) ];
    if (!ids.length) return [];
    const rows = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, id: ids, kind: 'character', disabled: false },
    });
    const byId = new Map(rows.map(row => [ row.id, row ]));
    let catalog;
    try {
      catalog = await this.ctx.service.voiceLibrary.catalog();
    } catch (err) {
      this.ctx.logger.warn('[cartoon] 音色库没有打开 %s', err.message);
      return [];
    }
    const byKey = new Map(catalog.rows.map(item => [ item.voice_key, item ]));
    const used = new Set();
    const files = [];
    const pushVoice = async (slot, asset) => {
      if (!slot || !asset || used.has(asset.id)) return false;
      const key = String(asset.voice_key || '').trim();
      const item = key ? byKey.get(key) : null;
      if (!item) return false;
      let voice;
      try {
        voice = await this.ctx.service.voiceLibrary.requireVoice(item.id);
      } catch (err) {
        this.ctx.logger.warn('[cartoon] 人物音色读不到 %s', err.message);
        return false;
      }
      const ext = path.extname(voice.absolute) || '.m4a';
      files.push({
        id: slot.id,
        slot_id: slot.id,
        filename: `voice-${files.length + 1}${ext}`,
        data_base64: fs.readFileSync(voice.absolute).toString('base64'),
        label: `人物「${asset.name}」音色`,
      });
      used.add(asset.id);
      return true;
    };
    for (const slot of open) {
      const pin = pinned.find(item => item.slot_id === slot.id);
      if (pin) await pushVoice(slot, byId.get(pin.asset_id));
    }
    const rest = open.filter(slot => !files.some(file => file.slot_id === slot.id));
    let cursor = 0;
    const queued = requested.map(id => byId.get(id)).filter(asset => asset && String(asset.voice_key || '').trim());
    for (const slot of rest) {
      while (cursor < queued.length) {
        const asset = queued[cursor];
        cursor += 1;
        if (await pushVoice(slot, asset)) break;
      }
    }
    return files;
  }

  async frameRefmodBundle(projectId, assetIds, picks, choice) {
    const slots = (choice?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
    if (!slots.length) return { slots: [], entries: [] };
    const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
    const cap = expanded
      ? Number(expanded.limit)
      : slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
    const ids = [ ...new Set((assetIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length || !cap) return { slots: [], entries: [] };
    const rows = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, id: ids, disabled: false },
    });
    const byId = new Map(rows.map(row => [ Number(row.id), row ]));
    const entries = [];
    const files = [];
    for (const id of ids) {
      const asset = byId.get(id);
      if (!asset || ![ 'character', 'scene', 'prop' ].includes(asset.kind)) continue;
      const packed = await this.ctx.service.refmod.filesForAsset(projectId, asset.id);
      const chosen = picks ? (picks[asset.id] ?? picks[String(asset.id)]) : null;
      const listed = Array.isArray(chosen)
        ? packed.filter(file => chosen.includes(file.filename))
        : (asset.kind === 'scene'
          ? (() => {
            const masters = packed.filter(file => String(file.note || '').includes('场景参考图'));
            if (masters.length) return masters;
            return packed.length ? [ packed[0] ] : [];
          })()
          : packed);
      const kindLabel = asset.kind === 'scene' ? '场景' : (asset.kind === 'prop' ? '道具' : '人物');
      for (const file of listed) {
        if (files.length >= cap) break;
        const note = String(file.note || '').trim();
        entries.push({
          name: asset.name,
          scene: asset.kind === 'scene',
          prop: asset.kind === 'prop',
          note: note || `${kindLabel}「${asset.name}」设定总图`,
        });
        files.push({
          filename: `ref-${files.length + 1}${file.ext || '.png'}`,
          data_base64: file.bytes.toString('base64'),
          label: `${kindLabel}「${asset.name}」${note}`,
        });
      }
    }
    if (!files.length) return { slots: [], entries: [] };
    const slot = slots[0];
    const images = slot.expand || slots.length === 1
      ? [{ id: slot.id, slot_id: slot.id, files }]
      : files.slice(0, slots.length).map((file, index) => ({
        id: slots[index].id,
        slot_id: slots[index].id,
        filename: file.filename,
        data_base64: file.data_base64,
        label: file.label,
      }));
    return { slots: images, entries };
  }

  async imagesFromAssets(projectId, assetIds, choice) {
    const slots = (choice?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
    if (!slots.length) return [];
    const ids = [ ...new Set((assetIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) return [];
    const rows = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, id: ids, disabled: false },
    });
    const byId = new Map(rows.map(row => [ row.id, row ]));
    const files = [];
    ids.forEach(id => {
      const asset = byId.get(id);
      if (!asset || ![ 'character', 'scene', 'prop' ].includes(asset.kind)) return;
      const absolute = this.assetAbsolute(projectId, asset.reference_path);
      if (!absolute) return;
      const ext = path.extname(absolute) || '.png';
      const kind = asset.kind === 'scene' ? '场景' : (asset.kind === 'prop' ? '道具' : '人物');
      files.push({
        filename: `ref-${files.length + 1}${ext}`,
        data_base64: fs.readFileSync(absolute).toString('base64'),
        label: `${kind}「${asset.name}」`,
      });
    });
    if (!files.length) return [];
    const slot = slots[0];
    if (slot.expand || slots.length === 1) return [{ id: slot.id, slot_id: slot.id, files }];
    return files.slice(0, slots.length).map((file, index) => ({
      id: slots[index].id,
      slot_id: slots[index].id,
      filename: file.filename,
      data_base64: file.data_base64,
      label: file.label,
    }));
  }

  flattenReferenceFiles(images, refImages) {
    const rows = [];
    const push = file => {
      const decoded = decodeReference(file);
      if (!decoded) return;
      rows.push(decoded);
    };
    (images || []).forEach(slot => {
      const listed = Array.isArray(slot?.files) ? slot.files : [];
      if (listed.length) listed.forEach(push);
      else push(slot);
    });
    (refImages || []).forEach(file => push({
      ...file,
      label: file?.label || (file?.pack ? `参考图「${file.pack}」` : ''),
    }));
    return rows;
  }

  async archiveReferences(task, images, refImages) {
    const rows = this.flattenReferenceFiles(images, refImages);
    if (!rows.length) return [];
    try {
      const relativeDir = path.join('generation-refs', String(task.id));
      const absoluteDir = resolveInside(outputRoot(this.app), relativeDir);
      if (!absoluteDir) return [];
      await fs.promises.mkdir(absoluteDir, { recursive: true });
      const saved = [];
      for (let index = 0; index < rows.length; index += 1) {
        const name = `${index + 1}${rows[index].ext}`;
        await fs.promises.writeFile(path.join(absoluteDir, name), rows[index].bytes);
        saved.push({
          label: rows[index].label,
          file: path.join(relativeDir, name).split(path.sep).join('/'),
        });
      }
      return saved;
    } catch (err) {
      this.ctx.logger.warn('[cartoon] archive references %s', err.message);
      return [];
    }
  }

  inferFramePart(task, prompt) {
    const stored = task.generation?.part;
    if (stored === 'start' || stored === 'end') return stored;
    const text = String(task.generation?.positive || '');
    const start = String(prompt?.frame_start_zh || '').trim();
    const end = String(prompt?.frame_end_zh || '').trim();
    const tail = value => (value.length >= 12 ? value.slice(-40) : '');
    const startHit = Boolean(tail(start) && text.includes(tail(start)));
    const endHit = Boolean(tail(end) && text.includes(tail(end)));
    if (startHit && !endHit) return 'start';
    if (endHit && !startHit) return 'end';
    return '';
  }

  frameSlice(task) {
    return {
      id: task.id,
      status: task.status,
      operator_name: task.operator_name || '',
      error_message: task.error_message || '',
      generation: task.generation,
      outputs: task.outputs || [],
      created_at: task.created_at || task.createdAt || null,
      updated_at: task.updated_at || task.updatedAt || null,
    };
  }

  linkFrameViews(taskViews, promptByShot) {
    const videoKinds = new Set([ 'video', 'i2v', 't2v', 'refmod' ]);
    const byId = new Map(taskViews.map(item => [ Number(item.id), item ]));
    const byShot = new Map();
    taskViews.forEach(item => {
      const key = String(item.shot_id || '');
      if (!byShot.has(key)) byShot.set(key, []);
      byShot.get(key).push(item);
    });
    for (const rows of byShot.values()) {
      rows.sort((a, b) => Number(a.id) - Number(b.id));
      const prompt = promptByShot?.get(rows[0]?.shot_id) || null;
      let carried = { start: null, end: null };
      let pending = [];
      rows.forEach(row => {
        if (row.kind === 'image') {
          pending.push(row);
          return;
        }
        if (!videoKinds.has(row.kind)) return;
        const assigned = { start: null, end: null };
        const loose = [];
        pending.forEach(item => {
          const part = this.inferFramePart(item, prompt);
          if (part === 'start' && !assigned.start) assigned.start = item;
          else if (part === 'end' && !assigned.end) assigned.end = item;
          else loose.push(item);
        });
        loose.forEach(item => {
          if (!assigned.start) assigned.start = item;
          else if (!assigned.end) assigned.end = item;
        });
        const explicit = row.generation?.frames || {};
        const explicitStart = byId.get(Number(explicit.start_task_id));
        const explicitEnd = byId.get(Number(explicit.end_task_id));
        if (explicitStart) assigned.start = explicitStart;
        if (explicitEnd) assigned.end = explicitEnd;
        if (assigned.start) carried.start = assigned.start;
        if (assigned.end) carried.end = assigned.end;
        pending = [];
        row.generation = {
          ...row.generation,
          frame_start: carried.start ? this.frameSlice(carried.start) : null,
          frame_end: carried.end ? this.frameSlice(carried.end) : null,
        };
      });
    }
    return taskViews;
  }

  async sendReference(taskId, index) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task) this.ctx.throw(404, '记录不存在');
    const brief = parseBrief(task.generation_brief);
    const item = Array.isArray(brief?.references) ? brief.references[Number(index)] : null;
    if (!item?.file) this.ctx.throw(404, '参考图不存在');
    const absolute = resolveInside(outputRoot(this.app), item.file);
    if (!absolute || !fs.existsSync(absolute)) this.ctx.throw(404, '参考图不在磁盘上');
    const ext = path.extname(absolute).toLowerCase();
    this.ctx.type = ext === '.jpg' || ext === '.jpeg' ? 'jpeg' : (ext === '.webp' ? 'webp' : 'png');
    this.ctx.body = fs.createReadStream(absolute);
  }

  async sendFile(outputId) {
    const output = await this.ctx.model.Output.findByPk(outputId);
    if (!output?.file_path) this.ctx.throw(404, '产物不存在');
    const root = outputRoot(this.app);
    const absolute = resolveInside(root, output.file_path);
    if (!absolute) this.ctx.throw(400, '产物路径无效');
    if (!fs.existsSync(absolute)) this.ctx.throw(404, '产物文件不在磁盘上');
    const stat = fs.statSync(absolute);
    const ext = path.extname(absolute).toLowerCase();
    this.ctx.set('Accept-Ranges', 'bytes');
    this.ctx.type = ext === '.mp4' || ext === '.webm' ? ext.slice(1) : 'png';
    const range = this.ctx.get('range');
    if (!range) {
      this.ctx.set('Content-Length', String(stat.size));
      this.ctx.body = fs.createReadStream(absolute);
      return;
    }
    const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
    const unsatisfied = () => {
      this.ctx.status = 416;
      this.ctx.set('Content-Range', `bytes */${stat.size}`);
      this.ctx.body = '';
    };
    if (!match || stat.size <= 0) {
      unsatisfied();
      return;
    }
    let start;
    let end;
    if (match[1] === '' && match[2] !== '') {
      const suffix = Number(match[2]);
      start = Math.max(0, stat.size - suffix);
      end = stat.size - 1;
    } else {
      start = match[1] === '' ? 0 : Number(match[1]);
      end = match[2] === '' ? stat.size - 1 : Number(match[2]);
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
      unsatisfied();
      return;
    }
    end = Math.min(end, stat.size - 1);
    this.ctx.status = 206;
    this.ctx.set('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    this.ctx.set('Content-Length', String(end - start + 1));
    this.ctx.body = fs.createReadStream(absolute, { start, end });
  }

  async removeOutput(outputId) {
    const output = await this.ctx.model.Output.findByPk(outputId);
    if (!output) this.ctx.throw(404, '产物不存在');
    const task = output.task_id ? await this.ctx.model.Task.findByPk(output.task_id) : null;
    if (task && [ 'queued', 'running', 'saving' ].includes(task.status)) {
      this.ctx.throw(400, '正在生成的产物不能删除');
    }
    if (output.file_path) {
      const absolute = resolveInside(outputRoot(this.app), output.file_path);
      if (absolute && fs.existsSync(absolute)) await fs.promises.unlink(absolute);
    }
    const taskId = output.task_id;
    await output.destroy();
    if (taskId) {
      const left = await this.ctx.model.Output.count({ where: { task_id: taskId } });
      if (!left && task && ![ 'queued', 'running', 'saving' ].includes(task.status)) {
        await task.destroy();
      }
    }
    return { id: Number(outputId) };
  }

  async removeOutputs(ids) {
    const unique = [ ...new Set((Array.isArray(ids) ? ids : []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!unique.length) this.ctx.throw(400, '请选择产物');
    if (unique.length > 200) this.ctx.throw(400, '一次最多删除 200 条');
    const deleted = [];
    const skipped = [];
    for (const id of unique) {
      try {
        await this.removeOutput(id);
        deleted.push(id);
      } catch (err) {
        const status = Number(err.status || err.statusCode || 500);
        if (status === 400 || status === 404) {
          skipped.push({ id, reason: err.message || '没有删除' });
          continue;
        }
        throw err;
      }
    }
    return { deleted, skipped };
  }

  async rememberGeneration(task, workflowId, positive, options, workflowName) {
    try {
      const ids = [ ...new Set((options.assetIds || []).map(id => Number(id)).filter(id => id > 0)) ];
      let assets = [];
      if (ids.length) {
        const rows = await this.ctx.model.Asset.findAll({
          where: { project_id: task.project_id, id: ids },
        });
        const byId = new Map(rows.map(row => [ row.id, row ]));
        assets = ids.filter(id => byId.has(id)).map(id => {
          const row = byId.get(id);
          return { id: row.id, name: row.name, kind: row.kind };
        });
      }
      let name = workflowName || '';
      if (!name && workflowId) {
        try {
          const rows = await this.choices();
          name = rows.find(item => item.id === Number(workflowId))?.name || '';
        } catch (err) {
          this.ctx.logger.warn('[cartoon] workflow name %s', err.message);
        }
      }
      await task.update({
        precheck_workflow_id: workflowId || task.precheck_workflow_id,
        generation_brief: {
          workflow_id: workflowId || null,
          workflow_name: name,
          positive: String(positive || ''),
          negative: String(options.negative || ''),
          assets,
          seed: Number.isSafeInteger(options.seed) ? options.seed : null,
          duration_sec: Number(options.durationSec) > 0 ? Number(options.durationSec) : null,
          part: options.part || '',
          prompt_model: String(options.promptModel || '').trim().slice(0, 80),
          width: Number(options.width) > 0 ? Number(options.width) : null,
          height: Number(options.height) > 0 ? Number(options.height) : null,
          references: Array.isArray(options.references) ? options.references : [],
          frames: options.frames || null,
          chain_batch: chainBatchOf(options.chainBatch),
          chain_end: options.chainEnd !== false,
          face_refine: options.part === 'video' ? options.faceRefine === true : null,
        },
      });
    } catch (err) {
      this.ctx.logger.warn('[cartoon] generation brief %s', err.message);
    }
  }

  presentTask(task) {
    const json = task.toJSON ? task.toJSON() : { ...task };
    const stored = parseBrief(json.generation_brief);
    const extracted = briefFromSnapshot(json.workflow_snapshot);
    const positive = stored?.positive || extracted.positive || '';
    const recorded = Array.isArray(stored?.assets);
    const mentioned = recorded ? [] : mentionsInPrompt(positive);
    const generation = {
      workflow_id: stored?.workflow_id || json.precheck_workflow_id || null,
      workflow_name: stored?.workflow_name || '',
      dual_sample: dualFlag(stored?.dual_sample) ?? dualFlag(json.dual_sample),
      positive,
      negative: stored?.negative || extracted.negative || '',
      assets: recorded ? stored.assets : mentioned,
      assets_recorded: recorded,
      assets_from_prompt: !recorded && mentioned.length > 0,
      seed: stored?.seed ?? extracted.seed ?? null,
      duration_sec: stored?.duration_sec ?? null,
      elapsed_ms: Number(stored?.elapsed_ms) > 0 ? Number(stored.elapsed_ms) : null,
      started_at: stored?.started_at || null,
      finished_at: stored?.finished_at || null,
      part: stored?.part || '',
      prompt_model: String(stored?.prompt_model || '').trim(),
      width: stored?.width || null,
      height: stored?.height || null,
      references: Array.isArray(stored?.references)
        ? stored.references.map((item, index) => ({ label: String(item?.label || '参考图'), index }))
        : [],
      frames: stored?.frames && typeof stored.frames === 'object' ? {
        start_task_id: Number(stored.frames.start_task_id) || null,
        end_task_id: Number(stored.frames.end_task_id) || null,
      } : null,
      line: stored?.line || '',
      precheck_run_id: stored?.precheck_run_id || '',
      director: stored?.line === 'director' ? (stored.director || null) : null,
      face_refine: stored?.face_refine === true ? true : (stored?.face_refine === false ? false : null),
    };
    const flagged = json.has_workflow_snapshot;
    const hasWorkflow = flagged === true || flagged === 't' || flagged === 'true'
      || Boolean(json.workflow_snapshot && typeof json.workflow_snapshot === 'object' && Object.keys(json.workflow_snapshot).length);
    delete json.has_workflow_snapshot;
    delete json.workflow_snapshot;
    delete json.generation_brief;
    delete json.dual_sample;
    return { ...json, generation, has_workflow: hasWorkflow };
  }

  async workflowOf(taskId) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task) this.ctx.throw(404, '产物不存在');
    return {
      id: task.id,
      submitted: task.workflow_snapshot || null,
    };
  }

  async removeTask(taskId) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task) this.ctx.throw(404, '产物不存在');
    if ([ 'queued', 'running', 'saving' ].includes(task.status)) {
      this.ctx.throw(400, '正在生成的产物不能删除');
    }
    const outputs = await this.ctx.model.Output.findAll({ where: { task_id: task.id } });
    for (const output of outputs) {
      if (output.file_path) {
        const absolute = resolveInside(outputRoot(this.app), output.file_path);
        if (absolute && fs.existsSync(absolute)) await fs.promises.unlink(absolute);
      }
      await output.destroy();
    }
    await task.destroy();
    return { id: Number(taskId) };
  }
}

module.exports = GenerateService;
