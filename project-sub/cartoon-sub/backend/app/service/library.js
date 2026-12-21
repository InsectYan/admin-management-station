'use strict';

const fs = require('fs');
const path = require('path');
const Service = require('egg').Service;
const { presetOf } = require('../lib/exportPresets');
const { outputRoot, resolveInside } = require('../lib/mediaPaths');
const { assertSceneParent } = require('../lib/sceneSpace');

const COPY_FIELDS = [
  'kind', 'name', 'description', 'reference_path', 'voice_key', 'speech_rate', 'emotion',
  'consistency_note', 'scene_type', 'front_path', 'side_path', 'back_path',
  'expression_note', 'costume_note', 'lora_ref', 'angle_paths', 'prop_category',
  'voice_lang', 'speaker_name', 'overhead_note', 'overhead_path', 'grid_camera_note',
];
const IMAGE_FIELDS = [ 'reference_path', 'front_path', 'side_path', 'back_path', 'angle_paths', 'overhead_path' ];
const VISUAL_KINDS = new Set([ 'character', 'scene', 'prop' ]);

const ASSET_KINDS = {
  characters: 'character',
  scenes: 'scene',
  props: 'prop',
  voices: 'voice',
  materials: 'material',
  brands: 'brand',
};

class LibraryService extends Service {
  async names(ids) {
    const rows = ids.length
      ? await this.ctx.model.Project.findAll({ where: { id: ids } })
      : [];
    return new Map(rows.map(row => [ row.id, row ]));
  }

  presentProject(row, projects) {
    const project = projects.get(row.project_id);
    return {
      ...row.toJSON(),
      row_key: `asset-${row.id}`,
      source: 'asset',
      project_name: project ? `${project.name}-${row.name}` : '',
      projects: row.project_id ? [{ id: row.project_id, name: project?.name || '', asset_id: row.id, asset_name: row.name }] : [],
      is_public: false,
      shared_label: '',
    };
  }

  presentMaster(shared, links, projects) {
    const bound = links.map(row => ({
      id: row.project_id,
      name: projects.get(row.project_id)?.name || '',
      asset_id: row.id,
      asset_name: row.name,
    }));
    return {
      ...shared.toJSON(),
      row_key: `library-${shared.id}`,
      source: 'library',
      library_asset_id: shared.id,
      project_id: bound.length === 1 ? bound[0].id : null,
      project_name: bound.map(item => `${item.name}-${item.asset_name}`).filter(item => item !== '-').join('\n'),
      projects: bound,
      parent_asset_id: shared.parent_library_asset_id || null,
      is_public: Boolean(shared.is_public),
      shared_label: `共享 #${shared.id}`,
      gallery: this.parseGallery(shared.gallery_json),
    };
  }

  parseGallery(raw) {
    try {
      const data = JSON.parse(raw || '[]');
      if (!Array.isArray(data)) return [];
      return data.map(item => ({
        path: String(item?.path || '').split('?')[0],
        note: String(item?.note || '').trim().slice(0, 80),
      })).filter(item => item.path.includes('/library/asset-files/'));
    } catch {
      return [];
    }
  }

  normalizeGallery(raw, kind) {
    if (!VISUAL_KINDS.has(kind)) return [];
    const items = this.parseGallery(JSON.stringify(Array.isArray(raw) ? raw : []));
    if (kind !== 'scene' && items.length > 8) this.ctx.throw(400, '一个包最多 8 张图');
    return items;
  }

  async writeProjectGallery(projectId, asset, items) {
    const existing = await this.ctx.model.Refmod.findOne({
      where: { project_id: Number(projectId), asset_id: asset.id },
    });
    const images = [];
    for (const item of items) {
      const absolute = this.storedFile(item.path);
      if (!absolute) continue;
      images.push({
        filename: path.basename(absolute),
        data_base64: fs.readFileSync(absolute).toString('base64'),
        note: item.note || '',
      });
    }
    if (!images.length) {
      if (existing) await this.ctx.service.refmod.remove(projectId, existing.id);
      return;
    }
    if (!existing) {
      await this.ctx.service.refmod.create(projectId, { asset_id: asset.id, images });
      return;
    }
    const names = this.ctx.service.refmod.present(existing).images;
    await this.ctx.service.refmod.update(projectId, existing.id, { remove: names, images });
  }

