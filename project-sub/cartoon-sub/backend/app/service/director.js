'use strict';

const fs = require('fs');
const path = require('path');
const Service = require('egg').Service;
const { outputRoot, resolveInside } = require('../lib/mediaPaths');
const { composeProjectStyle } = require('../lib/cartoonMeta');
const { prependProjectStyle, stripEmbeddedStyle } = require('../lib/framePrompt');

const TASK_TYPES = [ 't2v', 'i2v', 'fl2v', 'r2v', 'v2v', 'rv2v', 'mixed' ];

function placeDirectorStyle(taskType, shared, segments, label, prompt) {
  const concat = taskType === 't2v' || taskType === 'r2v';
  const cleanShared = stripEmbeddedStyle(shared, label, prompt);
  segments.forEach(item => {
    const body = stripEmbeddedStyle(item.prompt, label, prompt);
    item.prompt = concat ? body : prependProjectStyle(body, label, prompt);
  });
  return concat ? prependProjectStyle(cleanShared, label, prompt) : cleanShared;
}

function unwrap(body) {
  if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'data')) return body.data;
  return body;
}

function segmentRecords(view) {
  const slots = Array.isArray(view?.slots) ? view.slots : [];
  return (view?.segments || []).map((item, index) => {
    const own = slots.filter(slot => slot.segment_id && slot.segment_id === item.id);
    const names = kind => own.filter(slot => slot.kind === kind).map(slot => String(slot.label || '').trim()).filter(Boolean);
    return {
      index: index + 1,
      segment_id: item.id,
      shot_id: item.shot_id,
      shot_code: item.shot_code,
      prompt: item.prompt || '',
      duration_ms: item.duration_ms,
      has_start: Boolean(item.start_path),
      has_end: Boolean(item.end_path),
      pictures: names('picture'),
      audios: names('audio'),
    };
  });
}

function filePayload(absolute, filename) {
  const bytes = fs.readFileSync(absolute);
  const ext = path.extname(filename || absolute).toLowerCase();
  const video = [ '.mp4', '.webm', '.mov' ].includes(ext);
  const audio = [ '.mp3', '.wav', '.flac', '.m4a', '.ogg', '.aac' ].includes(ext);
  return {
    filename: path.basename(filename || absolute),
    data_base64: bytes.toString('base64'),
    kind: video ? 'video' : (audio ? 'audio' : 'image'),
  };
}

function existingFrame(app, relative) {
  const absolute = resolveInside(outputRoot(app), relative);
  return absolute && fs.existsSync(absolute) ? relative : '';
}

function isPictureSlot(slot) {
  return slot && slot.kind !== 'audio' && slot.kind !== 'video';
}

function picturesByAsset(slots) {
  const byAsset = new Map();
  const loose = [];
  (slots || []).forEach(slot => {
    if (!isPictureSlot(slot)) return;
    const id = Number(slot.asset_id) || 0;
    if (!id) {
      loose.push(slot);
      return;
    }
    const list = byAsset.get(id) || [];
    list.push(slot);
    byAsset.set(id, list);
  });
  return { byAsset, loose };
}

function choosePictureSlots(relatedIds, segmentSlots, sharedSlots) {
  const own = picturesByAsset(segmentSlots);
  const shared = picturesByAsset(sharedSlots);
  const order = [];
  const seen = new Set();
  const pushId = id => {
    const key = Number(id) || 0;
    if (!key || seen.has(key)) return;
    seen.add(key);
    order.push(key);
  };
  (relatedIds || []).forEach(pushId);
  own.byAsset.forEach((_rows, id) => pushId(id));
  const chosen = [];
  order.forEach(id => {
    const rows = (own.byAsset.get(id) || []).length ? own.byAsset.get(id) : (shared.byAsset.get(id) || []);
    chosen.push(...rows);
  });
  chosen.push(...own.loose);
  if (!chosen.length) chosen.push(...shared.loose);
  return chosen.slice(0, 9);
}

