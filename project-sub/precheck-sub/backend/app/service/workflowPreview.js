'use strict';

const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const Service = require('egg').Service;
const { writeStoredZip } = require('../lib/frameZip');

const execFileAsync = promisify(execFile);
const { parseApiWorkflow } = require('../lib/workflowParse');
const { buildSupplies } = require('../lib/supplyCatalog');
const { listPreviewFields, applyPreviewValues, collectMedia, collectText, resolveImageSeeds, pinBatchSize, applyQwen21OutputSize, isVideoWorkflow } = require('../lib/workflowPreview');
const { describeCallInputs, applyCallInputs, applySeed, withCallFields, writeMiniMaxNegative, foldMiniMaxNegative, expandReferenceImages } = require('../lib/workflowInputs');
const { appendPosePrompt, applyPoseImage, applyRefmod } = require('../lib/refmodApply');
const { applyDualSample } = require('../lib/dualSample');
const { applyDirector, directorOptionRows } = require('../lib/directorApply');

function previewRoot() {
  return process.env.PREVIEW_DIR || '/data/previews';
}

function safeKey(value) {
  const key = String(value || '').trim();
  if (!/^[\w-]{8,80}$/.test(key)) {
    const error = new Error('预览标识无效');
    error.status = 400;
    throw error;
  }
  return key;
}