  async assets(kind, query = {}) {
    if (kind && !ASSET_KINDS[kind]) this.ctx.throw(400, '资产分类不存在');
    const { Op } = this.app.Sequelize;
    const projectId = Number(query.project_id) || null;
    const where = {};
    if (kind === 'materials') where.kind = { [Op.in]: [ 'bgm', 'sfx', 'subtitle_style', 'transition' ] };
    else if (kind) where.kind = ASSET_KINDS[kind];
    const rows = await this.ctx.model.Asset.findAll({ where, order: [[ 'id', 'DESC' ]], limit: 300 });
    const projects = await this.names([ ...new Set(rows.map(row => row.project_id).filter(Boolean)) ]);
    const linked = new Map();
    const plain = [];
    rows.forEach(row => {
      if (row.library_asset_id) {
        const bucket = linked.get(row.library_asset_id) || [];
        bucket.push(row);
        linked.set(row.library_asset_id, bucket);
        return;
      }
      plain.push(row);
    });
    let masters = [];
    if (kind !== 'materials') {
      const libraryWhere = { disabled: false };
      if (kind) libraryWhere.kind = ASSET_KINDS[kind];
      masters = await this.ctx.model.LibraryAsset.findAll({
        where: libraryWhere,
        order: [[ 'id', 'DESC' ]],
        limit: 200,
      });
    }
    const used = new Set();
    const listed = masters.map(shared => {
      used.add(shared.id);
      return this.presentMaster(shared, linked.get(shared.id) || [], projects);
    });
    const orphans = [];
    linked.forEach((links, id) => {
      if (!used.has(id)) links.forEach(row => orphans.push(row));
    });
    let result = [
      ...listed,
      ...plain.concat(orphans).map(row => this.presentProject(row, projects)),
    ];
    if (projectId) {
      result = result.filter(row => (row.projects || []).some(item => Number(item.id) === projectId));
    }
    return result;
  }

  splitPaths(value) {
    return String(value || '').split('\n').map(item => item.trim()).filter(Boolean);
  }