function referenceWho(kind, name) {
  if (kind === 'scene') return `场景「${name}」`;
  if (kind === 'prop') return `道具「${name}」`;
  return `角色「${name}」`;
}

function referenceLock(pictures, startIndex = 1, mode = 'refs') {
  const lines = [];
  const origin = Number(startIndex) > 0 ? Number(startIndex) : 1;
  let index = 0;
  while (index < pictures.length) {
    const name = String(pictures[index].label || '参考').trim() || '参考';
    const kind = String(pictures[index].assetKind || '');
    let next = index + 1;
    while (next < pictures.length) {
      const other = String(pictures[next].label || '参考').trim() || '参考';
      if (other !== name || String(pictures[next].assetKind || '') !== kind) break;
      next += 1;
    }
    const who = referenceWho(kind, name);
    const numbers = [];
    for (let cursor = index; cursor < next; cursor += 1) {
      const offset = Number.isInteger(Number(pictures[cursor].index)) ? Number(pictures[cursor].index) : cursor;
      const number = origin + offset;
      numbers.push(number);
      const note = String(pictures[cursor].note || '').trim();
      if (note) lines.push(`<Picture ${number}>：${note}`);
      lines.push(`<Picture ${number}> 是${who}的参考图`);
    }
    lines.push(`这些图都是${who}，按每张图自己的说明使用，不要互相替代`);
    lines.push(`文中的「${name}」外貌使用 ${numbers.map(number => `<Picture ${number}>`).join(' ')}`);
    index = next;
  }
  if (mode === 'start') {
    lines.push('人物以首帧为准。这些参考图只补首帧里没露出的脸、体态和衣服，不要改掉首帧已经看见的人。正文里的外貌描写让位于首帧和参考图。');
  } else if (mode === 'continue') {
    lines.push('这一段接上一段结尾。人物沿上一段的脸和衣服。这些参考图用来拉回偏离的部分。正文不要另写一套外貌。');
  } else {
    lines.push('脸、发型、体态和常服以这些参考图为准。正文里的外貌描写让位于参考图，不要另画一张脸或另一套常服。');
  }
  return lines.join('\n');
}

function pictureAnchor(item, index, taskType, continuity) {
  const later = index > 0;
  const freshStart = taskType === 'i2v' && Boolean(item.startImage);
  const motion = Boolean(continuity) && !freshStart && later;
  const keepStart = Boolean(item.startImage) && !motion;
  const keepEnd = Boolean(item.endImage);
  let start = 1;
  if (keepStart) start += 1;
  if (keepEnd) start += 1;
  const mode = keepStart ? 'start' : (motion ? 'continue' : 'refs');
  return { start, mode };
}

function lockPictures(segments, taskType, continuity) {
  const subject = taskType === 't2v' || taskType === 'i2v' || taskType === 'fl2v' || taskType === 'mixed';
  segments.forEach((item, index) => {
    if (!item.pictures.length || /<Picture\s+\d+/i.test(item.prompt || '')) return;
    if (subject) {
      const anchor = pictureAnchor(item, index, taskType, continuity);
      item.prompt = `${referenceLock(item.pictures, anchor.start, anchor.mode)}\n${item.prompt || ''}`.trim();
      return;
    }
    item.prompt = `${referenceLock(item.pictures, 1, 'refs')}\n${item.prompt || ''}`.trim();
  });
}

function submittedRecords(segments) {
  return (segments || []).map((item, index) => ({
    index: index + 1,
    segment_id: item.segment_id,
    shot_id: item.shot_id,
    shot_code: item.shot_code,
    prompt: item.prompt || '',
    duration_ms: Math.round((Number(item.durationSec) > 0 ? Number(item.durationSec) : 5) * 1000),
    has_start: Boolean(item.startImage),
    has_end: Boolean(item.endImage),
    pictures: (item.pictures || []).map(pic => {
      const label = String(pic.label || '参考').trim() || '参考';
      const note = String(pic.note || '').trim();
      return note ? `${label}（${note}）` : label;
    }),
    audios: (item.audios || []).map(pic => String(pic.label || '').trim()).filter(Boolean),
  }));
}

