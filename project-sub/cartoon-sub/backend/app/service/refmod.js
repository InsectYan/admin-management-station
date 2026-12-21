'use strict';

const fs = require('fs');
const path = require('path');
const Service = require('egg').Service;
const { outputRoot, resolveInside } = require('../lib/mediaPaths');
const { mentionedAssetIds, shotText } = require('../lib/shotAssets');
const { cardLine } = require('../lib/assetProfile');
const { sceneSubmitText, assetSubmitText } = require('../lib/sceneSpace');

const MAX_PER_PACK = 8;
const MAX_TOTAL = 9;

const VISUAL_KINDS = new Set([ 'character', 'scene', 'prop' ]);
const KIND_LABEL = { character: '人物', scene: '场景', prop: '道具' };

function packKind(value) {
  if (value === 'scene' || value === 'prop') return value;
  return 'character';
}

function noteText(value) {
  return String(value || '').trim().slice(0, 80);
}

function parseJson(raw, fallback) {
  try {
    const data = JSON.parse(raw || '');
    return data == null ? fallback : data;
  } catch {
    return fallback;
  }
}

function fileNames(raw) {
  return parseJson(raw, []).map(item => (typeof item === 'string' ? item : item?.file || item?.name || '')).filter(Boolean);
}

function noteMap(raw) {
  const data = parseJson(raw, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

function isSceneMasterNote(note) {
  return String(note || '').includes('场景参考图');
}

function defaultSceneNames(names, notes) {
  const masters = names.filter(name => isSceneMasterNote((notes || {})[name]));
  if (masters.length) return masters;
  return names.length ? [ names[0] ] : [];
}

function chosenNames(names, assetId, picks, options = {}) {
  const list = picks && typeof picks === 'object' ? (picks[assetId] ?? picks[String(assetId)]) : undefined;
  if (Array.isArray(list)) {
    const allow = new Set(list.map(name => path.basename(String(name || ''))).filter(Boolean));
    return names.filter(name => allow.has(name));
  }
  if (options.kind === 'scene') return defaultSceneNames(names, options.notes || {});
  return names;
}

function packLimit(kind) {
  return kind === 'scene' ? Number.POSITIVE_INFINITY : MAX_PER_PACK;
}

function masterNote(kind) {
  if (kind === 'scene') return '【场景参考图】';
  if (kind === 'prop') return '【道具参考图】';
  return '【全景人像参考图】';
}

function decodeImage(file) {
  const payload = String(file?.data_base64 || '');
  const raw = payload.includes(',') ? payload.slice(payload.indexOf(',') + 1) : payload;
  const bytes = Buffer.from(raw, 'base64');
  if (!bytes.length) {
    const error = new Error('图片内容为空');
    error.status = 400;
    throw error;
  }
  const ext = String(file.filename || '').toLowerCase().match(/\.(png|jpe?g|webp)$/);
  return { bytes, ext: ext ? ext[0].replace('jpeg', 'jpg') : '.png' };
}

class RefmodService extends Service {
  async owned(projectId, id) {
    const row = await this.ctx.model.Refmod.findByPk(id);
    if (!row || String(row.project_id) !== String(projectId)) this.ctx.throw(404, '包不存在');
    return row;
  }

  present(row) {
    const images = fileNames(row.images);
    const notes = noteMap(row.image_notes);
    return {
      id: row.id,
      project_id: row.project_id,
      asset_id: row.asset_id || null,
      kind: packKind(row.kind),
      name: row.name,
      image_count: images.length,
      cover: images[0] || '',
      images,
      notes,
      items: images.map(name => ({ name, note: noteText(notes[name]) })),
      created_at: row.created_at,
    };
  }

  lockLines(entries) {
    const lines = [];
    let cursor = 0;
    let index = 0;
    const list = Array.isArray(entries) ? entries : [];
    while (index < list.length) {
      const entry = list[index] || {};
      const name = String(entry.name || '').trim();
      if (!name) {
        cursor += 1;
        const note = String(entry.note || '').trim();
        if (note) lines.push(`<Picture ${cursor}>：${note}`);
        index += 1;
        continue;
      }
      const scene = Boolean(entry.scene);
      const prop = Boolean(entry.prop);
      const who = prop ? `道具「${name}」` : `${scene ? '场景' : '角色'}「${name}」`;
      const batch = [];
      while (index < list.length) {
        const next = list[index] || {};
        if (String(next.name || '').trim() !== name || Boolean(next.scene) !== scene || Boolean(next.prop) !== prop) break;
        batch.push(next);
        index += 1;
      }
      batch.forEach(item => {
        cursor += 1;
        const note = String(item.note || '').trim();
        if (note) lines.push(`<Picture ${cursor}>：${note}`);
        lines.push(`<Picture ${cursor}> 是${who}的参考图`);
      });
      lines.push(`这些图都是${who}，按每张图自己的说明使用，不要互相替代`);
      if (name) lines.push(`文中的「${name}」外貌使用 ${batch.map((_, offset) => `<Picture ${cursor - batch.length + offset + 1}>`).join(' ')}`);
      const fact = batch.map(item => String(item.fact || '').trim()).find(Boolean);
      if (fact) lines.push(fact);
    }
    if (lines.length) {
      lines.push('脸、发型、体态和常服以这些参考图为准。正文里的外貌描写让位于参考图，不要另画一张脸或另一套常服。');
    }
    return lines.join('\n');
  }

  normalizePicks(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const out = {};
    Object.entries(raw).forEach(([ key, value ]) => {
      const id = Number(key);
      if (!id || !Array.isArray(value)) return;
      out[id] = value.map(name => path.basename(String(name || ''))).filter(Boolean);
    });
    return out;
  }

  async storedPicks(projectId, shotId) {
    const rows = await this.ctx.model.ShotBinding.findAll({
      where: { project_id: projectId, shot_id: shotId },
    });
    const out = {};
    let any = false;
    rows.forEach(row => {
      if (row.refmod_files == null || row.refmod_files === '') return;
      const list = parseJson(row.refmod_files, null);
      if (!Array.isArray(list)) return;
      out[row.asset_id] = list.map(name => path.basename(String(name || ''))).filter(Boolean);
      any = true;
    });
    return any ? out : null;
  }

  assetFileAbsolute(projectId, referencePath) {
    const name = path.basename(String(referencePath || '').split('?')[0]);
    if (!name) return null;
    const relative = path.join('asset-files', String(projectId), name);
    const absolute = resolveInside(outputRoot(this.app), relative);
    if (!absolute || !fs.existsSync(absolute)) return null;
    return absolute;
  }

  async ensureMasterGallery(projectId, asset) {
    if (!asset || asset.disabled || !VISUAL_KINDS.has(asset.kind)) return null;
    const existing = await this.ctx.model.Refmod.findOne({
      where: { project_id: projectId, asset_id: asset.id },
    });
    if (existing && fileNames(existing.images).length) return existing;
    const absolute = this.assetFileAbsolute(projectId, asset.reference_path);
    if (!absolute) return existing;
    const ext = path.extname(absolute) || '.png';
    const file = {
      filename: `master${ext}`,
      data_base64: fs.readFileSync(absolute).toString('base64'),
      note: masterNote(asset.kind),
    };
    try {
      if (!existing) return this.create(projectId, { asset_id: asset.id, images: [ file ] });
      return this.update(projectId, existing.id, { images: [ file ] });
    } catch (err) {
      this.ctx.logger.warn('[cartoon] 母镜头写入图集失败 %s', err.message);
      return existing;
    }
  }

  async ensureMasterGalleries(projectId, assets) {
    const list = Array.isArray(assets) ? assets : [];
    for (const asset of list) {
      await this.ensureMasterGallery(projectId, asset);
    }
  }

  selectedGalleryNotes(asset, pack, picks) {
    if (!asset || !pack) return [];
    const presented = Array.isArray(pack.images) ? pack : this.present(pack);
    const names = chosenNames(presented.images || [], asset.id, picks, {
      kind: asset.kind,
      notes: presented.notes || {},
    });
    return names.map(name => noteText(presented.notes?.[name]) || '参考图');
  }

  async selectedFiles(projectId, asset, picks) {
    if (!asset) return [];
    await this.ensureMasterGallery(projectId, asset);
    const packed = await this.filesForAsset(projectId, asset.id);
    const pack = {
      images: packed.map(file => file.filename),
      notes: Object.fromEntries(packed.map(file => [ file.filename, file.note || '' ])),
    };
    const names = chosenNames(pack.images, asset.id, picks, { kind: asset.kind, notes: pack.notes });
    const allow = new Set(names);
    return packed.filter(file => allow.has(file.filename));
  }

  async list(projectId) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: projectId } });
    await this.ensureMasterGalleries(projectId, assets.filter(row => VISUAL_KINDS.has(row.kind) && !row.disabled));
    const rows = await this.ctx.model.Refmod.findAll({
      where: { project_id: projectId },
      order: [[ 'id', 'DESC' ]],
    });
    const byId = new Map(assets.map(row => [ row.id, row ]));
    return rows.filter(row => row.asset_id).map(row => {
      const asset = byId.get(row.asset_id);
      return {
        ...this.present(row),
        asset_name: asset?.name || '',
        asset_kind: asset?.kind || '',
      };
    });
  }

  async lockCharacterIds(projectId, shot, requestedIds, parts) {
    const requested = [ ...new Set((requestedIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    const visuals = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, kind: [ 'character', 'scene' ], disabled: false },
    });
    const allowed = new Set(visuals.map(row => row.id));
    const picked = requested.filter(id => allowed.has(id));
    const fields = Array.isArray(shot?.overridden_fields) ? shot.overridden_fields : [];
    if (fields.includes('assets')) return picked;
    const extra = mentionedAssetIds(shotText(parts || {}), visuals)
      .map(id => Number(id))
      .filter(id => allowed.has(id) && !picked.includes(id));
    return picked.concat(extra);
  }

  async composePrompt(projectId, assetIds, shotPrompt, options) {
    const pictures = options === true || options?.pictures === true;
    const lock = Boolean(options && typeof options === 'object' && options.lock);
    const useRefs = pictures || Boolean(options && typeof options === 'object' && options.useRefs);
    const ids = [ ...new Set((assetIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    const assets = ids.length
      ? await this.ctx.model.Asset.findAll({ where: { project_id: projectId, id: ids } })
      : [];
    const byId = new Map(assets.map(row => [ row.id, row ]));
    const ordered = ids
      .map(id => byId.get(id))
      .filter(row => row && !row.disabled && VISUAL_KINDS.has(row.kind));
    const used = ordered;
    await this.ensureMasterGalleries(projectId, used);
    const packs = used.length
      ? await this.ctx.model.Refmod.findAll({
        where: { project_id: projectId, asset_id: used.map(row => row.id) },
      })
      : [];
    const packByAsset = new Map(packs.map(row => [ row.asset_id, row ]));
    const lines = [];
    const entries = [];
    const refmodIds = [];
    const picks = options?.picks || null;
    used.forEach(asset => {
      const pack = packByAsset.get(asset.id);
      const notes = pack ? noteMap(pack.image_notes) : {};
      const names = useRefs && pack ? chosenNames(fileNames(pack.images), asset.id, picks, { kind: asset.kind, notes }) : [];
      const label = KIND_LABEL[asset.kind] || '资产';
      const scene = asset.kind === 'scene';
      const prop = asset.kind === 'prop';
      const fallback = scene ? sceneSubmitText(asset) : assetSubmitText(asset);
      const who = lock
        ? (prop ? `道具「${asset.name}」` : `${scene ? '场景' : '角色'}「${asset.name}」`)
        : `${label}「${asset.name}」`;
      if (useRefs && names.length && !pictures) {
        lines.push(who);
        return;
      }
      if (pictures && names.length) {
        const fact = scene || prop ? '' : cardLine(asset, true);
        names.forEach(name => {
          const note = noteText(notes[name]);
          entries.push({
            name: asset.name,
            scene,
            prop,
            note: note || `${prop ? '道具' : scene ? '场景' : '人物'}「${asset.name}」设定总图`,
            fact,
          });
        });
        refmodIds.push(pack.id);
        return;
      }
      if (lock) {
        lines.push(prop
          ? `${who}。锁定这个道具的外形，本段画面保持一致`
          : scene
            ? `${who}。锁定这个场景的空间、陈设和结构，本段画面保持一致`
            : `${who}。锁定这张脸、体态和服装，本段画面保持一致`);
        const fact = scene || prop ? '' : cardLine(asset, true);
        if (fact) lines.push(fact);
        if (scene && fallback) lines.push(fallback);
        return;
      }
      lines.push(who);
      if (fallback) lines.push(fallback);
    });
    const locked = this.lockLines(entries);
    if (locked) lines.unshift(locked);
    const shot = String(shotPrompt || '').trim();
    const positive = lines.length
      ? [ lines.join('\n'), lock ? shot : (shot ? `镜头：${shot}` : '') ].filter(Boolean).join('\n')
      : shot;
    return { positive, refmodIds };
  }

  async create(projectId, payload) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const assetId = Number(payload?.asset_id);
    if (!assetId) this.ctx.throw(400, '请先选中已保存的角色、场景或道具');
    const asset = await this.ctx.model.Asset.findByPk(assetId);
    if (!asset || String(asset.project_id) !== String(projectId)) this.ctx.throw(404, '资产不存在');
    if (!VISUAL_KINDS.has(asset.kind)) this.ctx.throw(400, '只有角色、场景和道具可以绑 RefMod');
    if (asset.disabled) this.ctx.throw(400, '停用的资产不能绑 RefMod');
    const taken = await this.ctx.model.Refmod.findOne({ where: { project_id: projectId, asset_id: asset.id } });
    if (taken) this.ctx.throw(400, '这个资产已经有 RefMod，先删除再新增');
    const images = Array.isArray(payload?.images) ? payload.images : [];
    const label = KIND_LABEL[asset.kind] || '资产';
    if (!images.length) this.ctx.throw(400, `请至少上传一张该${label}的图片`);
    if (images.length > packLimit(asset.kind)) this.ctx.throw(400, `一个包最多 ${MAX_PER_PACK} 张图`);
    const row = await this.ctx.model.Refmod.create({
      project_id: Number(projectId),
      asset_id: asset.id,
      kind: packKind(asset.kind),
      name: asset.name,
      images: '[]',
      created_at: new Date(),
    });
    const dir = path.join(outputRoot(this.app), 'refmods', String(projectId), String(row.id));
    fs.mkdirSync(dir, { recursive: true });
    const saved = [];
    const notes = {};
    images.forEach((file, index) => {
      const image = decodeImage(file);
      const filename = `${index}${image.ext}`;
      fs.writeFileSync(path.join(dir, filename), image.bytes);
      saved.push(filename);
      const note = noteText(file.note);
      if (note) notes[filename] = note;
    });
    await row.update({ images: JSON.stringify(saved), image_notes: JSON.stringify(notes) });
    return { ...this.present(await row.reload()), asset_name: asset.name, asset_kind: asset.kind };
  }

  async filesForAsset(projectId, assetId) {
    const asset = await this.ctx.model.Asset.findByPk(assetId);
    if (asset && String(asset.project_id) === String(projectId)) {
      await this.ensureMasterGallery(projectId, asset);
    }
    const row = await this.ctx.model.Refmod.findOne({
      where: { project_id: projectId, asset_id: assetId },
    });
    if (!row) return [];
    const notes = noteMap(row.image_notes);
    const dir = path.join(outputRoot(this.app), 'refmods', String(projectId), String(row.id));
    return fileNames(row.images).map(name => {
      const filename = path.basename(String(name || ''));
      const absolute = resolveInside(dir, filename);
      if (!absolute || !fs.existsSync(absolute)) return null;
      return {
        filename,
        bytes: fs.readFileSync(absolute),
        ext: path.extname(filename) || '.png',
        note: noteText(notes[filename]),
      };
    }).filter(Boolean);
  }

  async storeSheets(projectId, asset, images) {
    const files = (Array.isArray(images) ? images : []).map(item => ({
      filename: item.filename,
      data_base64: Buffer.from(item.bytes).toString('base64'),
      note: item.note,
    }));
    if (!files.length) this.ctx.throw(400, '没有可写入的参考图');
    const existing = await this.ctx.model.Refmod.findOne({
      where: { project_id: projectId, asset_id: asset.id },
    });
    if (!existing) return this.create(projectId, { asset_id: asset.id, images: files });
    return this.update(projectId, existing.id, { remove: fileNames(existing.images), images: files });
  }

  async storeSheet(projectId, asset, bytes, options = {}) {
    const reset = Boolean(options.reset);
    const file = {
      filename: 'sheet.png',
      data_base64: Buffer.from(bytes).toString('base64'),
      note: options.note || '设定图',
    };
    const existing = await this.ctx.model.Refmod.findOne({
      where: { project_id: projectId, asset_id: asset.id },
    });
    if (!existing) return this.create(projectId, { asset_id: asset.id, images: [ file ] });
    const images = fileNames(existing.images);
    if (images.length && !reset) return this.present(existing);
    if (!images.length) return this.update(projectId, existing.id, { images: [ file ] });
    return this.update(projectId, existing.id, { remove: images, images: [ file ] });
  }

  async update(projectId, id, payload) {
    const row = await this.owned(projectId, id);
    let images = fileNames(row.images);
    const notes = noteMap(row.image_notes);
    const remove = (Array.isArray(payload?.remove) ? payload.remove : [])
      .map(name => path.basename(String(name || '')))
      .filter(name => images.includes(name));
    if (remove.length) {
      const dir = path.join(outputRoot(this.app), 'refmods', String(projectId), String(row.id));
      remove.forEach(name => {
        fs.rmSync(path.join(dir, name), { force: true });
        delete notes[name];
      });
      images = images.filter(name => !remove.includes(name));
    }
    if (payload?.notes && typeof payload.notes === 'object' && !Array.isArray(payload.notes)) {
      images.forEach(name => {
        if (payload.notes[name] == null) return;
        const note = noteText(payload.notes[name]);
        if (note) notes[name] = note;
        else delete notes[name];
      });
    }
    const incoming = Array.isArray(payload?.images) ? payload.images : [];
    const owner = row.asset_id ? await this.ctx.model.Asset.findByPk(row.asset_id) : null;
    if (images.length + incoming.length > packLimit(owner?.kind || row.kind)) {
      this.ctx.throw(400, `一个包最多 ${MAX_PER_PACK} 张图`);
    }
    if (incoming.length) {
      const dir = path.join(outputRoot(this.app), 'refmods', String(projectId), String(row.id));
      fs.mkdirSync(dir, { recursive: true });
      let cursor = images.reduce((max, name) => {
        const num = Number(String(name).replace(/\..*$/, ''));
        return Number.isFinite(num) ? Math.max(max, num) : max;
      }, -1);
      incoming.forEach(file => {
        cursor += 1;
        const image = decodeImage(file);
        const filename = `${cursor}${image.ext}`;
        fs.writeFileSync(path.join(dir, filename), image.bytes);
        images.push(filename);
        const note = noteText(file.note);
        if (note) notes[filename] = note;
      });
    }
    if (!images.length) this.ctx.throw(400, '至少留一张参考图');
    await row.update({ images: JSON.stringify(images), image_notes: JSON.stringify(notes) });
    const asset = row.asset_id ? await this.ctx.model.Asset.findByPk(row.asset_id) : null;
    return { ...this.present(await row.reload()), asset_name: asset?.name || row.name, asset_kind: asset?.kind || row.kind };
  }

  async stageTemporary(projectId, payload) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const files = Array.isArray(payload?.files) ? payload.files : [];
    if (!files.length) this.ctx.throw(400, '这一镜没有可合并的设定图');
    if (files.length > MAX_TOTAL) this.ctx.throw(400, `一次最多挂 ${MAX_TOTAL} 张参考图`);
    const row = await this.ctx.model.Refmod.create({
      project_id: Number(projectId),
      asset_id: null,
      kind: 'character',
      name: String(payload.name || '临时参考').slice(0, 200),
      images: '[]',
      image_notes: '{}',
      created_at: new Date(),
    });
    const dir = path.join(outputRoot(this.app), 'refmods', String(projectId), String(row.id));
    fs.mkdirSync(dir, { recursive: true });
    const saved = [];
    const notes = {};
    files.forEach((file, index) => {
      const ext = String(file.ext || '.png').toLowerCase().replace('jpeg', 'jpg');
      const safeExt = [ '.png', '.jpg', '.webp' ].includes(ext) ? ext : '.png';
      const filename = `${index}${safeExt}`;
      fs.writeFileSync(path.join(dir, filename), file.bytes);
      saved.push(filename);
      const note = noteText(file.label || file.note);
      if (note) notes[filename] = note;
    });
    await row.update({ images: JSON.stringify(saved), image_notes: JSON.stringify(notes) });
    return this.present(await row.reload());
  }

  async remove(projectId, id) {
    const row = await this.owned(projectId, id);
    const dir = path.join(outputRoot(this.app), 'refmods', String(projectId), String(row.id));
    fs.rmSync(dir, { recursive: true, force: true });
    await row.destroy();
    return { id: row.id };
  }

  filePath(projectId, id, filename) {
    const row = this.ctx.model.Refmod;
    return row.findByPk(id).then(found => {
      if (!found || String(found.project_id) !== String(projectId)) this.ctx.throw(404, '包不存在');
      const base = path.basename(String(filename || ''));
      const images = fileNames(found.images);
      if (!base || !images.includes(base)) this.ctx.throw(404, '图片不存在');
      const relative = path.join('refmods', String(projectId), String(found.id), base);
      const absolute = resolveInside(outputRoot(this.app), relative);
      if (!absolute || !fs.existsSync(absolute)) this.ctx.throw(404, '图片不存在');
      return absolute;
    });
  }

  async imageFiles(projectId, ids, picks = null) {
    const files = [];
    const list = Array.isArray(ids) ? ids : [];
    for (const id of list) {
      const row = await this.owned(projectId, id);
      const notes = noteMap(row.image_notes);
      const owner = row.asset_id ? await this.ctx.model.Asset.findByPk(row.asset_id) : null;
      const images = chosenNames(fileNames(row.images), row.asset_id, picks, {
        kind: owner?.kind || row.kind,
        notes,
      });
      for (const filename of images) {
        const relative = path.join('refmods', String(projectId), String(row.id), filename);
        const absolute = resolveInside(outputRoot(this.app), relative);
        if (!absolute || !fs.existsSync(absolute)) this.ctx.throw(400, `包「${row.name}」缺了图片`);
        files.push({
          filename,
          data_base64: fs.readFileSync(absolute).toString('base64'),
          pack: row.name,
          label: noteText(notes[filename]) || `参考图「${row.name}」`,
        });
      }
    }
    if (!files.length) this.ctx.throw(400, '请选择至少一个包');
    if (files.length > MAX_TOTAL) {
      this.ctx.throw(400, `一次最多挂 ${MAX_TOTAL} 张参考图。人物和场景加起来超过时，每个包少放几张。`);
    }
    return files;
  }
}

module.exports = RefmodService;