  storedFile(stored) {
    const text = String(stored || '');
    let relative = '';
    if (text.includes('/library/asset-files/')) {
      relative = path.join('asset-files', 'library', path.basename(text.split('?')[0]));
    } else {
      const matched = text.match(/\/projects\/(\d+)\/asset-files\/([^/?#]+)/);
      if (!matched) return null;
      relative = path.join('asset-files', matched[1], matched[2]);
    }
    const absolute = resolveInside(outputRoot(this.app), relative);
    if (!absolute || !fs.existsSync(absolute)) return null;
    return absolute;
  }

  async rewritePaths(projectId, value) {
    const out = [];
    for (const part of this.splitPaths(value)) {
      if (part.startsWith(`/projects/${projectId}/asset-files/`)) {
        out.push(part);
        continue;
      }
      const from = this.storedFile(part);
      if (!from) continue;
      const filename = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${path.extname(from) || '.png'}`;
      const dir = path.join(outputRoot(this.app), 'asset-files', String(projectId));
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync(from, path.join(dir, filename));
      out.push(`/projects/${projectId}/asset-files/${filename}`);
    }
    return out.join('\n');
  }

  async archivePaths(value) {
    const out = [];
    for (const part of this.splitPaths(value)) {
      if (part.includes('/library/asset-files/') && this.storedFile(part)) {
        out.push(part.split('?')[0]);
        continue;
      }
      const from = this.storedFile(part);
      if (!from) {
        if (part && !part.startsWith('/projects/') && !part.startsWith('/library/')) out.push(part);
        continue;
      }
      const filename = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${path.extname(from) || '.png'}`;
      const dir = path.join(outputRoot(this.app), 'asset-files', 'library');
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync(from, path.join(dir, filename));
      out.push(`/library/asset-files/${filename}`);
    }
    return out.join('\n');
  }

  async masterFromPayload(payload, isPublic) {
    const kinds = [ 'character', 'scene', 'prop', 'voice', 'brand' ];
    const kind = kinds.includes(payload.kind) ? payload.kind : 'character';
    const fields = this.ctx.service.project.assetFields(payload, kind, '');
    const parentId = kind === 'scene' ? fields.parent_asset_id : null;
    await assertSceneParent(this.ctx, this.ctx.model.LibraryAsset, 'parent_library_asset_id', null, parentId);
    delete fields.parent_asset_id;
    delete fields.character_id;
    for (const key of IMAGE_FIELDS) fields[key] = await this.archivePaths(fields[key]);
    const gallery = this.normalizeGallery(payload.gallery, kind);
    return this.ctx.model.LibraryAsset.create({
      ...fields,
      description: String(fields.description || ''),
      parent_library_asset_id: parentId,
      is_public: isPublic !== false,
      gallery_json: JSON.stringify(gallery),
    });
  }

  async createMasterFromAsset(asset, isPublic) {
    const data = {
      kind: asset.kind,
      name: asset.name,
      description: String(asset.description || ''),
      is_public: Boolean(isPublic),
    };
    COPY_FIELDS.forEach(key => {
      if ([ 'kind', 'name', 'description' ].includes(key)) return;
      data[key] = asset[key] || '';
    });
    for (const key of IMAGE_FIELDS) data[key] = await this.archivePaths(data[key]);
    if (asset.kind === 'scene' && asset.parent_asset_id) {
      const parent = await this.ctx.model.Asset.findByPk(asset.parent_asset_id);
      if (parent?.library_asset_id) data.parent_library_asset_id = parent.library_asset_id;
    }
    return this.ctx.model.LibraryAsset.create(data);
  }

  async ensureMaster(asset, isPublic) {
    let shared = asset.library_asset_id
      ? await this.ctx.model.LibraryAsset.findByPk(asset.library_asset_id)
      : null;
    if (!shared || shared.disabled) {
      shared = await this.createMasterFromAsset(asset, isPublic);
      await asset.update({ library_asset_id: shared.id, library_revision: shared.revision });
      return shared;
    }
    if (isPublic != null) await shared.update({ is_public: Boolean(isPublic) });
    return shared;
  }

  async createShared(payload) {
    const name = String(payload.name || '').trim();
    if (!name) this.ctx.throw(400, '需要资产名称');
    return this.masterFromPayload({ ...payload, name }, payload.public !== false);
  }

  async setSharedVisibility(id, payload) {
    const shared = await this.ctx.model.LibraryAsset.findByPk(id);
    if (!shared || shared.disabled) this.ctx.throw(404, '共享资产不存在');
    const isPublic = payload.public === true;
    await shared.update({ is_public: isPublic });
    return { id: shared.id, is_public: isPublic };
  }

  async setVisibility(assetId, payload) {
    const asset = await this.ctx.model.Asset.findByPk(assetId);
    if (!asset || asset.disabled) this.ctx.throw(404, '资产不存在');
    const isPublic = payload.public === true;
    const shared = await this.ensureMaster(asset, isPublic);
    if (!isPublic) await shared.update({ is_public: false });
    return { id: shared.id, is_public: isPublic };
  }

  bindLinks(raw) {
    const list = Array.isArray(raw) ? raw : [];
    const byProject = new Map();
    list.forEach(item => {
      const projectId = Number(typeof item === 'object' ? (item?.project_id || item?.id) : item);
      const name = String(typeof item === 'object' ? item?.name : '').trim();
      if (!projectId) return;
      if (!name) this.ctx.throw(400, '挂到项目时需要填写这个项目里的名称');
      byProject.set(projectId, { projectId, name });
    });
    return [ ...byProject.values() ];
  }

  async syncProjects(libraryId, links) {
    const shared = await this.ctx.model.LibraryAsset.findByPk(libraryId);
    if (!shared || shared.disabled) this.ctx.throw(404, '共享资产不存在');
    const wanted = this.bindLinks(links);
    for (const item of wanted) await this.ctx.service.project.show(item.projectId);
    const linked = await this.ctx.model.Asset.findAll({ where: { library_asset_id: shared.id } });
    const have = new Map(linked.map(row => [ Number(row.project_id), row ]));
    for (const item of wanted) {
      const existing = have.get(item.projectId);
      if (!existing) {
        await this.linkShared(item.projectId, { library_asset_id: shared.id, name: item.name });
        continue;
      }
      if (existing.name !== item.name) await existing.update({ name: item.name });
    }
    const keep = new Set(wanted.map(item => item.projectId));
    for (const row of linked) {
      if (!keep.has(Number(row.project_id))) {
        await this.ctx.service.project.removeAsset(row.project_id, row.id);
      }
    }
    return { id: shared.id, project_ids: wanted.map(item => item.projectId) };
  }

  async syncAssetProjects(assetId, links) {
    const asset = await this.ctx.model.Asset.findByPk(assetId);
    if (!asset || asset.disabled) this.ctx.throw(404, '资产不存在');
    const shared = await this.ensureMaster(asset, null);
    return this.syncProjects(shared.id, links);
  }

  async bindShared(id, payload) {
    const projectId = Number(payload.project_id);
    if (!projectId) this.ctx.throw(400, '需要选择项目');
    return this.linkShared(projectId, { library_asset_id: id });
  }

  async updateShared(id, payload) {
    const shared = await this.ctx.model.LibraryAsset.findByPk(id);
    if (!shared || shared.disabled) this.ctx.throw(404, '共享资产不存在');
    const name = String(payload.name || shared.name || '').trim();
    if (!name) this.ctx.throw(400, '需要资产名称');
    const kind = [ 'character', 'scene', 'prop', 'voice', 'brand' ].includes(payload.kind) ? payload.kind : shared.kind;
    const fields = this.ctx.service.project.assetFields({ ...payload, name, kind }, kind, '');
    const parentId = kind === 'scene' ? fields.parent_asset_id : null;
    await assertSceneParent(this.ctx, this.ctx.model.LibraryAsset, 'parent_library_asset_id', shared.id, parentId);
    delete fields.parent_asset_id;
    delete fields.character_id;
    for (const key of IMAGE_FIELDS) fields[key] = await this.archivePaths(fields[key]);
    const previousDescription = String(shared.description || '');
    const previousGallery = this.parseGallery(shared.gallery_json);
    const previousImages = {};
    IMAGE_FIELDS.forEach(key => { previousImages[key] = shared[key] || ''; });
    const hasGallery = Array.isArray(payload.gallery);
    const gallery = hasGallery ? this.normalizeGallery(payload.gallery, kind) : previousGallery;
    const revision = shared.revision + 1;
    await shared.update({
      ...fields,
      name,
      kind,
      description: String(fields.description || ''),
      parent_library_asset_id: parentId,
      gallery_json: JSON.stringify(gallery),
      revision,
      is_public: payload.public == null ? shared.is_public : payload.public !== false,
    });
    await shared.reload();
    const descriptionChanged = previousDescription !== String(shared.description || '');
    const galleryChanged = JSON.stringify(previousGallery) !== JSON.stringify(gallery);
    const linked = await this.ctx.model.Asset.findAll({ where: { library_asset_id: shared.id } });
    for (const asset of linked) {
      const data = { library_revision: revision };
      COPY_FIELDS.forEach(key => {
        if (key === 'name') return;
        data[key] = shared[key] || '';
      });
      data.description = String(shared.description || '');
      for (const key of IMAGE_FIELDS) {
        data[key] = previousImages[key] === (shared[key] || '')
          ? (asset[key] || '')
          : await this.rewritePaths(asset.project_id, shared[key]);
      }
      if (kind === 'scene' && parentId) {
        const parent = await this.ctx.model.Asset.findOne({
          where: { project_id: asset.project_id, library_asset_id: parentId },
        });
        data.parent_asset_id = parent?.id || null;
      } else {
        data.parent_asset_id = null;
      }
      await asset.update(data);
      if (hasGallery && galleryChanged) await this.writeProjectGallery(asset.project_id, asset, gallery);
      if (!descriptionChanged) continue;
      const bindings = await this.ctx.model.ShotBinding.findAll({ where: { asset_id: asset.id } });
      for (const binding of bindings) {
        const shot = await this.ctx.model.Shot.findByPk(binding.shot_id);
        if (!shot) continue;
        const tasks = await this.ctx.model.Task.findAll({ where: { shot_id: shot.id, status: 'success' } });
        const outputs = tasks.length
          ? await this.ctx.model.Output.count({ where: { task_id: tasks.map(item => item.id) } })
          : 0;
        if (outputs) await shot.update({ asset_stale: true });
        else await shot.update({ description: shared.description, asset_stale: false });
      }
    }
    return { ...shared.toJSON(), gallery };
  }

  async linkShared(projectId, payload, seen = new Set()) {
    await this.ctx.service.project.show(projectId);
    const libraryId = Number(payload.library_asset_id);
    if (!libraryId) this.ctx.throw(400, '需要共享资产');
    if (seen.has(libraryId)) this.ctx.throw(400, '上级场景不能绕成环');
    const shared = await this.ctx.model.LibraryAsset.findByPk(libraryId);
    if (!shared || shared.disabled) this.ctx.throw(404, '共享资产不存在');
    const existing = await this.ctx.model.Asset.findOne({
      where: { project_id: Number(projectId), library_asset_id: shared.id },
    });
    if (existing) return existing;
    seen.add(libraryId);
    let parentAssetId = null;
    if (shared.kind === 'scene' && shared.parent_library_asset_id) {
      const parent = await this.linkShared(projectId, { library_asset_id: shared.parent_library_asset_id }, seen);
      parentAssetId = parent?.id || null;
    }
    const data = {
      project_id: Number(projectId),
      library_asset_id: shared.id,
      library_revision: shared.revision,
      disabled: false,
      parent_asset_id: parentAssetId,
      character_id: shared.kind === 'character'
        ? await this.ctx.service.project.nextCharacterId(projectId)
        : '',
    };
    COPY_FIELDS.forEach(key => {
      data[key] = shared[key] || '';
    });
    data.description = String(shared.description || '');
    const named = String(payload.name || '').trim();
    if (named) data.name = named;
    for (const key of IMAGE_FIELDS) data[key] = await this.rewritePaths(projectId, data[key]);
    const created = await this.ctx.model.Asset.create(data);
    const gallery = this.parseGallery(shared.gallery_json);
    if (gallery.length) await this.writeProjectGallery(projectId, created, gallery);
    else await this.ctx.service.refmod.ensureMasterGallery(projectId, created);
    return created;
  }

  decodeImage(file) {
    const payload = String(file?.data_base64 || '');
    const raw = payload.includes(',') ? payload.slice(payload.indexOf(',') + 1) : payload;
    const bytes = Buffer.from(raw, 'base64');
    if (!bytes.length) this.ctx.throw(400, '图片内容为空');
    const ext = String(file.filename || '').toLowerCase().match(/\.(png|jpe?g|webp)$/);
    return { bytes, ext: ext ? ext[0].replace('jpeg', 'jpg') : '.png' };
  }

  async saveImage(payload) {
    const image = this.decodeImage(payload);
    const dir = path.join(outputRoot(this.app), 'asset-files', 'library');
    fs.mkdirSync(dir, { recursive: true });
    const filename = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${image.ext}`;
    fs.writeFileSync(path.join(dir, filename), image.bytes);
    return { path: `/library/asset-files/${filename}` };
  }

  imagePath(filename) {
    const base = path.basename(String(filename || ''));
    if (!/^[a-z0-9]+\.(png|jpg|webp)$/i.test(base)) this.ctx.throw(404, '图片不存在');
    const absolute = resolveInside(outputRoot(this.app), path.join('asset-files', 'library', base));
    if (!absolute || !fs.existsSync(absolute)) this.ctx.throw(404, '图片不存在');
    return absolute;
  }

  async batches() {
    const rows = await this.ctx.model.Batch.findAll({ order: [[ 'id', 'DESC' ]], limit: 100 });
    const projects = await this.names([ ...new Set(rows.map(row => row.project_id)) ]);
    return rows.map(row => ({
      ...row.toJSON(),
      project_name: projects.get(row.project_id)?.name || '',
    }));
  }

  async reviews() {
    const rows = await this.ctx.model.Review.findAll({ order: [[ 'id', 'DESC' ]], limit: 100 });
    const projects = await this.names([ ...new Set(rows.map(row => row.project_id)) ]);
    return rows.map(row => ({
      id: row.id,
      project_id: row.project_id,
      project_name: projects.get(row.project_id)?.name || '',
      video_task_id: row.video_task_id,
      decision: row.decision,
      node: row.node,
      note: row.note,
    }));
  }

  async review(id) {
    const row = await this.ctx.model.Review.findByPk(id);
    if (!row) this.ctx.throw(404, '审核记录不存在');
    const project = await this.ctx.model.Project.findByPk(row.project_id);
    return {
      ...row.toJSON(),
      project_name: project?.name || '',
    };
  }

  async versions() {
    const rows = await this.ctx.model.Project.findAll({
      where: { deleted_at: null },
      order: [[ 'id', 'DESC' ]],
    });
    const [ shots, tasks, outputs ] = await Promise.all([
      this.ctx.model.Shot.findAll({ attributes: [ 'id', 'project_id' ] }),
      this.ctx.model.Task.findAll({ attributes: [ 'id', 'shot_id', 'status' ] }),
      this.ctx.model.Output.findAll({ attributes: [ 'id', 'task_id', 'version_stage' ] }),
    ]);
    const taskById = new Map(tasks.map(item => [ item.id, item ]));
    const renderedShots = new Set();
    const stages = new Map();
    for (const output of outputs) {
      const task = taskById.get(output.task_id);
      if (!task?.shot_id) continue;
      renderedShots.add(task.shot_id);
      const bucket = stages.get(task.shot_id) || { generated: 0, revised: 0, final: 0 };
      const stage = [ 'generated', 'revised', 'final' ].includes(output.version_stage) ? output.version_stage : 'generated';
      bucket[stage] += 1;
      stages.set(task.shot_id, bucket);
    }
    const labels = { draft: '草稿', generated: '生成版', revised: '修改版', final: '最终交付版' };
    return rows.map(row => {
      const counts = { draft: 0, generated: 0, revised: 0, final: 0 };
      for (const shot of shots.filter(item => item.project_id === row.id)) {
        if (!renderedShots.has(shot.id)) counts.draft += 1;
        const bucket = stages.get(shot.id);
        if (bucket) {
          counts.generated += bucket.generated;
          counts.revised += bucket.revised;
          counts.final += bucket.final;
        }
      }
      const stage_summary = [ 'draft', 'generated', 'revised', 'final' ]
        .filter(key => counts[key])
        .map(key => `${labels[key]} ${counts[key]}`)
        .join(' · ') || '还没有成片';
      return {
        id: row.id,
        name: row.name,
        content_type: row.content_type,
        pin_mode: row.pin_mode,
        package_id: row.package_id,
        package_version: row.package_version,
        stage_summary,
      };
    });
  }

  async exports() {
    const edits = await this.ctx.model.Edit.findAll({ order: [[ 'id', 'DESC' ]], limit: 100 });
    const projects = await this.names(edits.map(row => row.project_id));
    const result = [];
    for (const edit of edits) {
      const job = await this.ctx.model.EditJob.findOne({
        where: { edit_id: edit.id },
        order: [[ 'id', 'DESC' ]],
      });
      result.push({
        id: edit.id,
        project_id: edit.project_id,
        project_name: projects.get(edit.project_id)?.name || '',
        title: edit.title,
        status: job?.status || edit.status,
        width: edit.width,
        height: edit.height,
      });
    }
    const specs = await this.ctx.model.ExportSpec.findAll({ order: [[ 'id', 'DESC' ]], limit: 100 });
    const specProjects = await this.names([ ...new Set(specs.map(row => row.project_id)) ]);
    for (const spec of specs) {
      result.push({
        id: spec.id,
        project_id: spec.project_id,
        project_name: specProjects.get(spec.project_id)?.name || '',
        title: presetOf(spec.preset)?.label || spec.preset,
        status: spec.status,
        width: spec.width,
        height: spec.height,
        kind: 'spec',
      });
    }
    return result;
  }

  presentOutput(output, task, shot, project, snapshot) {
    const brief = task?.generation_brief || {};
    return {
      id: output.id,
      media_kind: output.media_kind,
      version_stage: output.version_stage,
      duration_ms: output.duration_ms,
      width: output.width,
      height: output.height,
      face_checked: output.face_checked,
      face_ok: output.face_ok,
      created_at: output.created_at,
      project_id: project?.id || task?.project_id || null,
      project_name: project?.name || '',
      project_deleted: Boolean(project?.deleted_at) || !project,
      shot_id: shot?.id || task?.shot_id || null,
      shot_code: shot?.shot_code || '',
      snapshot_id: snapshot?.id || null,
      snapshot_title: snapshot?.chapter_title || '',
      snapshot_deleted: Boolean(snapshot?.deleted_at),
      task: task ? {
        id: task.id,
        kind: task.kind,
        status: task.status,
        error_message: task.error_message || '',
        operator_name: task.operator_name || '',
        model_profile: task.model_profile || '',
        generation: {
          workflow_id: brief.workflow_id || null,
          workflow_name: brief.workflow_name || '',
          positive: brief.positive || '',
          negative: brief.negative || '',
          assets: Array.isArray(brief.assets) ? brief.assets : [],
          assets_recorded: Array.isArray(brief.assets),
          seed: brief.seed ?? null,
          duration_sec: brief.duration_sec ?? null,
        },
      } : null,
    };
  }

  async outputContext(rows) {
    const taskIds = [ ...new Set(rows.map(row => row.task_id).filter(Boolean)) ];
    const tasks = taskIds.length
      ? await this.ctx.model.Task.findAll({ where: { id: taskIds } })
      : [];
    const taskById = new Map(tasks.map(row => [ row.id, row ]));
    const shotIds = [ ...new Set(tasks.map(row => row.shot_id).filter(Boolean)) ];
    const shots = shotIds.length
      ? await this.ctx.model.Shot.findAll({ where: { id: shotIds } })
      : [];
    const shotById = new Map(shots.map(row => [ row.id, row ]));
    const importIds = [ ...new Set(shots.map(row => row.import_id).filter(Boolean)) ];
    const imports = importIds.length
      ? await this.ctx.model.Import.findAll({
        where: { id: importIds },
        attributes: [ 'id', 'chapter_title', 'deleted_at' ],
      })
      : [];
    const importById = new Map(imports.map(row => [ row.id, row ]));
    const editJobIds = [ ...new Set(rows.map(row => row.edit_job_id).filter(Boolean)) ];
    const editJobs = editJobIds.length
      ? await this.ctx.model.EditJob.findAll({ where: { id: editJobIds } })
      : [];
    const editIds = [ ...new Set(editJobs.map(row => row.edit_id).filter(Boolean)) ];
    const edits = editIds.length
      ? await this.ctx.model.Edit.findAll({ where: { id: editIds } })
      : [];
    const editById = new Map(edits.map(row => [ row.id, row ]));
    const editJobById = new Map(editJobs.map(row => [ row.id, row ]));
    const projectIds = [
      ...tasks.map(row => row.project_id),
      ...edits.map(row => row.project_id),
    ].filter(Boolean);
    const projects = await this.names([ ...new Set(projectIds) ]);
    return { taskById, shotById, importById, editById, editJobById, projects };
  }

  locateOutput(output, context) {
    const task = output.task_id ? context.taskById.get(output.task_id) : null;
    const shot = task?.shot_id ? context.shotById.get(task.shot_id) : null;
    let projectId = task?.project_id || null;
    if (!projectId && output.edit_job_id) {
      const job = context.editJobById.get(output.edit_job_id);
      projectId = job ? context.editById.get(job.edit_id)?.project_id : null;
    }
    const project = projectId ? context.projects.get(projectId) : null;
    const snapshot = shot?.import_id ? context.importById.get(shot.import_id) : null;
    return { task, shot, project, snapshot };
  }

  async outputs() {
    const rows = await this.ctx.model.Output.findAll({ order: [[ 'id', 'DESC' ]] });
    const context = await this.outputContext(rows);
    return rows.map(row => {
      const found = this.locateOutput(row, context);
      return this.presentOutput(row, found.task, found.shot, found.project, found.snapshot);
    });
  }

  async output(id) {
    const row = await this.ctx.model.Output.findByPk(id);
    if (!row) this.ctx.throw(404, '产物不存在');
    const context = await this.outputContext([ row ]);
    const found = this.locateOutput(row, context);
    return this.presentOutput(row, found.task, found.shot, found.project, found.snapshot);
  }
}

module.exports = LibraryService;