function refmodImages(pack) {
  let names = [];
  let notes = {};
  try {
    const parsed = JSON.parse(pack.images || '[]');
    names = Array.isArray(parsed) ? parsed : [];
  } catch {
    names = [];
  }
  try {
    const parsed = JSON.parse(pack.image_notes || '{}');
    notes = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    notes = {};
  }
  return names.map(item => {
    const raw = typeof item === 'string' ? item : (item?.file || item?.name || '');
    const name = path.basename(String(raw || ''));
    if (!name) return null;
    return { name, note: String(notes[name] || '').slice(0, 80), packId: pack.id };
  }).filter(Boolean);
}

class DirectorService extends Service {
  precheckBase() {
    return this.config.precheck.baseUrl.replace(/\/$/, '');
  }

  async list(projectId) {
    const takes = await this.ctx.model.DirectorTake.findAll({
      where: { project_id: Number(projectId) },
      order: [[ 'created_at', 'ASC' ], [ 'id', 'ASC' ]],
    });
    const views = [];
    for (const take of takes) views.push(await this.present(take));
    return views;
  }

  async present(take) {
    const row = take.toJSON ? take.toJSON() : take;
    const segments = await this.ctx.model.DirectorSegment.findAll({
      where: { take_id: row.id },
      order: [[ 'sort_order', 'ASC' ], [ 'id', 'ASC' ]],
    });
    const slots = await this.ctx.model.DirectorSlot.findAll({
      where: { take_id: row.id },
      order: [[ 'id', 'ASC' ]],
    });
    const tasks = await this.ctx.model.Task.findAll({
      where: { take_id: row.id },
      order: [[ 'id', 'DESC' ]],
      attributes: { exclude: [ 'workflow_snapshot' ] },
    });
    const task = tasks.find(item => item.id === row.task_id) || tasks[0] || null;
    const taskIds = tasks.map(item => item.id);
    const outputs = taskIds.length
      ? await this.ctx.model.Output.findAll({ where: { task_id: taskIds }, order: [[ 'id', 'DESC' ]] })
      : [];
    const taskById = new Map(tasks.map(item => [ item.id, item ]));
    const style = composeProjectStyle(await this.ctx.model.Project.findByPk(row.project_id));
    const label = style.visual_style_label;
    const essay = style.visual_style_prompt;
    return {
      ...row,
      shared_prompt: stripEmbeddedStyle(row.shared_prompt, label, essay),
      segments: segments.map(item => {
        const json = item.toJSON();
        json.prompt = stripEmbeddedStyle(json.prompt, label, essay);
        return json;
      }),
      slots: slots.map(item => item.toJSON()),
      task: task ? task.toJSON() : null,
      outputs: outputs.map(item => ({
        ...item.toJSON(),
        task_status: taskById.get(item.task_id)?.status || '',
      })),
    };
  }