function productBaseName(outputName) {
  const raw = String(outputName || '').trim() || '产物';
  return raw.replace(/[\\/:*?"<>|\r\n\t]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || '产物';
}

function decodePayload(file) {
  const raw = String(file?.data || file?.data_base64 || '');
  if (!raw) return null;
  const marked = raw.match(/^data:([^;,]+);base64,([\s\S]*)$/);
  const body = marked ? marked[2] : raw;
  const mime = marked ? marked[1] : '';
  const bytes = Buffer.from(body, 'base64');
  if (!bytes.length) return null;
  const fromName = path.extname(String(file.filename || '')).toLowerCase();
  const known = /^\.(png|jpe?g|webp|gif|mp4|webm|mov)$/.test(fromName) ? (fromName === '.jpeg' ? '.jpg' : fromName) : '';
  const ext = known
    || (mime.includes('jpeg') ? '.jpg'
      : mime.includes('webp') ? '.webp'
        : mime.includes('gif') ? '.gif'
          : mime.includes('mp4') ? '.mp4'
            : mime.includes('webm') ? '.webm'
              : mime.includes('quicktime') ? '.mov'
                : '.png');
  return {
    bytes,
    ext,
    kind: /^\.(mp4|webm|mov)$/.test(ext) ? 'video' : 'image',
    name: path.basename(String(file.filename || '')),
  };
}

function fieldPayloads(field) {
  const listed = Array.isArray(field?.files) ? field.files.filter(item => item?.data || item?.data_base64) : [];
  if (listed.length) return listed;
  if (field?.data || field?.data_base64) return [ field ];
  return [];
}

function cleanNames(names) {
  return (Array.isArray(names) ? names : [])
    .map(item => String(item || '').trim())
    .filter(Boolean)
    .slice(0, 12)
    .map(item => item.slice(0, 80));
}

function optionFileNames(run) {
  const names = [];
  for (const item of run?.options || []) {
    for (const image of item?.images || []) {
      const base = path.basename(String(image?.file || ''));
      if (base && base === image.file) names.push(base);
    }
  }
  return names;
}

function hiddenOptionField(field) {
  const label = String(field?.label || '');
  const key = String(field?.key || '');
  return key === 'seed' || key === 'noise_seed' || label === '种子' || key === 'frame_idx' || /frame_idx/i.test(label);
}

function buildOptionRows({ values, styleNames, outputName, batchText, slotImages, refImages, refText }) {
  const rows = [];
  if (styleNames.length) rows.push({ label: '画风', text: styleNames.join('、') });
  rows.push({ label: '产物名称', text: outputName || '产物' });
  if (refImages.length) rows.push({ label: '参考图', text: refText || '', images: refImages });
  let batchPlaced = false;
  for (const field of values || []) {
    if (!field || field.type === 'text' || field.key === 'batch_size' || hiddenOptionField(field)) continue;
    if (field.type === 'image' || field.type === 'video') {
      const images = slotImages.get(field.id || field.slot_id) || [];
      if (!images.length) continue;
      rows.push({ label: field.label || (field.type === 'video' ? '视频' : '图片'), images });
      continue;
    }
    const text = String(field.value ?? '').trim();
    if (!text) continue;
    rows.push({ label: field.label || field.key || '参数', text });
    if (batchText && (field.key === 'seed' || field.key === 'noise_seed')) {
      rows.push({ label: '批次', text: batchText });
      batchPlaced = true;
    }
  }
  if (batchText && !batchPlaced) rows.push({ label: '批次', text: batchText });
  return rows;
}

function seedFromValues(values) {
  const hit = (values || []).find(item => item?.key === 'seed' || item?.key === 'noise_seed');
  const num = Math.round(Number(hit?.value));
  return Number.isSafeInteger(num) && num >= 0 ? num : null;
}

function appendPromptRule(text, rule) {
  const body = String(text || '').trim();
  const extra = String(rule || '').trim();
  if (!extra) return body;
  if (!body) return extra;
  if (body === extra || body.endsWith(`\n${extra}`)) return body;
  return `${body}\n${extra}`;
}

function isPositiveField(item) {
  if (!item || item.type === 'image' || item.type === 'video' || item.type === 'number' || item.type === 'duration') return false;
  const key = String(item.key || '').toLowerCase();
  const label = String(item.label || '');
  if (/negative|负向/.test(`${key} ${label}`)) return false;
  return key === 'text' || key === 'prompt' || key === 'positive_prompt' || key === 'text_input' || key === 'custom_prompt' || /正向|提示词/.test(label);
}

function appendRuleToValues(values, rule) {
  const extra = String(rule || '').trim();
  const rows = (values || []).map(item => ({ ...item }));
  if (!extra) return rows;
  const target = rows.find(isPositiveField);
  if (!target) return rows;
  target.value = appendPromptRule(target.value, extra);
  return rows;
}

function mergeStylePrompt(values, stylePrompt) {
  const style = String(stylePrompt || '').trim();
  const rows = (values || []).map(item => ({ ...item }));
  if (!style) return rows;
  const target = rows.find(isPositiveField);
  if (!target) return rows;
  const body = String(target.value || '').trim();
  target.value = body ? `${style}\n${body}` : style;
  return rows;
}

function boardOf(raw) {
  if (!raw) return { runs: [] };
  if (Array.isArray(raw.runs)) {
    return { runs: raw.runs.filter(item => item && item.id).map(item => ({ ...item })) };
  }
  if (raw.status || raw.prompt_id || raw.file_name) {
    return { runs: [{ ...raw, id: String(raw.id || 'legacy') }] };
  }
  return { runs: [] };
}

const COMFY_CLIENT_ID = 'precheck-watch';

function comfyMessage(body, status) {
  const error = body?.error;
  if (!error) return `ComfyUI 返回 ${status}`;
  if (typeof error === 'string') return error;
  const nodeErrors = body?.node_errors ? JSON.stringify(body.node_errors).slice(0, 240) : '';
  return [ error.message || error.type || '', nodeErrors ].filter(Boolean).join(' ') || `ComfyUI 返回 ${status}`;
}

function sampleNode(nodes) {
  const list = Object.values(nodes || {}).filter(item => Number(item.max) > 0);
  const heavy = list.filter(item => Number(item.max) > 1);
  const pool = heavy.length ? heavy : list;
  const running = pool.filter(item => item.state === 'running');
  const chosen = (running.length ? running : pool)
    .sort((a, b) => Number(b.max) - Number(a.max))[0];
  return chosen || null;
}

async function socketText(data) {
  if (typeof data === 'string') return data;
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try { return await data.text(); } catch { return ''; }
  }
  if (Buffer.isBuffer(data)) return data.toString('utf8');
  if (data instanceof ArrayBuffer) return Buffer.from(data).toString('utf8');
  return '';
}

class WorkflowPreviewService extends Service {
  drafts() {
    if (!this.app.previewDrafts) this.app.previewDrafts = new Map();
    return this.app.previewDrafts;
  }

  comfyBase() {
    return this.config.comfyui.baseUrl.replace(/\/$/, '');
  }

  dirFor(scope, key) {
    const root = path.resolve(previewRoot());
    const absolute = path.resolve(root, scope, key);
    const relative = path.relative(root, absolute);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      const error = new Error('预览路径无效');
      error.status = 400;
      throw error;
    }
    return absolute;
  }

  async fields(apiJson) {
    parseApiWorkflow(apiJson);
    return withCallFields(listPreviewFields(apiJson), apiJson);
  }

  async inspect(apiJson) {
    const parsed = parseApiWorkflow(apiJson);
    return this.diffParsed(parsed.required_nodes, parsed.required_models, null);
  }

  async diffParsed(requiredNodes, requiredModels, suggestedVramGb) {
    const runtime = await this.ctx.model.Runtime.findOne({ order: [[ 'id', 'ASC' ]] });
    if (!runtime) this.ctx.throw(404, '没有登记运行时');
    const snapshot = await this.ctx.service.probe.inspect(runtime.base_url, runtime.expected_version);
    const diff = this.ctx.service.probe.diff(snapshot, requiredNodes, requiredModels, suggestedVramGb);
    const supplies = snapshot.online
      ? buildSupplies({
        missingNodes: diff.missing_nodes,
        requiredModels,
        installedModels: snapshot.models || [],
      })
      : { note: '', plugins: [], families: [], loose: [] };
    return {
      runtime_id: runtime.id,
      online: snapshot.online,
      version: snapshot.version,
      version_ok: snapshot.version_ok,
      error: snapshot.error,
      ...diff,
      supplies,
    };
  }

  decodeMedia(file, kind) {
    const raw = String(file?.data_base64 || file?.data || '');
    const marker = ';base64,';
    const encoded = raw.includes(marker) ? raw.slice(raw.indexOf(marker) + marker.length) : raw;
    const bytes = Buffer.from(encoded, 'base64');
    const video = kind === 'video';
    const audio = kind === 'audio';
    if (!bytes.length) {
      const error = new Error(video ? '视频是空的' : (audio ? '音频是空的' : '图片是空的'));
      error.status = 400;
      throw error;
    }
    if (audio) {
      const ext = String(file.filename || '').toLowerCase().match(/\.(mp3|wav|flac|m4a|ogg|aac|wma)$/);
      if (!ext) {
        const error = new Error('请上传 mp3、wav、flac、m4a、ogg、aac 或 wma');
        error.status = 400;
        throw error;
      }
      return { bytes, ext: ext[0] };
    }
    if (video) {
      const ext = String(file.filename || '').toLowerCase().match(/\.(mp4|webm|mov)$/);
      if (!ext) {
        const error = new Error('请上传 mp4、webm 或 mov');
        error.status = 400;
        throw error;
      }
      return { bytes, ext: ext[0] };
    }
    const ext = String(file.filename || '').toLowerCase().match(/\.(png|jpe?g|webp)$/);
    return { bytes, ext: ext ? ext[0].replace('jpeg', 'jpg') : '.png' };
  }

  decodeImage(file) {
    return this.decodeMedia(file, 'image');
  }

  async uploadImage(file, prefix, kind = 'image') {
    const image = this.decodeMedia(file, kind);
    const filename = `${prefix}-${Date.now()}${image.ext}`.replace(/[^\w.-]/g, '');
    const boundary = `----precheck${Date.now()}`;
    const head = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n`
      + `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="${filename}"\r\n`
      + `Content-Type: application/octet-stream\r\n\r\n`,
    );
    const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
    const res = await fetch(`${this.comfyBase()}/upload/image`, {
      method: 'POST',
      headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
      body: Buffer.concat([ head, image.bytes, tail ]),
      signal: AbortSignal.timeout(60000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.name) {
      const error = new Error(body.error || `上传图片到 ComfyUI 失败 ${res.status}`);
      error.status = 502;
      throw error;
    }
    return body.subfolder ? `${body.subfolder}/${body.name}` : body.name;
  }

  async imageNames(apiJson, images) {
    const call = describeCallInputs(apiJson);
    const byId = new Map((images || []).map(item => [ item.slot_id || item.id, item ]));
    const names = {};
    const extras = {};
    for (const slot of call.images) {
      const existing = apiJson[slot.node_id]?.inputs?.image;
      const file = byId.get(slot.id);
      const listed = Array.isArray(file?.files) ? file.files.filter(item => item?.data || item?.data_base64) : [];
      const payload = file?.data_base64 || file?.data;
      const batch = listed.length ? listed : (payload ? [{ ...file, data_base64: payload }] : []);
      if (batch.length) {
        const uploaded = [];
        for (const item of batch.slice(0, slot.limit || batch.length)) {
          uploaded.push(await this.uploadImage({
            filename: item.filename || file.filename,
            data_base64: item.data_base64 || item.data,
          }, `slot-${slot.node_id}`, slot.role === 'video' ? 'video' : (slot.role === 'audio' ? 'audio' : 'image')));
        }
        names[slot.id] = uploaded[0];
        if (uploaded.length > 1) extras[slot.id] = uploaded.slice(1);
        continue;
      }
      if (slot.role === 'end' || slot.role === 'audio') continue;
      const base = String(existing || '').split(/[/\\]/).pop();
      const placeholder = !base || [ 'reference.png', 'start.png', 'first.png', 'last.png', 'example.png', 'reference.mp4' ].includes(base);
      if (!placeholder) continue;
      const error = new Error(`需要上传${slot.label}`);
      error.status = 400;
      throw error;
    }
    return { names, extras };
  }

  async bind(workflowId, payload) {
    const row = await this.ctx.service.workflow.show(workflowId);
    const positive = appendPromptRule(payload.positive ?? payload.positive_zh, row.prompt_rule);
    const negative = String(payload.negative ?? payload.negative_zh ?? '');
    if (!positive) {
      const error = new Error('需要一句正向提示词');
      error.status = 400;
      throw error;
    }
    let source = row.api_json;
    const refImages = Array.isArray(payload.ref_images) ? payload.ref_images : [];
    const uploadedRefs = [];
    for (const file of refImages) uploadedRefs.push(await this.uploadImage(file, 'refmod'));
    const resolved = await this.imageNames(source, payload.images || []);
    let graph = applySeed(applyCallInputs(source, { positive, negative, imageNames: resolved.names }), payload.seed);
    graph = expandReferenceImages(graph, describeCallInputs(source).images, resolved.extras);
    if (uploadedRefs.length) graph = applyRefmod(graph, uploadedRefs);
    const poseName = await this.poseUploadName(payload.pose_id, payload.pose_angle);
    if (poseName) graph = applyPoseImage(graph, poseName);
    writeMiniMaxNegative(graph, negative);
    foldMiniMaxNegative(graph);
    applyQwen21OutputSize(graph);
    graph = applyDualSample(graph, { enabled: row.dual_sample, scale: row.dual_scale });
    const seconds = Number(payload.duration_sec);
    if (Number.isFinite(seconds) && seconds > 0) {
      graph = applyPreviewValues(graph, [{ type: 'duration', key: 'duration_sec', value: seconds }]);
    }
    if (payload.director) {
      const prepared = await this.prepareDirector(payload.director);
      graph = applyDirector(graph, prepared);
    }
    parseApiWorkflow(graph);
    return { prompt: graph, call_inputs: describeCallInputs(row.api_json) };
  }

  async postPrompt(graph) {
    let submitted;
    try {
      const res = await fetch(`${this.comfyBase()}/prompt`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt: graph, client_id: COMFY_CLIENT_ID }),
        signal: AbortSignal.timeout(30000),
      });
      submitted = await res.json();
      if (!res.ok || !submitted.prompt_id) {
        const error = new Error(comfyMessage(submitted, res.status));
        error.status = 502;
        throw error;
      }
    } catch (err) {
      if (err.status) throw err;
      this.ctx.throw(502, `连不上 ComfyUI：${err.message}`);
    }
    return submitted;
  }

  async prepareDirector(spec) {
    const next = JSON.parse(JSON.stringify(spec || {}));
    const upload = async (file, kind) => {
      if (!file) return '';
      if (typeof file === 'string') return file;
      if (!file.data && !file.data_base64) return file.name || file.file || '';
      return this.uploadImage(file, 'director', kind || file.kind || 'image');
    };
    next.sourceVideo = await upload(next.sourceVideo || next.source_video, 'video');
    const lists = async rows => {
      const out = [];
      for (const item of rows || []) {
        const file = await upload(item.file || item, item.kind || 'image');
        if (file) out.push({ ...item, file, index: Number(item.index) || 0 });
      }
      return out;
    };
    next.pictures = await lists(next.pictures);
    next.audios = await lists(next.audios);
    const segments = [];
    for (const item of next.segments || []) {
      segments.push({
        ...item,
        startImage: await upload(item.startImage || item.start_image, 'image'),
        endImage: await upload(item.endImage || item.end_image, 'image'),
        pictures: await lists(item.pictures),
        audios: await lists(item.audios),
      });
    }
    next.segments = segments;
    return next;
  }

  async poseUploadName(poseId, poseAngle) {
    const id = String(poseId || '').trim();
    const angle = String(poseAngle || '').trim();
    if (!id || !angle) return '';
    const absolute = this.ctx.service.poseAtlas.imagePath(id, angle, 'full');
    return this.uploadImage({
      filename: path.basename(absolute),
      data_base64: fs.readFileSync(absolute).toString('base64'),
    }, 'pose');
  }

  async start({ workflowId, draftKey, apiJson, values, refmodIds, refImages, batch, seeds, stylePrompt, outputName, styleNames, dualSample, dualScale, director, poseId, poseAngle }) {
    const imageSeeds = resolveImageSeeds(apiJson, values, batch, seeds);
    let promptRule = '';
    let savedDual = false;
    let savedScale = 2;
    if (workflowId) {
      const saved = await this.ctx.service.workflow.show(workflowId);
      promptRule = saved.prompt_rule;
      savedDual = Boolean(saved.dual_sample);
      savedScale = Number(saved.dual_scale) || 2;
    }
    const dual = {
      enabled: dualSample === undefined ? savedDual : Boolean(dualSample),
      scale: dualScale === undefined ? savedScale : Number(dualScale),
    };
    const styledValues = appendRuleToValues(mergeStylePrompt(values, stylePrompt), promptRule);
    const outputBase = productBaseName(outputName);
    let source = apiJson;
    const referenceFiles = [];
    const refPayloads = [];
    if (Array.isArray(refmodIds) && refmodIds.length) {
      const files = await this.ctx.service.refmod.imageFiles(refmodIds);
      for (const file of files) {
        referenceFiles.push(await this.uploadImage(file, 'refmod'));
        refPayloads.push(file);
      }
    }
    for (const file of Array.isArray(refImages) ? refImages : []) {
      if (file?.data || file?.data_base64) {
        referenceFiles.push(await this.uploadImage(file, 'ref'));
        refPayloads.push(file);
      }
    }
    const poseName = await this.poseUploadName(poseId, poseAngle);
    const needsReference = Object.values(apiJson || {}).some(node => node?.class_type === 'MiniMaxH3ReferenceToVideo');
    if (!referenceFiles.length && needsReference && describeCallInputs(apiJson).images.length === 0) {
      this.ctx.throw(400, '请选择检测包或上传参考图');
    }
    const resolved = await this.imageNames(source, (values || []).filter(item => item?.type === 'image' || item?.type === 'video'));
    const created = [];
    const batchId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    const optionDir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    const slotImages = new Map();
    for (let index = 0; index < (values || []).length; index += 1) {
      const field = values[index];
      if (field?.type !== 'image' && field?.type !== 'video') continue;
      const saved = await this.savePayloads(optionDir, `${batchId}-f${index}`, fieldPayloads(field));
      if (saved.length) slotImages.set(field.id || field.slot_id, saved);
    }
    const savedRefs = await this.savePayloads(optionDir, `${batchId}-ref`, refPayloads);
    const refText = [ ...new Set(refPayloads.map(file => String(file?.pack || '').trim()).filter(Boolean)) ].join('、');
    const pickedStyles = cleanNames(styleNames);
    const batchText = imageSeeds[0] == null ? '' : `${imageSeeds.length} ${isVideoWorkflow(apiJson) ? '条' : '张'}`;
    const preparedDirector = director ? await this.prepareDirector(director) : null;
    const stopKey = this.boardKey(workflowId, draftKey);
    const begun = Date.now();
    let failure = null;
    for (let index = 0; index < imageSeeds.length; index += 1) {
      if ((this.stopFlags().get(stopKey) || 0) > begun) break;
      const seed = imageSeeds[index];
      const nextValues = seed == null ? styledValues : styledValues.map(item => {
        if (item?.key === 'seed' || item?.key === 'noise_seed') return { ...item, value: seed };
        if (item?.key === 'batch_size') return { ...item, value: 1 };
        return item;
      });
      let graph = expandReferenceImages(
        applyCallInputs(applyPreviewValues(source, nextValues), { imageNames: resolved.names }),
        describeCallInputs(source).images,
        resolved.extras,
      );
      if (referenceFiles.length) graph = applyRefmod(graph, referenceFiles.slice(0, 9));
      if (poseName) {
        graph = applyPoseImage(graph, poseName);
        appendPosePrompt(graph);
      }
      foldMiniMaxNegative(graph);
      applyQwen21OutputSize(graph);
      if (preparedDirector) graph = applyDirector(graph, preparedDirector);
      graph = applyDualSample(graph, dual);
      if (seed != null) {
        applySeed(graph, seed);
        pinBatchSize(graph);
      }
      parseApiWorkflow(graph);
      try {
        const submitted = await this.postPrompt(graph);
        const now = new Date().toISOString();
        created.push({
          id: `${Date.now().toString(36)}${index}${Math.random().toString(36).slice(2, 6)}`,
          status: 'running',
          phase: 'queued',
          prompt_id: submitted.prompt_id,
          error: '',
          media_kind: '',
          file_name: '',
          progress_percent: 0,
          progress_value: 0,
          progress_max: 0,
          queue_ahead: 0,
          node: '',
          seed: seed != null ? seed : seedFromValues(nextValues),
          batch_id: batchId,
          output_name: outputBase,
          submitted: this.summarizeValues(nextValues),
          options: [
            ...buildOptionRows({
              values: nextValues,
              styleNames: pickedStyles,
              outputName: outputBase,
              batchText,
              slotImages,
              refImages: savedRefs,
              refText,
            }),
            ...directorOptionRows(preparedDirector),
          ],
          created_at: now,
          updated_at: now,
        });
      } catch (err) {
        failure = err;
        break;
      }
    }
    let halted = false;
    const board = created.length
      ? await this.withBoard(workflowId, draftKey, async () => {
        halted = (this.stopFlags().get(stopKey) || 0) > begun;
        if (halted) {
          const now = new Date().toISOString();
          created.forEach(item => {
            item.status = 'cancelled';
            item.phase = 'stopped';
            item.error = '';
            item.updated_at = now;
          });
        }
        const current = await this.loadBoard(workflowId, draftKey);
        current.runs.unshift(...created.slice().reverse());
        await this.saveBoard(workflowId, draftKey, current);
        return current;
      })
      : await this.loadBoard(workflowId, draftKey);
    if (halted && created.length) await this.dropComfyPrompts(created.map(item => item.prompt_id));
    if (created.length && !halted) this.ensureWatcher();
    if (!created.length) {
      const leftover = [ ...savedRefs, ...[ ...slotImages.values() ].flat() ];
      await this.dropOptionFiles(workflowId, draftKey, [{ options: [{ images: leftover }] }], []);
    }
    if (failure && !halted) throw failure;
    return { runs: board.runs, seeds: imageSeeds.filter(item => item != null) };
  }

  async savePayloads(dir, prefix, payloads) {
    const saved = [];
    const list = (payloads || []).filter(item => item?.data || item?.data_base64);
    if (!list.length) return saved;
    const safePrefix = String(prefix || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (!safePrefix) return saved;
    await fs.promises.mkdir(dir, { recursive: true });
    for (let index = 0; index < list.length; index += 1) {
      const decoded = decodePayload(list[index]);
      if (!decoded) continue;
      const filename = `${safePrefix}-${index}${decoded.ext}`;
      await fs.promises.writeFile(path.join(dir, filename), decoded.bytes);
      saved.push({ name: decoded.name, file: filename, kind: decoded.kind });
    }
    return saved;
  }

  async dropOptionFiles(workflowId, draftKey, runs, keepRuns) {
    const keep = new Set((keepRuns || []).flatMap(optionFileNames));
    const names = [ ...new Set((runs || []).flatMap(optionFileNames)) ].filter(name => !keep.has(name));
    if (!names.length) return;
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    for (const name of names) {
      const absolute = path.resolve(dir, name);
      if (path.dirname(absolute) !== dir || !fs.existsSync(absolute)) continue;
      await fs.promises.unlink(absolute).catch(() => {});
    }
  }

  summarizeValues(values) {
    return (values || []).map((field) => {
      if (field?.type === 'image' || field?.type === 'video') {
        const video = field.type === 'video';
        return { label: field.label || (video ? '视频' : '图片'), type: field.type, text: field.filename || (video ? '已上传视频' : '已上传图片') };
      }
      const text = String(field?.value ?? '').trim();
      if (!text) return null;
      return {
        label: field.label || field.key || '参数',
        type: field.type || 'text',
        text: text.length > 8000 ? `${text.slice(0, 8000)}…` : text,
      };
    }).filter(Boolean);
  }

  progressStore() {
    if (!this.app.precheckPromptProgress) this.app.precheckPromptProgress = new Map();
    return this.app.precheckPromptProgress;
  }

  boardLocks() {
    if (!this.app.previewBoardLocks) this.app.previewBoardLocks = new Map();
    return this.app.previewBoardLocks;
  }

  async withBoard(workflowId, draftKey, fn) {
    const key = workflowId ? `workflow:${workflowId}` : `draft:${safeKey(draftKey)}`;
    const locks = this.boardLocks();
    const previous = locks.get(key) || Promise.resolve();
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    locks.set(key, previous.catch(() => {}).then(() => gate));
    await previous.catch(() => {});
    try {
      return await fn();
    } finally {
      release();
    }
  }

  ensureWatcher() {
    const WS = global.WebSocket;
    if (typeof WS !== 'function') {
      if (!this.app.precheckComfyWatch) {
        this.app.precheckComfyWatch = { disabled: true };
        this.app.logger.warn('[precheck] 当前 Node 没有 WebSocket，无法同步 ComfyUI 步数');
      }
      return;
    }
    const socket = this.app.precheckComfySocket;
    if (socket && (socket.readyState === 0 || socket.readyState === 1)) return;
    if (this.app.precheckComfyOpening) return;
    this.app.precheckComfyOpening = true;
    this.openProgressSocket(WS);
  }

  async soleRunningPrompt() {
    const now = Date.now();
    const cached = this.app.precheckSolePrompt;
    if (cached && now - cached.at < 4000) return cached.id;
    try {
      const res = await fetch(`${this.comfyBase()}/queue`, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) return '';
      const body = await res.json();
      const running = body.queue_running || [];
      const id = running.length === 1 ? String(running[0]?.[1] || '') : '';
      this.app.precheckSolePrompt = { at: now, id };
      return id;
    } catch {
      return '';
    }
  }

  openProgressSocket(WS) {
    const store = this.progressStore();
    const url = `${this.comfyBase().replace(/^http/, 'ws')}/ws?clientId=${COMFY_CLIENT_ID}`;
    let socket;
    try {
      socket = new WS(url);
    } catch (err) {
      this.app.precheckComfyOpening = false;
      this.app.logger.warn('[precheck] progress socket %s', err.message);
      setTimeout(() => this.ensureWatcher(), 5000);
      return;
    }
    this.app.precheckComfySocket = socket;
    let closed = false;
    const retry = () => {
      if (closed) return;
      closed = true;
      this.app.precheckComfyOpening = false;
      if (this.app.precheckComfySocket === socket) this.app.precheckComfySocket = null;
      setTimeout(() => this.ensureWatcher(), 3000);
    };
    let activePromptId = '';
    const remember = (promptId, patch) => {
      if (!promptId) return;
      const current = store.get(promptId) || { value: 0, max: 0, node: '', phase: 'running', error: '' };
      store.set(promptId, { ...current, ...patch });
    };
    socket.addEventListener('open', () => {
      this.app.precheckComfyOpening = false;
    });
    socket.addEventListener('message', (event) => {
      Promise.resolve(socketText(event.data)).then(async text => {
        if (!text || text[0] !== '{') return;
        let msg;
        try { msg = JSON.parse(text); } catch { return; }
        const data = msg?.data || {};
        if ((msg.type === 'execution_start' || msg.type === 'executing') && data.prompt_id) {
          activePromptId = data.prompt_id;
        }
        let promptId = data.prompt_id || activePromptId;
        if (!promptId) {
          promptId = await this.soleRunningPrompt();
          if (promptId) activePromptId = promptId;
        }
        if (!promptId) return;
        const current = store.get(promptId) || { value: 0, max: 0, node: '', phase: 'running', error: '', doneNodes: [], director: null };
        const doneWith = ids => {
          const next = new Set(current.doneNodes || []);
          (ids || []).forEach(id => { if (id) next.add(String(id)); });
          return [ ...next ];
        };
        if (msg.type === 'execution_start') {
          remember(promptId, { value: 0, max: 0, node: '', phase: 'running', error: '', doneNodes: [], director: null, segment_started_at: '' });
        } else if (msg.type === 'progress') {
          remember(promptId, {
            value: Number(data.value) || 0,
            max: Number(data.max) || 0,
            node: data.node || current.node,
            phase: 'running',
            error: '',
          });
        } else if (msg.type === 'progress_state') {
          const sample = sampleNode(data.nodes);
          if (!sample) return;
          remember(promptId, {
            value: Number(sample.value) || 0,
            max: Number(sample.max) || 0,
            node: sample.display_node_id || sample.node_id || current.node,
            phase: sample.state === 'error' ? 'error' : 'running',
            error: sample.state === 'error' ? (current.error || 'ComfyUI 执行失败') : '',
          });
        } else if (msg.type === 'executing') {
          remember(promptId, {
            node: data.node || current.node || '',
            phase: data.node ? 'running' : current.phase,
          });
        } else if (msg.type === 'executed') {
          remember(promptId, { doneNodes: doneWith([ data.node ]) });
        } else if (msg.type === 'execution_cached') {
          remember(promptId, { doneNodes: doneWith(data.nodes) });
        } else if (msg.type === 'minimax_director_progress') {
          const fresh = store.get(promptId) || current;
          const segment = Number(data.segment) || 0;
          const sameSegment = segment > 0 && segment === Number(fresh.director?.segment) && fresh.segment_started_at;
          remember(promptId, {
            node: data.node_id || current.node,
            segment_started_at: sameSegment ? fresh.segment_started_at : new Date().toISOString(),
            director: {
              segment,
              segment_total: Number(data.segment_total) || 0,
              phase: String(data.phase || ''),
              phase_label: String(data.phase_label || ''),
              phase_value: Number(data.phase_value) || 0,
              phase_max: Number(data.phase_max) || 0,
            },
          });
        } else if (msg.type === 'execution_error') {
          remember(promptId, {
            phase: 'error',
            node: data.node_id || current.node,
            error: String(data.exception_message || 'ComfyUI 执行失败').slice(0, 400),
          });
        }
      }).catch(() => {});
    });
    socket.addEventListener('error', (err) => {
      this.app.logger.warn('[precheck] progress socket %s', err.message || err);
      retry();
      try { socket.close(); } catch { /* 已经关闭 */ }
    });
    socket.addEventListener('close', retry);
  }

  placeOf(body, promptId) {
    if (!body) return null;
    const running = body.queue_running || [];
    const pending = body.queue_pending || [];
    if (running.some(row => row?.[1] === promptId)) return { phase: 'running', ahead: 0 };
    const index = pending.findIndex(row => row?.[1] === promptId);
    if (index >= 0) return { phase: 'queued', ahead: index + 1 };
    return { phase: 'unknown', ahead: 0 };
  }

  progressView(promptId, queueBody) {
    const live = this.progressStore().get(promptId);
    const place = this.placeOf(queueBody, promptId);
    const max = live && Number(live.max) > 0 ? Number(live.max) : 0;
    const value = live && Number.isFinite(Number(live.value)) ? Number(live.value) : 0;
    const percent = max > 0 ? Math.min(99, Math.round((value / max) * 100)) : 0;
    let phase = 'unknown';
    if (live?.phase === 'error') phase = 'error';
    else if (place?.phase === 'queued') phase = 'queued';
    else if (place?.phase === 'running' || live?.phase === 'running') phase = 'running';
    return {
      phase,
      queue_ahead: place?.ahead || 0,
      progress_value: value,
      progress_max: max,
      progress_percent: percent,
      node: live?.node || '',
      done_nodes: Array.isArray(live?.doneNodes) ? live.doneNodes.map(id => String(id)) : [],
      director: live?.director || null,
      segment_started_at: live?.segment_started_at || '',
      graph_nodes: this.graphNodes(queueBody, promptId),
      error: phase === 'error' ? (live?.error || 'ComfyUI 执行失败') : '',
    };
  }

  graphNodes(queueBody, promptId) {
    const rows = [ ...(queueBody?.queue_running || []), ...(queueBody?.queue_pending || []) ];
    const row = rows.find(item => String(item?.[1] || '') === String(promptId));
    const prompt = row?.[2];
    if (!prompt || typeof prompt !== 'object') return [];
    return Object.keys(prompt)
      .sort((a, b) => Number(a) - Number(b))
      .map(id => ({ id: String(id), class_type: String(prompt[id]?.class_type || '') }));
  }

  async queueBody() {
    try {
      const res = await fetch(`${this.comfyBase()}/queue`, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      this.ctx.logger.warn('[precheck] queue %s', err.message);
      return null;
    }
  }

  async progress(promptIds) {
    this.ensureWatcher();
    const ids = [ ...new Set((promptIds || []).filter(Boolean)) ];
    const queue = ids.length ? await this.queueBody() : null;
    const data = {};
    ids.forEach(id => {
      data[id] = this.progressView(id, queue);
    });
    return data;
  }

  async decorate(state, workflowId, draftKey) {
    if (!state || state.status !== 'running' || !state.prompt_id) return state;
    this.ensureWatcher();
    const view = this.progressView(state.prompt_id, await this.queueBody());
    if (view.phase === 'error') {
      return this.patchRun(workflowId, draftKey, state.id, {
        status: 'failed',
        phase: 'error',
        error: view.error || 'ComfyUI 执行失败',
        updated_at: new Date().toISOString(),
      }) || state;
    }
    const phase = view.phase === 'unknown' ? (state.phase || 'running') : view.phase;
    const next = {
      ...state,
      phase,
      queue_ahead: view.queue_ahead,
      progress_value: view.progress_max > 0 ? view.progress_value : (Number(state.progress_value) || 0),
      progress_max: view.progress_max > 0 ? view.progress_max : (Number(state.progress_max) || 0),
      progress_percent: view.progress_max > 0
        ? view.progress_percent
        : (Number(state.progress_percent) || 0),
      node: view.node || state.node || '',
    };
    const changed = next.phase !== state.phase
      || next.queue_ahead !== state.queue_ahead
      || next.progress_value !== state.progress_value
      || next.progress_max !== state.progress_max
      || next.node !== state.node;
    if (!changed) return next;
    return await this.patchRun(workflowId, draftKey, state.id, next) || next;
  }

  async loadBoard(workflowId, draftKey) {
    if (workflowId) {
      const row = await this.ctx.service.workflow.show(workflowId);
      return boardOf(row.preview_json);
    }
    return boardOf(this.drafts().get(safeKey(draftKey)));
  }

  async saveBoard(workflowId, draftKey, board) {
    const stored = { runs: board.runs || [] };
    if (workflowId) {
      const row = await this.ctx.service.workflow.show(workflowId);
      await row.update({ preview_json: stored });
      return;
    }
    this.drafts().set(safeKey(draftKey), stored);
  }

  async patchRun(workflowId, draftKey, id, next) {
    return this.withBoard(workflowId, draftKey, async () => {
      const board = await this.loadBoard(workflowId, draftKey);
      const index = board.runs.findIndex(item => item.id === id);
      if (index < 0) return null;
      const current = board.runs[index];
      if (next.prompt_id && current.prompt_id && current.prompt_id !== next.prompt_id) return current;
      if (current.status !== 'running' && current.status !== next.status) return current;
      board.runs[index] = { ...current, ...next, id: current.id };
      await this.saveBoard(workflowId, draftKey, board);
      return board.runs[index];
    });
  }

  async read(workflowId, draftKey) {
    const board = await this.loadBoard(workflowId, draftKey);
    const runs = [];
    for (const run of board.runs) {
      let next = run;
      if (next.status === 'running' && next.phase === 'frames' && next.file_name) {
        next = await this.finishFrames(workflowId, draftKey, next);
      } else if (next.status === 'running' && next.prompt_id) {
        next = await this.settle(workflowId, draftKey, next);
        if (next?.status === 'running') next = await this.decorate(next, workflowId, draftKey);
      }
      if (next) runs.push(next);
    }
    const latest = await this.loadBoard(workflowId, draftKey);
    const settled = new Map(runs.map(item => [ item.id, item ]));
    const merged = latest.runs.map(item => settled.get(item.id) || item);
    settled.forEach((item, id) => {
      if (!latest.runs.some(run => run.id === id)) merged.push(item);
    });
    return { runs: merged };
  }

  async settle(workflowId, draftKey, state) {
    const base = this.comfyBase();
    let item;
    try {
      const res = await fetch(`${base}/history/${state.prompt_id}`, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) return state;
      const history = await res.json();
      item = history[state.prompt_id];
    } catch (err) {
      this.ctx.logger.warn('[precheck] preview history %s', err.message);
      return state;
    }
    if (!item) return state;
    const latest = (await this.loadBoard(workflowId, draftKey)).runs.find(run => run.id === state.id);
    if (!latest || latest.prompt_id !== state.prompt_id || latest.status !== 'running') return latest || state;
    if (item.status?.status_str === 'error') {
      return this.patchRun(workflowId, draftKey, latest.id, {
        status: 'failed',
        error: 'ComfyUI 执行失败',
        updated_at: new Date().toISOString(),
      });
    }
    if (!item.status?.completed && item.status?.status_str !== 'success') return latest;
    if (latest.phase === 'frames' && latest.file_name) return this.finishFrames(workflowId, draftKey, latest);
    const caption = collectText(item.outputs);
    const files = collectMedia(item.outputs);
    const file = files[files.length - 1];
    if (!file && caption) {
      return this.patchRun(workflowId, draftKey, latest.id, {
        status: 'success',
        error: '',
        media_kind: 'text',
        caption,
        file_name: '',
        updated_at: new Date().toISOString(),
      });
    }
    if (!file) {
      return this.patchRun(workflowId, draftKey, latest.id, {
        status: 'failed',
        error: 'ComfyUI 没有返回图片或视频',
        updated_at: new Date().toISOString(),
      });
    }
    try {
      const saved = latest.file_name || await this.saveFile(workflowId, draftKey, latest, file);
      if (file.media_kind === 'video') {
        const marked = await this.patchRun(workflowId, draftKey, latest.id, {
          status: 'running',
          phase: 'frames',
          error: '',
          media_kind: 'video',
          caption,
          file_name: saved,
          updated_at: new Date().toISOString(),
        });
        return this.finishFrames(workflowId, draftKey, marked || { ...latest, file_name: saved, phase: 'frames', media_kind: 'video', caption });
      }
      const again = (await this.loadBoard(workflowId, draftKey)).runs.find(run => run.id === state.id);
      if (!again || again.prompt_id !== state.prompt_id) return again || state;
      return this.patchRun(workflowId, draftKey, again.id, {
        status: 'success',
        error: '',
        media_kind: file.media_kind,
        caption,
        file_name: saved,
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      return this.patchRun(workflowId, draftKey, latest.id, {
        status: 'failed',
        error: err.message,
        updated_at: new Date().toISOString(),
      });
    }
  }

  async saveFile(workflowId, draftKey, run, file) {
    const filename = path.basename(file.filename || '');
    if (!filename) throw new Error('产物文件名无效');
    const view = new URL('/view', `${this.comfyBase()}/`);
    view.searchParams.set('filename', file.filename);
    view.searchParams.set('subfolder', file.subfolder || '');
    view.searchParams.set('type', file.type || 'output');
    const res = await fetch(view, { signal: AbortSignal.timeout(120000) });
    if (!res.ok) throw new Error(`拉取产物失败 ${res.status}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    if (!bytes.length) throw new Error('产物是空文件');
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    await fs.promises.mkdir(dir, { recursive: true });
    const ext = path.extname(filename) || (file.media_kind === 'video' ? '.mp4' : '.png');
    const suffix = ext.toLowerCase();
    const named = run.output_name ? `${productBaseName(run.output_name)}${run.seed ?? ''}${suffix}` : '';
    let stored = run.id === 'legacy' && run.file_name
      ? path.basename(run.file_name)
      : (named || `${run.id}${suffix}`);
    if (named && fs.existsSync(path.join(dir, stored)) && path.basename(run.file_name || '') !== stored) {
      stored = `${productBaseName(run.output_name)}${run.seed ?? ''}-${String(run.id).slice(-6)}${suffix}`;
    }
    await fs.promises.writeFile(path.join(dir, stored), bytes);
    return stored;
  }

  boardKey(workflowId, draftKey) {
    return workflowId ? `workflow:${workflowId}` : `draft:${safeKey(draftKey)}`;
  }

  stopFlags() {
    if (!this.app.previewStopFlags) this.app.previewStopFlags = new Map();
    return this.app.previewStopFlags;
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
      this.ctx.logger.warn('[precheck] queue delete %s', err.message);
    }
    const queue = await this.queueBody();
    const running = queue?.queue_running || [];
    const hit = ids.some(id => running.some(row => row?.[1] === id));
    if (!hit) return;
    try {
      await fetch(`${base}/interrupt`, { method: 'POST', signal: AbortSignal.timeout(8000) });
    } catch (err) {
      this.ctx.logger.warn('[precheck] interrupt %s', err.message);
    }
  }

  async stop(workflowId, draftKey) {
    const key = this.boardKey(workflowId, draftKey);
    this.stopFlags().set(key, Date.now());
    const board = await this.loadBoard(workflowId, draftKey);
    const active = board.runs.filter(item => item.status === 'running');
    active.forEach(run => {
      const job = this.frameJobs().get(this.frameJobKey(workflowId, draftKey, run.id));
      if (!job) return;
      job.cancelled = true;
      job.controller?.abort();
    });
    await this.dropComfyPrompts(active.map(item => item.prompt_id));
    const now = new Date().toISOString();
    await this.withBoard(workflowId, draftKey, async () => {
      const current = await this.loadBoard(workflowId, draftKey);
      current.runs.forEach(run => {
        if (run.status !== 'running') return;
        if (!active.some(item => item.id === run.id)) return;
        run.status = 'cancelled';
        run.phase = 'stopped';
        run.error = '';
        run.updated_at = now;
      });
      await this.saveBoard(workflowId, draftKey, current);
    });
    return this.read(workflowId, draftKey);
  }

  async deleteRunFiles(workflowId, draftKey, run) {
    if (!run?.file_name && !run?.zip_name) {
      const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
      await fs.promises.rm(path.join(dir, `${run.id}-frames`), { recursive: true, force: true });
      return;
    }
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    if (run.file_name) {
      const absolute = path.resolve(dir, path.basename(run.file_name));
      if (path.dirname(absolute) === dir && fs.existsSync(absolute)) {
        await fs.promises.unlink(absolute);
      }
    }
    if (run.zip_name) {
      const zip = path.resolve(dir, path.basename(run.zip_name));
      if (path.dirname(zip) === dir && fs.existsSync(zip)) await fs.promises.unlink(zip);
    }
    await fs.promises.rm(path.join(dir, `${run.id}-frames`), { recursive: true, force: true });
  }

  async removeRun(workflowId, draftKey, runId) {
    const board = await this.loadBoard(workflowId, draftKey);
    const run = board.runs.find(item => item.id === String(runId || ''));
    if (!run) this.ctx.throw(404, '产物不存在');
    if (run.status === 'running') this.ctx.throw(400, '正在生成的产物不能删除');
    await this.deleteRunFiles(workflowId, draftKey, run);
    const remaining = board.runs.filter(item => item.id !== run.id);
    await this.dropOptionFiles(workflowId, draftKey, [ run ], remaining);
    await this.withBoard(workflowId, draftKey, async () => {
      const current = await this.loadBoard(workflowId, draftKey);
      current.runs = current.runs.filter(item => item.id !== run.id);
      await this.saveBoard(workflowId, draftKey, current);
    });
    return { id: run.id };
  }

  async clearRuns(workflowId, draftKey) {
    const board = await this.loadBoard(workflowId, draftKey);
    const removable = board.runs.filter(item => item.status !== 'running');
    const ids = new Set(removable.map(item => item.id));
    for (const run of removable) {
      await this.deleteRunFiles(workflowId, draftKey, run);
    }
    const remaining = board.runs.filter(item => item.status === 'running');
    await this.dropOptionFiles(workflowId, draftKey, removable, remaining);
    await this.withBoard(workflowId, draftKey, async () => {
      const current = await this.loadBoard(workflowId, draftKey);
      current.runs = current.runs.filter(item => !ids.has(item.id) || item.status === 'running');
      await this.saveBoard(workflowId, draftKey, current);
    });
    return this.read(workflowId, draftKey);
  }

  async sendFile(workflowId, draftKey, runId) {
    const board = await this.loadBoard(workflowId, draftKey);
    const run = runId
      ? board.runs.find(item => item.id === String(runId))
      : board.runs.find(item => item.status === 'success' && item.file_name);
    if (!run?.file_name || run.status !== 'success') this.ctx.throw(404, '还没有预览产物');
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    const absolute = path.resolve(dir, path.basename(run.file_name));
    if (path.dirname(absolute) !== dir || !fs.existsSync(absolute)) this.ctx.throw(404, '预览文件不在磁盘上');
    const ext = path.extname(absolute).toLowerCase();
    this.ctx.type = ext === '.mp4' || ext === '.webm' ? ext.slice(1) : 'png';
    if (run.output_name) {
      const downloadName = `${productBaseName(run.output_name)}${run.seed ?? ''}${ext || '.png'}`;
      this.ctx.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(downloadName)}`);
    }
    this.ctx.body = fs.createReadStream(absolute);
  }

  async sendOption(workflowId, draftKey, runId, filename) {
    const base = path.basename(String(filename || ''));
    if (!base || base !== String(filename || '')) this.ctx.throw(400, '文件名无效');
    const board = await this.loadBoard(workflowId, draftKey);
    const run = board.runs.find(item => item.id === String(runId || ''));
    if (!run || !optionFileNames(run).includes(base)) this.ctx.throw(404, '图片不存在');
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    const absolute = path.resolve(dir, base);
    if (path.dirname(absolute) !== dir || !fs.existsSync(absolute)) this.ctx.throw(404, '图片不在磁盘上');
    const types = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp', '.gif': 'gif', '.mp4': 'mp4', '.webm': 'webm', '.mov': 'quicktime' };
    this.ctx.type = types[path.extname(absolute).toLowerCase()] || 'png';
    this.ctx.body = fs.createReadStream(absolute);
  }

  frameJobs() {
    if (!this.app.previewFrameJobs) this.app.previewFrameJobs = new Map();
    return this.app.previewFrameJobs;
  }

  frameJobKey(workflowId, draftKey, runId) {
    return `${workflowId || safeKey(draftKey)}:${runId}`;
  }

  async finishFrames(workflowId, draftKey, run) {
    const key = this.frameJobKey(workflowId, draftKey, run.id);
    const jobs = this.frameJobs();
    let job = jobs.get(key);
    if (!job) {
      job = { controller: new AbortController() };
      jobs.set(key, job);
      this.packFrames(workflowId, draftKey, run, job.controller.signal).then(result => {
        job.done = true;
        job.result = result;
      }).catch(err => {
        job.done = true;
        job.error = err;
      });
    }
    if (!job.done) return run;
    jobs.delete(key);
    if (job.cancelled) return run;
    const current = (await this.loadBoard(workflowId, draftKey)).runs.find(item => item.id === run.id);
    if (!current || current.status !== 'running') return current || run;
    if (job.error) {
      return this.patchRun(workflowId, draftKey, run.id, {
        status: 'failed',
        error: job.error.message || '导出帧失败',
        updated_at: new Date().toISOString(),
      });
    }
    return this.patchRun(workflowId, draftKey, run.id, {
      status: 'success',
      phase: 'done',
      error: '',
      media_kind: 'video',
      zip_name: job.result.zip_name,
      frame_count: job.result.frame_count,
      updated_at: new Date().toISOString(),
    });
  }

  async packFrames(workflowId, draftKey, run, signal) {
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    const videoPath = path.resolve(dir, path.basename(run.file_name || ''));
    if (path.dirname(videoPath) !== dir || !fs.existsSync(videoPath)) throw new Error('视频文件不在磁盘上');
    const zipName = `${run.id}-frames.zip`;
    const zipPath = path.join(dir, zipName);
    const frameDir = path.join(dir, `${run.id}-frames`);
    await fs.promises.rm(frameDir, { recursive: true, force: true });
    await fs.promises.mkdir(frameDir, { recursive: true });
    try {
      await this.exportFrames(videoPath, frameDir, signal);
      if (signal?.aborted) throw new Error('已停止');
      const frames = (await fs.promises.readdir(frameDir))
        .filter(name => name.toLowerCase().endsWith('.png'))
        .sort();
      if (!frames.length) throw new Error('没有从视频里导出帧');
      await writeStoredZip(zipPath, frames.map(name => ({ name, filePath: path.join(frameDir, name) })));
      return { zip_name: zipName, frame_count: frames.length };
    } finally {
      await fs.promises.rm(frameDir, { recursive: true, force: true });
    }
  }

  async exportFrames(videoPath, frameDir, signal) {
    const output = path.join(frameDir, 'frame_%06d.png');
    const attempts = [
      [ '-hide_banner', '-loglevel', 'error', '-y', '-i', videoPath, '-fps_mode', 'passthrough', output ],
      [ '-hide_banner', '-loglevel', 'error', '-y', '-i', videoPath, '-vsync', '0', output ],
    ];
    let last = null;
    for (const args of attempts) {
      try {
        await execFileAsync('ffmpeg', args, { timeout: 10 * 60 * 1000, signal });
        return;
      } catch (err) {
        last = err;
        if (err.code === 'ENOENT') throw new Error('服务器没有 ffmpeg，无法导出视频帧');
      }
    }
    const detail = String(last?.stderr || last?.message || '导出帧失败').trim();
    throw new Error(detail.slice(0, 240) || '导出帧失败');
  }

  async sendFrames(workflowId, draftKey, runId) {
    const board = await this.loadBoard(workflowId, draftKey);
    const run = board.runs.find(item => item.id === String(runId || ''));
    if (!run?.zip_name || run.status !== 'success' || run.media_kind !== 'video') this.ctx.throw(404, '帧压缩包还没有准备好');
    const dir = this.dirFor(workflowId ? 'workflows' : 'drafts', workflowId ? String(workflowId) : safeKey(draftKey));
    const absolute = path.resolve(dir, path.basename(run.zip_name));
    if (path.dirname(absolute) !== dir || !fs.existsSync(absolute)) this.ctx.throw(404, '帧压缩包不在磁盘上');
    const stamp = String(run.created_at || run.id).replace(/[^\d]/g, '').slice(0, 12) || run.id;
    this.ctx.attachment(`frames-${stamp}.zip`);
    this.ctx.set('Content-Type', 'application/zip');
    this.ctx.body = fs.createReadStream(absolute);
  }
}

module.exports = WorkflowPreviewService;