  async candidates(projectId, importId) {
    const where = { project_id: Number(projectId) };
    if (Number(importId) > 0) where.import_id = Number(importId);
    const shots = await this.ctx.model.Shot.findAll({ where, order: [[ 'list_order', 'ASC' ], [ 'id', 'ASC' ]] });
    const shotIds = shots.map(item => item.id);
    const prompts = shotIds.length
      ? await this.ctx.model.Prompt.findAll({ where: { shot_id: shotIds } })
      : [];
    const bindings = shotIds.length
      ? await this.ctx.model.ShotBinding.findAll({ where: { shot_id: shotIds } })
      : [];
    const assetIds = [ ...new Set(bindings.map(item => item.asset_id)) ];
    const assets = assetIds.length
      ? await this.ctx.model.Asset.findAll({ where: { id: assetIds } })
      : [];
    const promptByShot = new Map(prompts.map(item => [ item.shot_id, item ]));
    const packs = assetIds.length
      ? await this.ctx.model.Refmod.findAll({ where: { project_id: Number(projectId), asset_id: assetIds } })
      : [];
    const imagesByAsset = new Map();
    packs.forEach(pack => {
      const list = imagesByAsset.get(pack.asset_id) || [];
      list.push(...refmodImages(pack));
      imagesByAsset.set(pack.asset_id, list);
    });
    const assetById = new Map(assets.map(item => [ item.id, item ]));
    const style = composeProjectStyle(await this.ctx.model.Project.findByPk(projectId));
    return shots.map(shot => {
      const prompt = promptByShot.get(shot.id);
      const used = bindings.filter(item => item.shot_id === shot.id).map(item => {
        const asset = assetById.get(item.asset_id);
        return asset ? {
          id: asset.id,
          name: asset.name,
          kind: asset.kind,
          images: imagesByAsset.get(asset.id) || [],
        } : null;
      }).filter(Boolean);
      return {
        id: shot.id,
        shot_code: shot.shot_code || '',
        scene_index: Number.isInteger(Number(shot.scene_index)) && Number(shot.scene_index) > 0 ? Number(shot.scene_index) : 0,
        scene_label: String(shot.scene_label || '').trim(),
        description: shot.description || '',
        dialogue: shot.dialogue || '',
        duration_ms: shot.duration_ms || 0,
        prompt: stripEmbeddedStyle(prompt?.positive_zh || '', style.visual_style_label, style.visual_style_prompt),
        start_path: shot.manual_frame_path || shot.first_frame_path || '',
        end_path: existingFrame(this.app, `frames/${shot.project_id}/${shot.id}/end.png`),
        assets: used,
      };
    });
  }

  async save(projectId, payload, takeId) {
    const taskType = TASK_TYPES.includes(payload.task_type) ? payload.task_type : 't2v';
    const fields = {
      project_id: Number(projectId),
      import_id: Number(payload.import_id) > 0 ? Number(payload.import_id) : null,
      precheck_workflow_id: Number(payload.precheck_workflow_id) > 0 ? Number(payload.precheck_workflow_id) : null,
      title: String(payload.title || '').trim() || '导演台组合',
      task_type: taskType,
      width: Number(payload.width) > 0 ? Number(payload.width) : 864,
      height: Number(payload.height) > 0 ? Number(payload.height) : 480,
      fps: Number(payload.fps) > 0 ? Number(payload.fps) : 24,
      steps: Number(payload.steps) > 0 ? Number(payload.steps) : 25,
      cfg: Number.isFinite(Number(payload.cfg)) ? Number(payload.cfg) : 1,
      sampler: String(payload.sampler || 'res_multistep'),
      scheduler: String(payload.scheduler || 'simple'),
      shift_video: Number(payload.shift_video) > 0 ? Number(payload.shift_video) : 12,
      shift_audio: Number(payload.shift_audio) > 0 ? Number(payload.shift_audio) : 3,
      seed: String(payload.seed || ''),
      ref_max_size: Number(payload.ref_max_size) > 0 ? Number(payload.ref_max_size) : 864,
      shared_prompt: String(payload.shared_prompt || ''),
      face_refine: payload.face_refine !== false,
      continuity_enabled: payload.continuity_enabled !== false,
      face_confidence: Number(payload.face_confidence) > 0 ? Number(payload.face_confidence) : 0.35,
      face_denoise: Number(payload.face_denoise) > 0 ? Number(payload.face_denoise) : 0.4,
      face_steps: Number(payload.face_steps) > 0 ? Number(payload.face_steps) : 8,
      audio_mode: [ 'generate', 'source', 'mute' ].includes(payload.audio_mode) ? payload.audio_mode : 'generate',
      draft_source: payload.draft_source === 'model' ? 'model' : 'manual',
    };
    let take;
    if (takeId) {
      take = await this.ctx.model.DirectorTake.findByPk(takeId);
      if (!take || take.project_id !== Number(projectId)) this.ctx.throw(404, '导演台组合不存在');
      await take.update(fields);
    } else {
      take = await this.ctx.model.DirectorTake.create({ ...fields, status: 'draft' });
    }
    await this.ctx.model.DirectorSegment.destroy({ where: { take_id: take.id } });
    await this.ctx.model.DirectorSlot.destroy({ where: { take_id: take.id } });
    const segments = Array.isArray(payload.segments) ? payload.segments : [];
    for (let index = 0; index < segments.length; index += 1) {
      const item = segments[index];
      const segment = await this.ctx.model.DirectorSegment.create({
        take_id: take.id,
        sort_order: index,
        shot_id: Number(item.shot_id) > 0 ? Number(item.shot_id) : null,
        shot_code: String(item.shot_code || ''),
        prompt: String(item.prompt || ''),
        duration_ms: Number(item.duration_ms) > 0 ? Number(item.duration_ms) : 5000,
        start_path: String(item.start_path || ''),
        end_path: String(item.end_path || ''),
      });
      for (const slot of item.slots || []) {
        await this.ctx.model.DirectorSlot.create({
          take_id: take.id,
          segment_id: segment.id,
          kind: slot.kind === 'audio' ? 'audio' : (slot.kind === 'video' ? 'video' : 'picture'),
          slot_index: Number(slot.slot_index) || 0,
          asset_id: Number(slot.asset_id) > 0 ? Number(slot.asset_id) : null,
          file_path: String(slot.file_path || ''),
          label: String(slot.label || ''),
        });
      }
    }
    for (const slot of payload.slots || []) {
      await this.ctx.model.DirectorSlot.create({
        take_id: take.id,
        segment_id: null,
        kind: slot.kind === 'audio' ? 'audio' : (slot.kind === 'video' ? 'video' : 'picture'),
        slot_index: Number(slot.slot_index) || 0,
        asset_id: Number(slot.asset_id) > 0 ? Number(slot.asset_id) : null,
        file_path: String(slot.file_path || ''),
        label: String(slot.label || ''),
      });
    }
    return this.present(await take.reload());
  }

  readFile(relative) {
    const root = outputRoot(this.app);
    const absolute = resolveInside(root, relative);
    if (!absolute || !fs.existsSync(absolute)) return null;
    return filePayload(absolute, relative);
  }

  async assetFile(assetId) {
    const asset = await this.ctx.model.Asset.findByPk(assetId);
    if (!asset) return null;
    const relative = asset.front_path || asset.reference_path || asset.side_path || '';
    if (!relative) return null;
    return this.readFile(relative);
  }

  async slotPayload(slot) {
    if (slot.file_path) return this.readFile(slot.file_path);
    if (slot.asset_id) return this.assetFile(slot.asset_id);
    return null;
  }

  async generate(takeId) {
    const take = await this.ctx.model.DirectorTake.findByPk(takeId);
    if (!take) this.ctx.throw(404, '导演台组合不存在');
    if (!take.precheck_workflow_id) this.ctx.throw(400, '先选择导演台工作流');
    const view = await this.present(take);
    if (!view.segments.length) this.ctx.throw(400, '先选择镜头');
    if ((take.task_type === 'v2v' || take.task_type === 'rv2v') && !view.slots.some(item => !item.segment_id && item.kind === 'video' && item.file_path)) {
      this.ctx.throw(400, '原视频改写需要选择一条已有成片');
    }
    const task = await this.ctx.model.Task.create({
      project_id: take.project_id,
      shot_id: null,
      take_id: take.id,
      kind: 'video',
      status: 'queued',
      precheck_workflow_id: take.precheck_workflow_id,
      generation_brief: {
        line: 'director',
        workflow_id: take.precheck_workflow_id,
        director: {
          title: take.title,
          task_type: take.task_type,
          segments: segmentRecords(view),
        },
      },
    });
    await take.update({ status: 'queued', task_id: task.id });
    const app = this.app;
    setImmediate(() => {
      app.createAnonymousContext().service.director.submitQueued(take.id, task.id).catch(err => {
        app.logger.error('[cartoon] director queue %s', err.message);
      });
    });
    return this.present(await take.reload());
  }

  async submitQueued(takeId, taskId) {
    const take = await this.ctx.model.DirectorTake.findByPk(takeId);
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!take || !task || task.status !== 'queued') return;
    if ([ 'stopped', 'cancelled' ].includes(take.status)) {
      await task.update({ status: 'cancelled', error_message: '已停止' });
      return;
    }
    const view = await this.present(take);
    let ticket = null;
    let submitted = false;
    try {
    const dep = await fetch(`${this.precheckBase()}/api/workflows/${take.precheck_workflow_id}/dependencies`, {
      signal: AbortSignal.timeout(20000),
    });
    const diff = unwrap(await dep.json().catch(() => ({})));
    if (!dep.ok) this.ctx.throw(502, '连不上预检');
    if (diff && (diff.online === false || (diff.missing_nodes || []).length || (diff.missing_models || []).length)) {
      const missing = [ ...(diff.missing_nodes || []), ...(diff.missing_models || []).map(item => item.name || item) ];
      this.ctx.throw(400, missing.length ? `预检拦住：${missing.join('、')}` : (diff.error || '预检拦住'));
    }
    const audios = [];
    let sourceVideo = null;
    const sharedSlots = view.slots.filter(item => !item.segment_id);
    const shotIds = view.segments.map(item => Number(item.shot_id)).filter(id => id > 0);
    const bindings = shotIds.length
      ? await this.ctx.model.ShotBinding.findAll({ where: { shot_id: shotIds }, order: [[ 'id', 'ASC' ]] })
      : [];
    const relatedByShot = new Map();
    bindings.forEach(row => {
      const list = relatedByShot.get(row.shot_id) || [];
      list.push(row.asset_id);
      relatedByShot.set(row.shot_id, list);
    });
    const assetIds = [ ...new Set(view.slots.map(slot => Number(slot.asset_id)).concat(bindings.map(row => Number(row.asset_id))).filter(id => id > 0)) ];
    const named = assetIds.length
      ? await this.ctx.model.Asset.findAll({ where: { id: assetIds }, attributes: [ 'id', 'name', 'kind' ] })
      : [];
    const nameOf = new Map(named.map(row => [ row.id, String(row.name || '').trim() ]));
    const kindOf = new Map(named.map(row => [ row.id, String(row.kind || '') ]));
    const picturePayload = async slot => {
      const file = await this.slotPayload(slot);
      if (!file) return null;
      const name = nameOf.get(Number(slot.asset_id)) || '参考';
      const slotLabel = String(slot.label || '').trim();
      return {
        file,
        label: name,
        note: slotLabel && slotLabel !== name ? slotLabel.slice(0, 80) : '',
        assetKind: kindOf.get(Number(slot.asset_id)) || '',
        kind: 'image',
      };
    };
    for (const slot of sharedSlots) {
      if (!isPictureSlot(slot)) {
        const file = await this.slotPayload(slot);
        if (!file) continue;
        if (slot.kind === 'video') sourceVideo = file;
        else if (slot.kind === 'audio') {
          audios.push({
            index: audios.length,
            file,
            label: nameOf.get(Number(slot.asset_id)) || slot.label || '参考',
            kind: 'audio',
          });
        }
      }
    }
    if ((take.task_type === 'v2v' || take.task_type === 'rv2v') && !sourceVideo) {
      this.ctx.throw(400, '原视频改写需要选择一条已有成片');
    }
    const segments = [];
    for (const segment of view.segments) {
      const segmentSlots = view.slots.filter(item => item.segment_id === segment.id);
      const picturesForSegment = [];
      for (const slot of choosePictureSlots(relatedByShot.get(segment.shot_id) || [], segmentSlots, sharedSlots)) {
        const packed = await picturePayload(slot);
        if (!packed) continue;
        picturesForSegment.push({ ...packed, index: picturesForSegment.length });
      }
      const audiosForSegment = [];
      for (const slot of segmentSlots.filter(item => item.kind === 'audio')) {
        const file = await this.slotPayload(slot);
        if (!file) continue;
        audiosForSegment.push({
          index: audiosForSegment.length,
          file,
          label: nameOf.get(Number(slot.asset_id)) || slot.label || '音频',
          kind: 'audio',
        });
      }
      segments.push({
        segment_id: segment.id,
        shot_id: segment.shot_id,
        shot_code: segment.shot_code,
        prompt: segment.prompt || '',
        durationSec: Math.max(0.5, Number(segment.duration_ms || 5000) / 1000),
        startImage: segment.start_path ? this.readFile(segment.start_path) : null,
        endImage: segment.end_path ? this.readFile(segment.end_path) : null,
        pictures: picturesForSegment,
        audios: audiosForSegment,
      });
    }
    const anyStill = segments.some(item => item.startImage || item.endImage);
    const anyPics = segments.some(item => item.pictures.length);
    let taskType = take.task_type;
    if ([ 't2v', 'i2v', 'fl2v' ].includes(taskType) && anyPics && !anyStill) taskType = 'r2v';
    lockPictures(segments, taskType, take.continuity_enabled !== false);
    const style = composeProjectStyle(await this.ctx.model.Project.findByPk(take.project_id));
    const globalPrompt = placeDirectorStyle(
      taskType,
      take.shared_prompt,
      segments,
      style.visual_style_label,
      style.visual_style_prompt,
    );
    const director = {
      taskType,
      globalPrompt,
      width: take.width,
      height: take.height,
      fps: take.fps,
      steps: take.steps,
      cfg: take.cfg,
      sampler: take.sampler,
      scheduler: take.scheduler,
      shiftVideo: take.shift_video,
      shiftAudio: take.shift_audio,
      seed: Number(take.seed) || 0,
      refMaxSize: take.ref_max_size,
      face: take.face_refine,
      continuity: take.continuity_enabled !== false,
      faceConfidence: take.face_confidence,
      faceDenoise: take.face_denoise,
      faceSteps: take.face_steps,
      audioMode: take.audio_mode,
      sourceVideo,
      pictures: [],
      audios,
      segments,
    };
    ticket = await this.ctx.service.localQueue.acquire({
      projectId: take.project_id,
      chainId: `director:${take.id}`,
      chainLabel: '导演台',
      content: this.taskContent(take.task_type),
      engine: 'comfy',
    });
    const fresh = await this.ctx.model.DirectorTake.findByPk(take.id);
    if (!fresh || [ 'stopped', 'cancelled' ].includes(fresh.status)) {
      await task.update({ status: 'cancelled', error_message: '已停止' });
      return;
    }
    const res = await fetch(`${this.precheckBase()}/api/workflows/${take.precheck_workflow_id}/preview`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        output_name: take.title,
        batch: 1,
        values: [],
        director,
      }),
      signal: AbortSignal.any([ AbortSignal.timeout(120000), ticket.signal ]),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) this.ctx.throw(res.status >= 400 && res.status < 500 ? res.status : 502, body.message || '预检没有提交导演台');
    const runs = unwrap(body)?.runs || [];
    const run = runs.find(item => item.status === 'running') || runs[0];
    if (!run?.prompt_id) this.ctx.throw(502, '预检没有返回 ComfyUI 任务');
    let workflowName = '';
    try {
      const nameRes = await fetch(`${this.precheckBase()}/api/workflows/${take.precheck_workflow_id}`, { signal: AbortSignal.timeout(8000) });
      if (nameRes.ok) workflowName = String(unwrap(await nameRes.json())?.name || '').trim();
    } catch (err) {
      this.ctx.logger.warn('[cartoon] director workflow name %s', err.message);
    }
    await task.update({
      status: 'running',
      prompt_id: run.prompt_id,
      generation_brief: {
        line: 'director',
        workflow_id: take.precheck_workflow_id,
        workflow_name: workflowName || '导演台',
        positive: [ globalPrompt, ...segments.map(item => item.prompt) ]
          .map(text => String(text || '').trim())
          .filter(Boolean)
          .join('\n\n') || take.shared_prompt,
        seed: Number(take.seed) || null,
        width: take.width,
        height: take.height,
        started_at: new Date().toISOString(),
        precheck_run_id: run.id,
        director: {
          title: take.title,
          task_type: take.task_type,
          face_refine: take.face_refine,
          shift_video: take.shift_video,
          shift_audio: take.shift_audio,
          cfg: take.cfg,
          steps: take.steps,
          segments: submittedRecords(segments),
          slots: view.slots.map(item => ({
            kind: item.kind,
            slot_index: item.slot_index,
            label: item.label,
            segment_id: item.segment_id,
          })),
        },
      },
    });
    await take.update({ status: 'running', task_id: task.id, precheck_run_id: run.id });
    ticket.onCancel = () => this.ctx.service.generate.dropComfyPrompts([ run.prompt_id ]);
    this.ctx.service.localQueue.attach(ticket, task.id);
    submitted = true;
    } catch (err) {
      const stopped = err?.stop || err?.message === '已停止';
      if (task.status === 'queued' || task.status === 'running') {
        await task.update({
          status: stopped ? 'cancelled' : 'failed',
          error_message: stopped ? '已停止' : (err.message || '没有提交'),
        });
      }
      if ([ 'queued', 'running' ].includes(take.status)) {
        await take.update({ status: stopped ? 'stopped' : 'failed' });
      }
      if (!stopped) this.ctx.logger.error('[cartoon] director submit %s', err.message);
    } finally {
      if (ticket && !submitted) this.ctx.service.localQueue.release(ticket);
    }
  }

  taskContent(taskType) {
    if (taskType === 't2v') return '文生视频';
    if (taskType === 'v2v' || taskType === 'rv2v') return '视频改写';
    return '图生视频';
  }

  async stop(takeId) {
    const take = await this.ctx.model.DirectorTake.findByPk(takeId);
    if (!take) this.ctx.throw(404, '导演台组合不存在');
    await this.ctx.service.localQueue.cancelChain(`director:${take.id}`);
    if (take.task_id) {
      const task = await this.ctx.model.Task.findByPk(take.task_id);
      if (task && [ 'pending', 'queued', 'running', 'saving' ].includes(task.status)) {
        if (task.prompt_id) await this.ctx.service.generate.dropComfyPrompts([ task.prompt_id ]);
        await task.update({ status: 'cancelled', error_message: '已停止' });
        this.ctx.service.localQueue.releaseTask(task.id);
      }
    }
    if ([ 'running', 'queued', 'saving' ].includes(take.status)) await take.update({ status: 'stopped' });
    return this.present(await take.reload());
  }

  async remove(takeId) {
    const take = await this.ctx.model.DirectorTake.findByPk(takeId);
    if (!take) this.ctx.throw(404, '导演台组合不存在');
    await this.ctx.model.DirectorSlot.destroy({ where: { take_id: take.id } });
    await this.ctx.model.DirectorSegment.destroy({ where: { take_id: take.id } });
    await take.destroy();
    return { id: Number(takeId) };
  }
}

module.exports = DirectorService;
