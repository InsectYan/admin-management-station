'use strict';

const fs = require('fs');
const path = require('path');
const Service = require('egg').Service;
const { outputRoot, resolveInside } = require('../lib/mediaPaths');
const { assertSceneParent } = require('../lib/sceneSpace');
const {
  assertEnum, assertShotSizes, serializeShotSizes, normalizeShotSizes, splitIncomingStyle,
  assertCameraMoves, serializeCameraMoves, normalizeCameraMoves, composeProjectStyle,
} = require('../lib/cartoonMeta');
const { sameBody, keepsProductionText, withOverride } = require('../lib/rebasePlan');
const { reportAudit } = require('../lib/reportAudit');
const { videoTemplateDraft, templateGaps } = require('../lib/videoTemplates');
const { auditShot, mentionedAssetIds, shotText } = require('../lib/shotAssets');
const {
  VISUAL_KINDS: ADJUST_KINDS,
  uniqueIds,
  parseFiles,
  mappingOf,
  filesOf,
  remapIds,
  remapPicks,
  sceneAssetId,
  scriptSceneIds,
  defaultFiles,
} = require('../lib/assetAdjust');
const { characterTag, placeTag, normalizeScript } = require('../lib/rosterNames');
const { briefLook, findCharacterAsset, mergeCharacter, mergeIdentities, identitiesOf } = require('../lib/assetProfile');
const { uniquePrompt } = require('../lib/promptText');
const { stripEmbeddedStyle } = require('../lib/framePrompt');
const { promptCoveredMs, fitDurationSec, durationLimitsOf } = require('../lib/promptDuration');
const { topicPatch } = require('../lib/topics');
const { chapterParagraphs, matchExcerpt } = require('../lib/sourceExcerpt');
const { listOrder, neighborWhere, neighborOrder } = require('../lib/shotList');
const { list: listRuns, begin, finish, cancelOne, current } = require('../lib/activeRuns');
const {
  contentType,
  isLocal,
  pinModeOf,
  LEGACY_KEYS,
  panelFields,
  panelReady: fieldsReady,
  normalizePanel,
} = require('../lib/contentCatalog');

function clipEraNote(value) {
  return String(value || '').trim().slice(0, 2000);
}

function frameBoardJobs(app) {
  if (!app.frameBoardJobs) app.frameBoardJobs = new Map();
  return app.frameBoardJobs;
}

function frameSideLocks(app) {
  if (!app.frameSideLocks) app.frameSideLocks = new Set();
  return app.frameSideLocks;
}

function referenceCap(choice) {
  const slots = (choice?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
  if (!slots.length) return 0;
  const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
  if (expanded) return Number(expanded.limit);
  return slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
}

function boardSeed() {
  const digits = 8 + Math.floor(Math.random() * 3);
  const min = 10 ** (digits - 1);
  return min + Math.floor(Math.random() * (10 ** digits - min));
}

function cleanFrameForm(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const ids = value => [ ...new Set((Array.isArray(value) ? value : []).map(id => Number(id)).filter(id => id > 0)) ].slice(0, 40);
  const picks = value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const out = {};
    Object.entries(value).forEach(([ key, names ]) => {
      const id = Number(key);
      if (!id || !Array.isArray(names)) return;
      out[id] = names.map(name => path.basename(String(name || ''))).filter(Boolean).slice(0, 40);
    });
    return out;
  };
  const width = Math.round(Number(raw.width));
  const height = Math.round(Number(raw.height));
  return {
    width: Number.isInteger(width) && width >= 0 ? width : 0,
    height: Number.isInteger(height) && height >= 0 ? height : 0,
    start_assets: ids(raw.start_assets),
    end_assets: ids(raw.end_assets),
    start_refmods: picks(raw.start_refmods),
    end_refmods: picks(raw.end_refmods),
  };
}

function presentPrompt(row, style) {
  if (!row) return null;
  const json = row.toJSON ? row.toJSON() : { ...row };
  const label = style?.visual_style_label;
  const prompt = style?.visual_style_prompt;
  json.positive_zh = stripEmbeddedStyle(uniquePrompt(json.positive_zh), label, prompt);
  json.frame_start_zh = stripEmbeddedStyle(uniquePrompt(json.frame_start_zh), label, prompt);
  json.frame_end_zh = stripEmbeddedStyle(uniquePrompt(json.frame_end_zh), label, prompt);
  return json;
}

function presentAsset(row, style) {
  const json = row.toJSON ? row.toJSON() : { ...row };
  const label = style?.visual_style_label;
  const prompt = style?.visual_style_prompt;
  json.description = stripEmbeddedStyle(json.description, label, prompt);
  json.consistency_note = stripEmbeddedStyle(json.consistency_note, label, prompt);
  return json;
}

function assetFileNames(projectId, row) {
  const marker = `/projects/${projectId}/asset-files/`;
  const raw = [ row.front_path, row.side_path, row.back_path, row.reference_path, row.angle_paths, row.overhead_path ]
    .filter(Boolean)
    .join('\n');
  const names = new Set();
  raw.split(/[\n,，]/).forEach(part => {
    const text = String(part || '').trim();
    const index = text.indexOf(marker);
    if (index < 0) return;
    const name = path.basename(text.slice(index + marker.length).split(/[?#]/)[0]);
    if (/^[a-z0-9]+\.(png|jpe?g|webp)$/i.test(name)) names.add(name);
  });
  return [ ...names ];
}

function decodeAssetImage(file) {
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

function cleanNoteMap(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  Object.entries(raw).forEach(([ key, value ]) => {
    const name = String(key || '').trim().slice(0, 80);
    if (!name) return;
    out[name] = String(value ?? '').trim().slice(0, 500);
  });
  return out;
}

function stageNoteMap(list) {
  const out = {};
  (Array.isArray(list) ? list : []).forEach(item => {
    const name = String(item?.name || '').trim().slice(0, 80);
    if (!name) return;
    out[name] = String(item?.stage_note || '').trim().slice(0, 500);
  });
  return out;
}

function unwrap(json) {
  if (json && Object.prototype.hasOwnProperty.call(json, 'data')) return json.data;
  return json;
}

function indexOutlineVolumes(volumes) {
  const map = new Map();
  for (const vol of volumes || []) {
    const title = String(vol?.title || '').trim();
    const put = node => {
      if (!node) return;
      if (node.id) map.set(String(node.id), title);
      if (node.title) map.set(String(node.title), title);
    };
    put(vol);
    for (const group of vol.groups || []) {
      put(group);
      for (const section of group.sections || []) put(section);
    }
  }
  return map;
}

function formatSnapshotTitle(volumeTitle, chapterTitle) {
  const chapter = String(chapterTitle || '').trim() || '未命名章节';
  const volume = String(volumeTitle || '').trim();
  if (!volume || volume === '未关联大纲' || volume === '未命名卷') return chapter;
  if (chapter.startsWith(`${volume}·`)) return chapter;
  return `${volume}·${chapter}`;
}

async function frameFileMeta(app, relative) {
  if (!relative) return null;
  const absolute = resolveInside(outputRoot(app), relative);
  if (!absolute) return null;
  let handle;
  try {
    const stat = await fs.promises.stat(absolute);
    handle = await fs.promises.open(absolute, 'r');
    const header = Buffer.alloc(24);
    await handle.read(header, 0, 24, 0);
    const png = header.length >= 24 && header.toString('ascii', 1, 4) === 'PNG';
    return {
      mtime: Math.round(stat.mtimeMs),
      width: png ? header.readUInt32BE(16) : 0,
      height: png ? header.readUInt32BE(20) : 0,
    };
  } catch {
    return null;
  } finally {
    if (handle) await handle.close().catch(() => {});
  }
}

function sceneKeyOf(shot) {
  const index = Number(shot?.scene_index);
  if (Number.isInteger(index) && index > 0) return `n:${index}`;
  const label = String(shot?.scene_label || '').trim();
  return label ? `l:${label}` : '';
}

async function carryFrameList(app, projectId, prevId) {
  const dir = resolveInside(outputRoot(app), `frames/${projectId}/${prevId}`);
  if (!dir || !fs.existsSync(dir)) return [];
  let names = [];
  try {
    names = await fs.promises.readdir(dir);
  } catch {
    return [];
  }
  const ends = new Map();
  const lasts = new Map();
  names.forEach(name => {
    const end = /^b(\d+)-end\.png$/.exec(name);
    const last = /^b(\d+)-last\.png$/.exec(name);
    if (end) ends.set(Number(end[1]), name);
    if (last) lasts.set(Number(last[1]), name);
  });
  const indexes = [ ...new Set([ ...ends.keys(), ...lasts.keys() ]) ].sort((a, b) => a - b);
  const frames = [];
  for (const index of indexes) {
    const name = ends.get(index) || lasts.get(index);
    const meta = await frameFileMeta(app, `frames/${projectId}/${prevId}/${name}`);
    if (!meta) continue;
    frames.push({
      index,
      mtime: meta.mtime,
      width: meta.width,
      height: meta.height,
    });
  }
  return frames;
}

function novelBriefOf(novel) {
  const themes = (novel?.themes || []).map(item => item.name).filter(Boolean);
  return {
    id: novel?.id,
    title: novel?.title || '',
    creative_intent: novel?.creative_intent || '',
    summary: novel?.summary || '',
    story_overview: novel?.story_overview || '',
    genre: novel?.genre || '',
    genre_subcategory: novel?.genre_subcategory || '',
    novel_type: novel?.novel_type || '',
    themes,
    theme_ids: Array.isArray(novel?.theme_ids) ? novel.theme_ids.map(id => Number(id)).filter(id => id > 0) : [],
    genre_category_id: novel?.genre_category_id || null,
    genre_subcategory_id: novel?.genre_subcategory_id || null,
    length_id: novel?.length_id || null,
    audience_id: novel?.audience_id || null,
    update_pace_id: novel?.update_pace_id || null,
    target_audience: novel?.target_audience || '',
    update_cadence: novel?.update_cadence || '',
    author_name: novel?.author_name || '',
    progress_status: novel?.progress_status || '',
    progress_percent: novel?.progress_percent ?? null,
    word_count: novel?.word_count ?? null,
    chapter_written: novel?.chapter_written ?? null,
    chapter_total: novel?.chapter_total ?? null,
  };
}

class ProjectService extends Service {
  list() {
    return this.ctx.model.Project.findAll({
      where: { deleted_at: null },
      order: [[ 'id', 'DESC' ]],
    });
  }

  async remove(id) {
    const project = await this.ctx.model.Project.findByPk(id);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    await this.ctx.service.generate.stopProject(project.id);
    await project.update({ deleted_at: new Date() });
    return { id: project.id };
  }

  async show(id) {
    const project = await this.ctx.model.Project.findByPk(id);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    const episode = await this.ensureEpisode(project.id);
    const imports = await this.ctx.model.Import.findAll({ where: { project_id: id }, order: [[ 'id', 'ASC' ]] });
    await this.ensureShotCodes(id);
    const [ assets, shots ] = await Promise.all([
      this.ctx.model.Asset.findAll({ where: { project_id: id }, order: [[ 'id', 'ASC' ]] }),
      this.ctx.model.Shot.findAll({ where: { project_id: id }, order: listOrder() }),
    ]);
    const shotIds = shots.map(item => item.id);
    const prompts = shotIds.length
      ? await this.ctx.model.Prompt.findAll({ where: { shot_id: shotIds } })
      : [];
    const promptByShot = new Map(prompts.map(item => [ item.shot_id, item ]));
    await this.alignPromptDurations(shots, promptByShot);
    const importById = new Map(imports.map(item => [ item.id, item ]));
    let bindings = await this.ctx.model.ShotBinding.findAll({ where: { project_id: id }, order: [[ 'id', 'ASC' ]] });
    bindings = await this.fillMentionedAssets(id, shots, assets, importById, promptByShot, bindings);
    const pendingTasks = await this.ctx.model.Task.findAll({
      where: { project_id: id, status: [ 'queued', 'running', 'saving' ] },
      attributes: [ 'prompt_id', 'status' ],
    });
    const promptIds = pendingTasks
      .filter(item => item.prompt_id && [ 'queued', 'running', 'saving' ].includes(item.status))
      .map(item => item.prompt_id);
    const [ , live ] = await Promise.all([
      this.ctx.service.generate.settleProject(id).catch(err => {
        this.ctx.logger.warn('[cartoon] settle %s', err.message);
      }),
      this.ctx.service.generate.liveProgress(promptIds).catch(err => {
        this.ctx.logger.warn('[cartoon] progress %s', err.message);
        return {};
      }),
    ]);
    const tasks = await this.ctx.model.Task.findAll({
      where: { project_id: id },
      attributes: {
        exclude: [ 'workflow_snapshot' ],
        include: [
          [ this.app.Sequelize.literal('(workflow_snapshot IS NOT NULL)'), 'has_workflow_snapshot' ],
          [ this.app.Sequelize.literal(`(
            CASE
              WHEN workflow_snapshot IS NULL THEN NULL
              WHEN EXISTS (
                SELECT 1 FROM jsonb_object_keys(
                  CASE
                    WHEN jsonb_typeof(workflow_snapshot -> 'prompt') = 'object' THEN workflow_snapshot -> 'prompt'
                    ELSE workflow_snapshot
                  END
                ) AS dual_key
                WHERE dual_key LIKE 'dual-%'
              ) THEN TRUE
              ELSE FALSE
            END
          )`), 'dual_sample' ],
        ],
      },
      order: [[ 'id', 'DESC' ]],
    });
    const taskIds = tasks.map(item => item.id);
    const outputs = taskIds.length
      ? await this.ctx.model.Output.findAll({ where: { task_id: taskIds }, order: [[ 'id', 'ASC' ]] })
      : [];
    const shotById = new Map(shots.map(item => [ item.id, item ]));
    const copyBlocks = await this.ctx.model.CopyBlock.findAll({
      where: { project_id: id },
      order: [[ 'sort_order', 'ASC' ], [ 'id', 'ASC' ]],
    });
    let taskViews = tasks.map(task => ({
      ...this.ctx.service.generate.presentTask(task),
      ...(live[task.prompt_id] || {}),
      shot_description: shotById.get(task.shot_id)?.description || '',
      outputs: outputs.filter(item => item.task_id === task.id),
    }));
    if (taskViews.some(item => item.generation?.workflow_id && !item.generation.workflow_name)) {
      try {
        const names = await this.ctx.service.generate.workflowNames();
        taskViews = taskViews.map(item => {
          if (!item.generation?.workflow_id || item.generation.workflow_name) return item;
          const name = names.get(Number(item.generation.workflow_id)) || '';
          if (!name) return item;
          return { ...item, generation: { ...item.generation, workflow_name: name } };
        });
      } catch (err) {
        this.ctx.logger.warn('[cartoon] workflow names %s', err.message);
      }
    }
    taskViews = this.ctx.service.generate.linkFrameViews(taskViews, promptByShot);
    const style = composeProjectStyle(project);
    const carryFor = new Map();
    const carryCache = new Map();
    const previousByImport = new Map();
    for (const shot of shots) {
      const bucket = String(shot.import_id || '');
      const prev = previousByImport.get(bucket) || null;
      const key = sceneKeyOf(shot);
      const prevKey = prev ? sceneKeyOf(prev) : '';
      if (prev && key && key === prevKey) {
        if (!carryCache.has(prev.id)) carryCache.set(prev.id, await carryFrameList(this.app, id, prev.id));
        carryFor.set(shot.id, carryCache.get(prev.id));
      }
      previousByImport.set(bucket, shot);
    }
    const shotViews = await Promise.all(shots.map(async shot => {
      const json = shot.toJSON();
      const sizes = normalizeShotSizes(json.shot_size);
      const moves = normalizeCameraMoves(json.camera_move);
      const [ autoFrame, manualFrame, endFrame, boardStart, boardEnd ] = await Promise.all([
        frameFileMeta(this.app, json.first_frame_path),
        frameFileMeta(this.app, json.manual_frame_path),
        frameFileMeta(this.app, `frames/${id}/${shot.id}/end.png`),
        frameFileMeta(this.app, `frames/${id}/${shot.id}/board-start.png`),
        frameFileMeta(this.app, `frames/${id}/${shot.id}/board-end.png`),
      ]);
      return {
        ...json,
        shot_size: serializeShotSizes(sizes),
        shot_sizes: sizes,
        camera_move: serializeCameraMoves(moves),
        camera_moves: moves,
        first_frame_mtime: autoFrame?.mtime || 0,
        first_frame_width: autoFrame?.width || 0,
        first_frame_height: autoFrame?.height || 0,
        manual_frame_mtime: manualFrame?.mtime || 0,
        manual_frame_width: manualFrame?.width || 0,
        manual_frame_height: manualFrame?.height || 0,
        end_frame_mtime: endFrame?.mtime || 0,
        end_frame_width: endFrame?.width || 0,
        end_frame_height: endFrame?.height || 0,
        board_start_mtime: boardStart?.mtime || 0,
        board_start_width: boardStart?.width || 0,
        board_start_height: boardStart?.height || 0,
        board_end_mtime: boardEnd?.mtime || 0,
        board_end_width: boardEnd?.width || 0,
        board_end_height: boardEnd?.height || 0,
        prompt: presentPrompt(promptByShot.get(shot.id), style),
        carry_frames: carryFor.get(shot.id) || [],
        asset_marks: this.assetMarksFor(shot, assets, importById, promptByShot, bindings),
      };
    }));
    const libraryIds = [ ...new Set(assets.map(row => row.library_asset_id).filter(Boolean)) ];
    const sharedRows = libraryIds.length
      ? await this.ctx.model.LibraryAsset.findAll({ where: { id: libraryIds } })
      : [];
    const publicIds = new Set(sharedRows.filter(row => row.is_public && !row.disabled).map(row => row.id));
    return {
      project,
      imports,
      assets: assets.map(row => ({
        ...presentAsset(row, style),
        library_public: publicIds.has(row.library_asset_id),
      })),
      copy_blocks: copyBlocks,
      gaps: templateGaps(project.template_id, project, assets),
      shots: shotViews,
      tasks: taskViews,
      bindings,
      voice_cues: await this.ctx.model.VoiceCue.findAll({ where: { project_id: id }, order: [[ 'id', 'ASC' ]] }),
      review_findings: await this.ctx.model.ReviewFinding.findAll({ where: { project_id: id }, order: [[ 'id', 'ASC' ]] }),
      episodes: [ episode ],
    };
  }

  importSummary(row) {
    const data = row.toJSON ? row.toJSON() : { ...row };
    const scenes = Array.isArray(data.script_data?.scenes) ? data.script_data.scenes : [];
    const body = String(data.body || '');
    return {
      id: data.id,
      project_id: data.project_id,
      chapter_title: data.chapter_title,
      chapter_id: data.chapter_id,
      package_version: data.package_version,
      legacy_unpinned: data.legacy_unpinned,
      deleted_at: data.deleted_at,
      upstream_removed: data.upstream_removed,
      body_preview: body.replace(/\s+/g, ' ').trim().slice(0, 240),
      has_script: scenes.length > 0,
      scene_count: scenes.length,
      script_data: scenes.length ? { scenes: scenes.map(scene => ({ title: scene?.title || scene?.name || '' })) } : null,
    };
  }

  runningLabelOf(tasks) {
    const video = tasks.filter(task => task.kind === 'video' || task.kind === 'i2v').length;
    const image = tasks.filter(task => task.kind === 'image' || task.kind === 'edit').length;
    const other = tasks.length - video - image;
    const parts = [];
    if (video) parts.push(video > 1 ? `视频执行中 ${video}` : '视频执行中');
    if (image) parts.push(image > 1 ? `图片执行中 ${image}` : '图片执行中');
    if (other > 0) parts.push(other > 1 ? `执行中 ${other}` : '执行中');
    return parts.length ? parts.join('、') : '-';
  }

  async board(id) {
    const project = await this.ctx.model.Project.findByPk(id);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    const episode = await this.ensureEpisode(project.id);
    await this.ensureShotCodes(id);
    const imports = await this.ctx.model.Import.findAll({
      where: { project_id: id },
      attributes: [ 'id', 'project_id', 'chapter_title', 'chapter_id', 'package_version', 'legacy_unpinned', 'deleted_at', 'upstream_removed', 'body', 'script_data' ],
      order: [[ 'id', 'ASC' ]],
    });
    const shots = await this.ctx.model.Shot.findAll({
      where: { project_id: id },
      attributes: [ 'id', 'import_id', 'first_frame_path', 'manual_frame_path' ],
    });
    const tasks = await this.ctx.model.Task.findAll({
      where: { project_id: id },
      attributes: [ 'id', 'shot_id', 'kind', 'status' ],
    });
    const taskIds = tasks.map(item => item.id);
    const outputs = taskIds.length
      ? await this.ctx.model.Output.findAll({
        where: { task_id: taskIds },
        attributes: [ 'task_id', 'media_kind', 'file_path' ],
      })
      : [];
    const outputsByTask = new Map();
    outputs.forEach(item => {
      const list = outputsByTask.get(item.task_id) || [];
      list.push(item);
      outputsByTask.set(item.task_id, list);
    });
    const shotsByImport = new Map();
    shots.forEach(shot => {
      const key = shot.import_id == null ? 'orphan' : String(shot.import_id);
      const list = shotsByImport.get(key) || [];
      list.push(shot);
      shotsByImport.set(key, list);
    });
    const live = new Set([ 'queued', 'running', 'saving' ]);
    const summaries = imports.map(row => {
      const summary = this.importSummary(row);
      const group = shotsByImport.get(String(row.id)) || [];
      const shotIds = new Set(group.map(shot => String(shot.id)));
      const video = new Set();
      const image = new Set();
      group.forEach(shot => {
        if (shot.first_frame_path || shot.manual_frame_path) image.add(String(shot.id));
      });
      tasks.forEach(task => {
        const shotId = String(task.shot_id || '');
        if (!shotIds.has(shotId)) return;
        (outputsByTask.get(task.id) || []).forEach(output => {
          if (!output.file_path) return;
          if (output.media_kind === 'video') video.add(shotId);
          if (output.media_kind === 'image') image.add(shotId);
        });
      });
      const running = tasks.filter(task => shotIds.has(String(task.shot_id || '')) && live.has(task.status));
      return {
        ...summary,
        shot_count: group.length,
        video_ratio: `${video.size}/${group.length}`,
        image_ratio: `${image.size}/${group.length}`,
        running_label: this.runningLabelOf(running),
      };
    });
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: id }, order: [[ 'id', 'ASC' ]] });
    const style = composeProjectStyle(project);
    return {
      project,
      imports: summaries,
      assets: assets.map(row => presentAsset(row, style)),
      gaps: templateGaps(project.template_id, project, assets),
      shot_total: shots.length,
      task_total: tasks.length,
      orphan_count: (shotsByImport.get('orphan') || []).length,
      episodes: [ episode ],
      shots: [],
      tasks: [],
      bindings: [],
    };
  }

  async ensureEpisode(projectId) {
    let episode = await this.ctx.model.VideoTask.findOne({
      where: { project_id: projectId },
      order: [[ 'episode_no', 'ASC' ]],
    });
    if (!episode) {
      episode = await this.ctx.model.VideoTask.create({
        project_id: Number(projectId),
        episode_no: 1,
        title: '第1集',
        current_node: 'input',
        status: 'draft',
      });
    }
    await this.ctx.model.Shot.update(
      { video_task_id: episode.id },
      { where: { project_id: projectId, video_task_id: null } },
    );
    return episode;
  }

  async showImport(projectId, importId) {
    const row = await this.ctx.model.Import.findOne({
      where: { id: importId, project_id: projectId },
    });
    if (!row || row.deleted_at) this.ctx.throw(404, '章节快照不存在');
    const data = row.toJSON();
    if (data.script_data && data.body) {
      const { settleScript } = require('../lib/scriptGate');
      const settled = settleScript(data.script_data, data.body, 1);
      data.script_data = {
        ...data.script_data,
        characters: settled.script.characters,
      };
    }
    return data;
  }

  async fillSourceExcerpts(projectId, chapter) {
    if (Number(projectId) === 4) return;
    let shots = [];
    try {
      shots = await this.ctx.model.Shot.findAll({
        where: { project_id: projectId, import_id: chapter.id },
      });
    } catch (err) {
      if (!/source_excerpt/i.test(String(err.message || ''))) throw err;
      return;
    }
    const paragraphs = chapterParagraphs(chapter?.body);
    for (const shot of shots) {
      if (String(shot.source_excerpt || '').trim()) continue;
      const excerpt = matchExcerpt(paragraphs, shot);
      if (!excerpt) continue;
      await shot.update({ source_excerpt: excerpt });
    }
  }

  shotWhere(projectId, importId) {
    if (String(importId) === '0' || String(importId) === 'orphan') {
      return { project_id: projectId, import_id: null };
    }
    return { project_id: projectId, import_id: importId };
  }

  async importForShots(projectId, importId) {
    if (String(importId) === '0' || String(importId) === 'orphan') return null;
    const row = await this.ctx.model.Import.findOne({
      where: { id: importId, project_id: projectId },
    });
    if (!row) this.ctx.throw(404, '章节快照不存在');
    return row;
  }

  async shotView(projectId, shot, prompt, style, view) {
    const json = shot.toJSON ? shot.toJSON() : { ...shot };
    const sizes = normalizeShotSizes(json.shot_size);
    const moves = normalizeCameraMoves(json.camera_move);
    const frames = view === 'frames' || view === 'one';
    const pictured = frames || view === 'table';
    const [ autoFrame, manualFrame, endFrame, boardStart, boardEnd ] = await Promise.all([
      pictured ? frameFileMeta(this.app, json.first_frame_path) : null,
      pictured ? frameFileMeta(this.app, json.manual_frame_path) : null,
      pictured ? frameFileMeta(this.app, `frames/${projectId}/${shot.id}/end.png`) : null,
      frames ? frameFileMeta(this.app, `frames/${projectId}/${shot.id}/board-start.png`) : null,
      frames ? frameFileMeta(this.app, `frames/${projectId}/${shot.id}/board-end.png`) : null,
    ]);
    return {
      ...json,
      shot_size: serializeShotSizes(sizes),
      shot_sizes: sizes,
      camera_move: serializeCameraMoves(moves),
      camera_moves: moves,
      first_frame_mtime: autoFrame?.mtime || 0,
      first_frame_width: autoFrame?.width || 0,
      first_frame_height: autoFrame?.height || 0,
      manual_frame_mtime: manualFrame?.mtime || 0,
      manual_frame_width: manualFrame?.width || 0,
      manual_frame_height: manualFrame?.height || 0,
      end_frame_mtime: endFrame?.mtime || 0,
      end_frame_width: endFrame?.width || 0,
      end_frame_height: endFrame?.height || 0,
      board_start_mtime: boardStart?.mtime || 0,
      board_end_mtime: boardEnd?.mtime || 0,
      prompt: view === 'frames' ? null : presentPrompt(prompt, style),
    };
  }

  async listImportShots(projectId, importId, query = {}) {
    const row = await this.importForShots(projectId, importId);
    if (row && !row.deleted_at) await this.fillSourceExcerpts(projectId, row);
    const view = query.view === 'frames' ? 'frames' : 'table';
    const pageSize = Math.min(100, Math.max(1, Math.round(Number(query.pageSize) || 20)));
    const where = this.shotWhere(projectId, importId);
    const total = await this.ctx.model.Shot.count({ where });
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(pages, Math.max(1, Math.round(Number(query.page) || 1)));
    const shots = total
      ? await this.ctx.model.Shot.findAll({
        where,
        order: listOrder(),
        limit: pageSize,
        offset: (page - 1) * pageSize,
      })
      : [];
    const shotIds = shots.map(item => item.id);
    const prompts = view !== 'frames' && shotIds.length
      ? await this.ctx.model.Prompt.findAll({ where: { shot_id: shotIds } })
      : [];
    const promptByShot = new Map(prompts.map(item => [ item.shot_id, item ]));
    if (view !== 'frames') await this.alignPromptDurations(shots, promptByShot);
    const style = composeProjectStyle(await this.ctx.model.Project.findByPk(projectId));
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: projectId }, order: [[ 'id', 'ASC' ]] });
    const bindings = shotIds.length
      ? await this.ctx.model.ShotBinding.findAll({ where: { project_id: projectId, shot_id: shotIds } })
      : [];
    const importById = new Map();
    if (row) importById.set(row.id, row);
    const ordered = total
      ? await this.ctx.model.Shot.findAll({
        where,
        attributes: [ 'id', 'scene_index', 'scene_label', 'list_order' ],
        order: listOrder(),
      })
      : [];
    const prevById = new Map();
    ordered.forEach((shot, index) => {
      if (index > 0) prevById.set(shot.id, ordered[index - 1]);
    });
    const leads = view === 'frames' || !total
      ? []
      : await this.ctx.model.Shot.findAll({
        where,
        attributes: [ 'description' ],
        order: listOrder(),
      });
    const list = await Promise.all(shots.map(async shot => {
      const viewRow = await this.shotView(projectId, shot, promptByShot.get(shot.id), style, view);
      const prev = prevById.get(shot.id);
      const sameScene = prev && sceneKeyOf(shot) && sceneKeyOf(shot) === sceneKeyOf(prev);
      viewRow.carry_frames = sameScene ? await carryFrameList(this.app, projectId, prev.id) : [];
      viewRow.asset_marks = this.assetMarksFor(shot, assets, importById, promptByShot, bindings);
      if (view === 'frames' && sameScene) {
        const [ prevBoardEnd, prevEnd ] = await Promise.all([
          frameFileMeta(this.app, `frames/${projectId}/${prev.id}/board-end.png`),
          frameFileMeta(this.app, `frames/${projectId}/${prev.id}/end.png`),
        ]);
        viewRow.prev_frame = {
          id: prev.id,
          board_end_mtime: prevBoardEnd?.mtime || 0,
          end_frame_mtime: prevEnd?.mtime || 0,
        };
      }
      return viewRow;
    }));
    return {
      list,
      total,
      page,
      pageSize,
      coverage: leads.map(item => ({
        description: String(item.description || '').slice(0, 180),
      })),
    };
  }

  async shotIndex(projectId, importId) {
    await this.importForShots(projectId, importId);
    const rows = await this.ctx.model.Shot.findAll({
      where: this.shotWhere(projectId, importId),
      attributes: [ 'id', 'shot_code', 'disabled', 'import_id', 'workflow_id', 'description', 'sort_order', 'list_order' ],
      order: listOrder(),
    });
    return rows.map(row => row.toJSON());
  }

  async listPreviewShots(projectId, query = {}) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    await this.ensureShotCodes(projectId);
    const pageSize = Math.min(100, Math.max(1, Math.round(Number(query.pageSize) || 20)));
    const where = { project_id: projectId };
    const importId = String(query.import_id || '').trim();
    if (importId) where.import_id = importId;
    const total = await this.ctx.model.Shot.count({ where });
    const pages = Math.max(1, Math.ceil(total / pageSize) || 1);
    const page = Math.min(pages, Math.max(1, Math.round(Number(query.page) || 1)));
    const shots = total
      ? await this.ctx.model.Shot.findAll({
        where,
        attributes: [ 'id', 'import_id', 'shot_code', 'description', 'shot_size', 'camera_move', 'list_order' ],
        order: listOrder(),
        limit: pageSize,
        offset: (page - 1) * pageSize,
      })
      : [];
    const shotIds = shots.map(item => item.id);
    const imports = await this.ctx.model.Import.findAll({
      where: { project_id: projectId },
      attributes: [ 'id', 'chapter_title' ],
    });
    const importById = new Map(imports.map(item => [ String(item.id), item ]));
    const tasks = shotIds.length
      ? await this.ctx.model.Task.findAll({
        where: { project_id: projectId, shot_id: shotIds },
        attributes: [
          'id',
          'shot_id',
          [ this.app.Sequelize.literal('(workflow_snapshot IS NOT NULL)'), 'has_workflow_snapshot' ],
        ],
        order: [[ 'id', 'DESC' ]],
      })
      : [];
    const tasksByShot = new Map();
    tasks.forEach(task => {
      const json = task.toJSON();
      const flagged = json.has_workflow_snapshot;
      const hasWorkflow = flagged === true || flagged === 't' || flagged === 'true';
      if (!hasWorkflow) return;
      const key = String(json.shot_id);
      const list = tasksByShot.get(key) || [];
      list.push({ id: json.id, shot_id: json.shot_id, has_workflow: true });
      tasksByShot.set(key, list);
    });
    return {
      list: shots.map(shot => {
        const json = shot.toJSON();
        const sizes = normalizeShotSizes(json.shot_size);
        const moves = normalizeCameraMoves(json.camera_move);
        const chapter = importById.get(String(json.import_id || ''));
        const workflowTasks = tasksByShot.get(String(json.id)) || [];
        return {
          id: json.id,
          import_id: json.import_id,
          shot_code: json.shot_code,
          description: json.description,
          shot_size: serializeShotSizes(sizes),
          shot_sizes: sizes,
          camera_move: serializeCameraMoves(moves),
          camera_moves: moves,
          chapter_title: chapter?.chapter_title || (json.import_id ? '未命名章节' : '未关联快照'),
          has_workflow: workflowTasks.length > 0,
          workflow_tasks: workflowTasks,
        };
      }),
      total,
      page,
      pageSize,
    };
  }

  async showShot(projectId, shotId) {
    const shot = await this.ctx.model.Shot.findOne({ where: { id: shotId, project_id: projectId } });
    if (!shot) this.ctx.throw(404, '镜头不存在');
    const prompt = await this.ctx.model.Prompt.findOne({ where: { shot_id: shot.id } });
    const style = composeProjectStyle(await this.ctx.model.Project.findByPk(projectId));
    const view = await this.shotView(projectId, shot, prompt, style, 'one');
    const bindings = await this.ctx.model.ShotBinding.findAll({ where: { project_id: projectId, shot_id: shot.id } });
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: projectId }, order: [[ 'id', 'ASC' ]] });
    const importById = new Map();
    let chapter = null;
    if (shot.import_id) {
      chapter = await this.ctx.model.Import.findOne({ where: { id: shot.import_id, project_id: projectId } });
      if (chapter) importById.set(chapter.id, chapter);
    }
    const promptByShot = new Map();
    if (prompt) promptByShot.set(shot.id, prompt);
    view.asset_marks = this.assetMarksFor(shot, assets, importById, promptByShot, bindings);
    const tasks = await this.ctx.model.Task.findAll({
      where: { project_id: projectId, shot_id: shot.id },
      attributes: [ 'id', 'shot_id', 'kind', 'status', 'prompt_id', 'error_message', 'precheck_workflow_id' ],
      order: [[ 'id', 'DESC' ]],
    });
    return {
      ...view,
      bindings: bindings.map(item => item.toJSON()),
      tasks: tasks.map(item => item.toJSON()),
      import: chapter ? {
        id: chapter.id,
        chapter_title: chapter.chapter_title,
        script_data: chapter.script_data,
      } : null,
    };
  }

  async showTask(taskId) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task) this.ctx.throw(404, '任务不存在');
    const outputs = await this.ctx.model.Output.findAll({ where: { task_id: task.id }, order: [[ 'id', 'ASC' ]] });
    const liveIds = task.prompt_id && [ 'queued', 'running', 'saving' ].includes(task.status) ? [ task.prompt_id ] : [];
    const live = liveIds.length
      ? await this.ctx.service.generate.liveProgress(liveIds).catch(() => ({}))
      : {};
    return {
      ...this.ctx.service.generate.presentTask(task),
      ...(live[task.prompt_id] || {}),
      outputs,
    };
  }

  async touchNode(projectId, taskId, currentNode) {
    const allowed = [ 'input', 'script', 'storyboard', 'pipeline', 'assets', 'generate', 'voice', 'subtitle', 'compose', 'preview', 'review', 'export' ];
    if (!allowed.includes(currentNode)) {
      const err = new Error('节点不存在');
      err.status = 400;
      throw err;
    }
    const episode = await this.ctx.model.VideoTask.findOne({
      where: { id: taskId, project_id: projectId },
    });
    if (!episode) {
      const err = new Error('这一集不存在');
      err.status = 404;
      throw err;
    }
    await episode.update({ current_node: currentNode });
    return episode;
  }

  create(payload) {
    const contentTypeId = payload.content_type || 'ai_comic';
    const type = contentType(contentTypeId);
    if (!type) this.ctx.throw(400, '这个内容类型还没开放');
    if (isLocal(contentTypeId) && payload.source_novel_id) this.ctx.throw(400, '这个类型不绑定小说');
    return this.ctx.model.Project.create({
      name: payload.name,
      source_novel_id: isLocal(contentTypeId) ? null : (payload.source_novel_id || null),
      ...splitIncomingStyle(payload.visual_style, payload.style_layers),
      summary: payload.summary || '',
      era_note: clipEraNote(payload.era_note),
      status: 'draft',
      content_type: contentTypeId,
      pin_mode: pinModeOf(contentTypeId),
      ...topicPatch(contentTypeId, payload),
    });
  }

  async createFromTemplate(payload) {
    const draft = videoTemplateDraft(payload.template_id);
    const name = String(payload.name || '').trim();
    if (!name) this.ctx.throw(400, '需要项目名称');
    const project = await this.ctx.model.Project.create({
      name,
      source_novel_id: null,
      ...splitIncomingStyle(payload.visual_style, payload.style_layers),
      summary: draft.scene,
      status: 'draft',
      content_type: draft.content_type,
      pin_mode: pinModeOf(draft.content_type),
      template_id: draft.id,
    });
    const episode = await this.ensureEpisode(project.id);
    for (const block of draft.copy_blocks) {
      await this.ctx.model.CopyBlock.create({
        project_id: project.id,
        sort_order: block.sort_order,
        title: block.title,
        body: block.body,
      });
    }
    for (const shot of draft.shots) {
      await this.addShot(project.id, { description: shot.description });
    }
    return {
      project,
      episode_id: episode.id,
      needs_package: draft.needs_package,
    };
  }

  async update(id, payload) {
    const project = await this.ctx.model.Project.findByPk(id);
    if (!project) this.ctx.throw(404, '项目不存在');
    const patch = {};
    if (payload.name != null) patch.name = String(payload.name).trim();
    if (payload.summary != null) patch.summary = payload.summary;
    if (payload.era_note != null) patch.era_note = clipEraNote(payload.era_note);
    if (payload.source_novel_id !== undefined) {
      if (isLocal(project.content_type) && payload.source_novel_id) this.ctx.throw(400, '这个类型不绑定小说');
      patch.source_novel_id = isLocal(project.content_type) ? null : (payload.source_novel_id || null);
    }
    if (payload.visual_style !== undefined || payload.style_layers !== undefined) {
      const visual = payload.visual_style !== undefined ? payload.visual_style : project.getDataValue('visual_style');
      const layers = payload.style_layers !== undefined ? payload.style_layers : project.style_layers;
      Object.assign(patch, splitIncomingStyle(visual, layers));
    }
    if (payload.topics !== undefined || payload.av_mode !== undefined) {
      Object.assign(patch, topicPatch(project.content_type, payload, project));
    }
    await project.update(patch);
    return project;
  }

  async listNovels() {
    const data = await this.fetchNovel('/api/novels?page=1&pageSize=100');
    const list = Array.isArray(data) ? data : (data?.list || []);
    return list.map(item => ({
      id: item.id,
      title: item.title || `小说 #${item.id}`,
    }));
  }

  async novelBrief(novelId) {
    const novel = await this.fetchNovel(`/api/novels/${encodeURIComponent(novelId)}`);
    if (!novel?.id) this.ctx.throw(404, '小说不存在');
    return novelBriefOf(novel);
  }

  async listChapters(novelId) {
    const novel = await this.fetchNovel(`/api/novels/${encodeURIComponent(novelId)}`);
    const setting = novel?.setting_json || {};
    const volumes = indexOutlineVolumes(setting.outline?.volumes);
    const chapters = Array.isArray(setting.chapters) ? setting.chapters : [];
    return chapters
      .map((item, index) => {
        const title = item.title || '未命名章节';
        const volume = volumes.get(String(item.outline_ref || '')) || '';
        return {
          id: item.id,
          title,
          volume,
          label: formatSnapshotTitle(volume, title),
          order: Number(item.order) || index + 1,
        };
      })
      .filter(item => item.id)
      .sort((a, b) => a.order - b.order);
  }

  repairSnapshotTitles(project, imports) {
    const done = this.app.cartoonTitleRepair || (this.app.cartoonTitleRepair = new Set());
    const pending = imports.filter(item => item.source_novel_id && !done.has(Number(item.id)) && !String(item.chapter_title || '').includes('·'));
    if (!pending.length) return;
    pending.forEach(item => done.add(Number(item.id)));
    this.finishSnapshotTitles(project, pending).catch(err => {
      this.ctx.logger.warn('[cartoon] retitle %s', err.message);
    });
  }

  async finishSnapshotTitles(project, pending) {
    let reader;
    try {
      reader = await this.fetchNovel(`/api/novels/${encodeURIComponent(project.source_novel_id || pending[0].source_novel_id)}/reader`);
    } catch (err) {
      this.ctx.logger.warn('[cartoon] retitle %s', err.message);
      return;
    }
    const chapters = [];
    for (const volume of reader?.volumes || []) {
      for (const chapter of volume.chapters || []) {
        const body = String(chapter.body || '').trim();
        if (!body) continue;
        chapters.push({
          title: formatSnapshotTitle(volume.title, chapter.title),
          body,
        });
      }
    }
    for (const item of pending) {
      const body = String(item.body || '').trim();
      if (!body) continue;
      const needle = body.slice(0, 120);
      const hit = chapters.find(chapter => chapter.body === body || chapter.body.startsWith(needle));
      if (!hit || item.chapter_title === hit.title) continue;
      await item.update({ chapter_title: hit.title });
    }
  }

  async fetchNovel(urlPath, options = {}) {
    const base = this.config.novel.baseUrl.replace(/\/$/, '');
    let res;
    try {
      res = await fetch(`${base}${urlPath}`, {
        method: options.method || 'GET',
        headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: AbortSignal.timeout(15000),
      });
    } catch (err) {
      this.ctx.throw(502, `无法连接小说平台：${err.message}`);
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) this.ctx.throw(res.status >= 500 ? 502 : res.status, json.message || `小说接口返回 ${res.status}`);
    return unwrap(json);
  }

  novelEnums() {
    return this.fetchNovel('/api/novel-enums');
  }

  async updateNovelBrief(novelId, payload) {
    const body = {};
    [
      'title', 'creative_intent', 'summary', 'story_overview',
      'genre_category_id', 'genre_subcategory_id', 'length_id', 'audience_id', 'update_pace_id',
    ].forEach(key => {
      if (payload[key] !== undefined) body[key] = payload[key] || null;
    });
    if (payload.title != null) body.title = String(payload.title || '').trim();
    if (Array.isArray(payload.theme_ids)) body.theme_ids = payload.theme_ids.map(id => Number(id)).filter(id => id > 0);
    if (body.title === '') this.ctx.throw(400, '小说名称不能为空');
    const novel = await this.fetchNovel(`/api/novels/${encodeURIComponent(novelId)}`, { method: 'PUT', body });
    if (!novel?.id) this.ctx.throw(502, '小说基础信息没有保存');
    return novelBriefOf(novel);
  }

  async addImport(projectId, payload) {
    await this.show(projectId);
    if (!payload.body) this.ctx.throw(400, '快照正文不能为空');
    return this.ctx.model.Import.create({
      project_id: Number(projectId),
      source_novel_id: payload.source_novel_id || null,
      chapter_title: payload.chapter_title || '',
      body: payload.body,
      characters: payload.characters || [],
      package_id: payload.package_id || null,
      package_version: payload.package_version || null,
      chapter_id: payload.chapter_id || null,
      body_hash: payload.body_hash || null,
      legacy_unpinned: Boolean(payload.legacy_unpinned),
      overridden_fields: payload.overridden_fields || [],
    });
  }

  async maxShotCodeNum(projectId) {
    const rows = await this.ctx.model.Shot.findAll({
      where: { project_id: projectId },
      attributes: [ 'shot_code' ],
    });
    let max = 0;
    for (const row of rows) {
      const match = String(row.shot_code || '').trim().match(/^[A-Za-z](\d{6})$/);
      if (match) max = Math.max(max, Number(match[1]));
    }
    return max;
  }

  async nextShotCode(projectId) {
    return `S${String((await this.maxShotCodeNum(projectId)) + 1).padStart(6, '0')}`;
  }

  async allocateShotCodes(projectId, count) {
    const start = await this.maxShotCodeNum(projectId);
    return Array.from({ length: Math.max(0, Number(count) || 0) }, (_, index) => (
      `S${String(start + index + 1).padStart(6, '0')}`
    ));
  }

  async releaseShotMedia(shots) {
    if (!shots.length) return;
    const { Op } = this.app.Sequelize;
    const root = outputRoot(this.app);
    const gone = new Set(shots.map(shot => Number(shot.id)));
    const projectIds = [ ...new Set(shots.map(shot => shot.project_id)) ];
    for (const shot of shots) {
      const dir = resolveInside(root, path.join('frames', String(shot.project_id), String(shot.id)));
      if (dir) {
        await fs.promises.rm(dir, { recursive: true, force: true }).catch(err => {
          this.ctx.logger.warn('[cartoon] 镜头帧目录没有清掉 %s', err.message);
        });
      }
      const audio = resolveInside(root, path.join('audio', String(shot.project_id), `${shot.id}.m4a`));
      if (audio && fs.existsSync(audio)) {
        await fs.promises.unlink(audio).catch(err => {
          this.ctx.logger.warn('[cartoon] 镜头音轨没有清掉 %s', err.message);
        });
      }
    }
    const others = await this.ctx.model.Shot.findAll({
      where: { project_id: { [Op.in]: projectIds }, id: { [Op.notIn]: [ ...gone ] } },
    });
    for (const other of others) {
      const patch = {};
      [ 'first_frame_path', 'manual_frame_path' ].forEach(field => {
        const value = String(other[field] || '');
        const linked = shots.some(shot => value.startsWith(`frames/${shot.project_id}/${shot.id}/`));
        if (linked) patch[field] = '';
      });
      if (Object.keys(patch).length) await other.update(patch);
    }
  }

  async destroyShotsByIds(ids) {
    if (!ids.length) return 0;
    const { Op } = this.app.Sequelize;
    const tasks = await this.ctx.model.Task.findAll({ where: { shot_id: { [Op.in]: ids } } });
    const busy = tasks.find(item => [ 'queued', 'running', 'saving' ].includes(item.status));
    if (busy) this.ctx.throw(400, '有镜头正在生成，等它结束再删除');
    const taskIds = tasks.map(item => item.id);
    const outputs = taskIds.length
      ? await this.ctx.model.Output.findAll({ where: { task_id: { [Op.in]: taskIds } } })
      : [];
    const outputIds = outputs.map(item => item.id);
    if (outputIds.length) {
      await this.ctx.model.EditClip.update(
        { source_output_id: null },
        { where: { source_output_id: { [Op.in]: outputIds } } },
      );
      await this.ctx.model.ExportSpec.update(
        { source_output_id: null },
        { where: { source_output_id: { [Op.in]: outputIds } } },
      );
    }
    for (const task of tasks) await this.ctx.service.generate.removeTask(task.id);
    const shots = await this.ctx.model.Shot.findAll({ where: { id: { [Op.in]: ids } } });
    await this.releaseShotMedia(shots);
    await this.ctx.model.PromptTrace.destroy({ where: { shot_id: { [Op.in]: ids } } });
    await this.ctx.model.Prompt.destroy({ where: { shot_id: { [Op.in]: ids } } });
    await this.ctx.model.ShotBinding.destroy({ where: { shot_id: { [Op.in]: ids } } });
    await this.ctx.model.VoiceCue.destroy({ where: { shot_id: { [Op.in]: ids } } });
    await this.ctx.model.ReviewFinding.destroy({ where: { shot_id: { [Op.in]: ids } } });
    await this.ctx.model.Shot.destroy({ where: { id: { [Op.in]: ids } } });
    return ids.length;
  }

  async clearImportShots(projectId, importId) {
    await this.show(projectId);
    const chapter = await this.ctx.model.Import.findOne({ where: { id: importId, project_id: projectId } });
    if (!chapter) this.ctx.throw(404, '章节快照不存在');
    const shots = await this.ctx.model.Shot.findAll({ where: { project_id: projectId, import_id: chapter.id } });
    const removed = await this.destroyShotsByIds(shots.map(item => item.id));
    if (chapter.script_data && typeof chapter.script_data === 'object') {
      await chapter.update({ script_data: { ...chapter.script_data, shot_omissions: [] } });
    }
    return { removed, import_id: Number(chapter.id) };
  }

  async removeImport(projectId, importId) {
    const row = await this.ctx.model.Import.findOne({
      where: { id: importId, project_id: projectId },
    });
    if (!row) this.ctx.throw(404, '章节快照不存在');
    const shots = await this.ctx.model.Shot.findAll({ where: { project_id: projectId, import_id: row.id } });
    await this.destroyShotsByIds(shots.map(item => item.id));
    if (!row.deleted_at) await row.update({ deleted_at: new Date() });
    return row;
  }

  async removeImports(projectId, importIds) {
    const ids = [ ...new Set((importIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) this.ctx.throw(400, '先选择快照');
    const rows = await this.ctx.model.Import.findAll({
      where: { id: ids, project_id: projectId, deleted_at: null },
    });
    if (rows.length !== ids.length) this.ctx.throw(404, '有快照不在这个项目里');
    const shots = await this.ctx.model.Shot.findAll({
      where: { project_id: projectId, import_id: ids },
      attributes: [ 'id', 'import_id' ],
    });
    await this.assertImportsIdle(projectId, ids, shots);
    const { Op } = this.app.Sequelize;
    const shotIds = shots.map(item => item.id);
    if (shotIds.length) {
      const busy = await this.ctx.model.Task.findOne({
        where: { shot_id: { [Op.in]: shotIds }, status: [ 'pending', 'queued', 'running', 'saving' ] },
      });
      if (busy) this.ctx.throw(400, '有镜头正在生成，等它结束再删除');
    }
    for (const row of rows) await this.removeImport(projectId, row.id);
    return { removed: rows.length };
  }

  async assertImportsIdle(projectId, ids, shots) {
    const { Op } = this.app.Sequelize;
    const wanted = new Set(ids.map(id => Number(id)));
    const runs = await this.ctx.model.FullRun.findAll({
      where: { project_id: projectId, status: 'running', scope: { [Op.ne]: 'note' } },
    });
    for (const run of runs) {
      let planIds = [];
      try {
        planIds = JSON.parse(run.nodes || '{}')._plan?.import_ids || [];
      } catch {
        planIds = [];
      }
      const hit = wanted.has(Number(run.import_id)) || planIds.some(id => wanted.has(Number(id)));
      if (hit) this.ctx.throw(400, '有选中的快照正在执行，等它结束再删除');
    }
    const job = await this.ctx.model.AutoJob.findOne({
      where: { project_id: projectId, status: 'running', import_id: { [Op.in]: ids } },
    });
    if (job) this.ctx.throw(400, '有选中的快照正在执行，等它结束再删除');
    const take = await this.ctx.model.DirectorTake.findOne({
      where: {
        project_id: projectId,
        status: [ 'pending', 'queued', 'running', 'saving' ],
        import_id: { [Op.in]: ids },
      },
    });
    if (take) this.ctx.throw(400, '有选中的快照正在执行，等它结束再删除');
    const shotIds = new Set(shots.map(item => Number(item.id)));
    const live = listRuns(this.app, projectId).some(row => {
      if ((row.kind === 'script' || row.kind === 'outline') && wanted.has(Number(row.target_id))) return true;
      return [ 'prompt', 'prompt-fill', 'prompt-form', 'generate' ].includes(row.kind) && shotIds.has(Number(row.target_id));
    });
    if (live) this.ctx.throw(400, '有选中的快照正在执行，等它结束再删除');
  }

  async pullNovel(projectId, payload) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    if (payload.package_id && payload.version) return this.pullPackage(project, payload);
    if ((project.pin_mode || 'required') !== 'legacy') {
      const desk = await this.listNovelPackages(payload.novel_id).catch(() => null);
      if ((desk?.versions || []).length) {
        this.ctx.throw(400, '已有故事包，请按版本拉取');
      }
    }
    let novel;
    let chapter;
    try {
      novel = await this.fetchNovel(`/api/novels/${payload.novel_id}`);
      if (payload.chapter_id) {
        chapter = await this.fetchNovel(`/api/novels/${payload.novel_id}/chapters/${payload.chapter_id}`);
      }
    } catch (err) {
      if (err.status) throw err;
      this.ctx.throw(502, `无法连接叙事工作台：${err.message}`);
    }
    const setting = novel?.setting_json || {};
    const meta = (setting.chapters || []).find(item => String(item.id) === String(payload.chapter_id));
    const volume = indexOutlineVolumes(setting.outline?.volumes).get(String(meta?.outline_ref || '')) || '';
    const chapterTitle = meta?.title || chapter?.chapter?.title || chapter?.title || '';
    const body = chapter?.body || chapter?.content || chapter?.text || '';
    if (!body) this.ctx.throw(400, '没有拿到章节正文。可以改用手工粘贴快照');
    await this.ensureCharacterDrafts(projectId, setting.characters || []);
    const row = await this.addImport(projectId, {
      source_novel_id: String(payload.novel_id),
      chapter_title: formatSnapshotTitle(volume, chapterTitle),
      body,
      characters: setting.characters || [],
      chapter_id: payload.chapter_id ? String(payload.chapter_id) : null,
      legacy_unpinned: true,
    });
    if (!payload.keep_unlinked) await project.update({ source_novel_id: String(payload.novel_id) });
    return row;
  }

  async pullAllChapters(projectId, payload) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const novelId = payload.novel_id || project.source_novel_id;
    if (payload.package_id && payload.version) return this.pullAllFromPackage(project, payload);
    if (!novelId) this.ctx.throw(400, '先选择来源小说');
    if ((project.pin_mode || 'required') !== 'legacy') {
      const desk = await this.listNovelPackages(novelId).catch(() => null);
      if ((desk?.versions || []).length) this.ctx.throw(400, '已有故事包，请按版本拉取');
    }
    const listed = await this.listChapters(novelId);
    if (!listed.length) this.ctx.throw(400, '这本小说没有章节');
    let novel;
    try {
      novel = await this.fetchNovel(`/api/novels/${novelId}`);
    } catch (err) {
      if (err.status) throw err;
      this.ctx.throw(502, `无法连接叙事工作台：${err.message}`);
    }
    const setting = novel?.setting_json || {};
    const { Op } = this.app.Sequelize;
    const existing = await this.ctx.model.Import.findAll({
      where: { project_id: project.id, deleted_at: { [Op.is]: null } },
    });
    const have = new Set(existing.map(row => String(row.chapter_id || '')).filter(Boolean));
    let added = 0;
    let skipped = 0;
    let empty = 0;
    for (const item of listed) {
      if (have.has(String(item.id))) {
        skipped += 1;
        continue;
      }
      let chapter;
      try {
        chapter = await this.fetchNovel(`/api/novels/${novelId}/chapters/${item.id}`);
      } catch {
        empty += 1;
        continue;
      }
      const body = chapter?.body || chapter?.content || chapter?.text || '';
      if (!body) {
        empty += 1;
        continue;
      }
      await this.addImport(project.id, {
        source_novel_id: String(novelId),
        chapter_title: item.label || item.title,
        body,
        characters: setting.characters || [],
        chapter_id: String(item.id),
        legacy_unpinned: true,
      });
      added += 1;
    }
    await this.ensureCharacterDrafts(project.id, setting.characters || []);
    await project.update({ source_novel_id: String(novelId) });
    return { added, skipped, empty };
  }

  async pullAllFromPackage(project, payload) {
    const pack = await this.fetchNovel(
      `/api/packages/${encodeURIComponent(payload.package_id)}?version=${encodeURIComponent(payload.version)}`,
    );
    const chapters = (pack?.chapters || []).filter(item => item?.chapter_id);
    if (!chapters.length) this.ctx.throw(400, '故事包里没有章节');
    const { Op } = this.app.Sequelize;
    const existing = await this.ctx.model.Import.findAll({
      where: { project_id: project.id, deleted_at: { [Op.is]: null } },
    });
    const have = new Set(existing.map(row => String(row.chapter_id || '')).filter(Boolean));
    let added = 0;
    let skipped = 0;
    let empty = 0;
    for (const chapter of chapters) {
      if (have.has(String(chapter.chapter_id))) {
        skipped += 1;
        continue;
      }
      if (!chapter.body) {
        empty += 1;
        continue;
      }
      await this.addImport(project.id, {
        source_novel_id: String(pack.narrative_project_id || payload.novel_id || project.source_novel_id || ''),
        chapter_title: chapter.title || '未命名章节',
        body: chapter.body,
        characters: pack.characters || [],
        package_id: pack.package_id,
        package_version: pack.version,
        chapter_id: String(chapter.chapter_id),
        body_hash: chapter.body_hash || null,
        legacy_unpinned: false,
      });
      added += 1;
    }
    await this.ensureCharacterDrafts(project.id, pack.characters || []);
    await project.update({
      source_novel_id: String(pack.narrative_project_id || payload.novel_id || project.source_novel_id || ''),
      package_id: pack.package_id,
      package_version: pack.version,
      content_type: project.content_type || 'ai_comic',
    });
    return { added, skipped, empty };
  }

  async pullPackage(project, payload) {
    const pack = await this.fetchNovel(
      `/api/packages/${encodeURIComponent(payload.package_id)}?version=${encodeURIComponent(payload.version)}`,
    );
    const chapter = (pack?.chapters || []).find(item => String(item.chapter_id) === String(payload.chapter_id));
    if (!chapter?.body) this.ctx.throw(400, '故事包里没有这一章正文');
    const { Op } = this.app.Sequelize;
    const existing = await this.ctx.model.Import.findOne({
      where: {
        project_id: project.id,
        chapter_id: String(chapter.chapter_id),
        deleted_at: { [Op.is]: null },
      },
      order: [[ 'id', 'DESC' ]],
    });
    const changed = existing ? !sameBody(existing, chapter) : false;
    let row = existing;
    let preserved = 0;
    if (existing) {
      await existing.update({
        chapter_title: chapter.title || existing.chapter_title,
        body: chapter.body,
        characters: pack.characters || existing.characters,
        package_id: pack.package_id,
        package_version: pack.version,
        body_hash: chapter.body_hash || null,
        legacy_unpinned: false,
        upstream_removed: false,
      });
      if (changed) {
        const shots = await this.ctx.model.Shot.findAll({ where: { import_id: existing.id } });
        preserved = shots.filter(keepsProductionText).length;
        await this.ctx.model.Shot.update(
          { upstream_stale: true, upstream_version: pack.version },
          { where: { import_id: existing.id } },
        );
      }
    } else {
      row = await this.addImport(project.id, {
        source_novel_id: String(pack.narrative_project_id || payload.novel_id || ''),
        chapter_title: chapter.title || '未命名章节',
        body: chapter.body,
        characters: pack.characters || [],
        package_id: pack.package_id,
        package_version: pack.version,
        chapter_id: String(chapter.chapter_id),
        body_hash: chapter.body_hash || null,
        legacy_unpinned: false,
      });
    }
    await this.ensureCharacterDrafts(project.id, pack.characters || []);
    await this.markRemovedChapters(project.id, pack);
    await project.update({
      source_novel_id: String(pack.narrative_project_id || payload.novel_id || project.source_novel_id || ''),
      package_id: pack.package_id,
      package_version: pack.version,
      content_type: project.content_type || 'ai_comic',
    });
    await this.notifyDownstream(project);
    await reportAudit(this.ctx, {
      action: 'video.pin',
      external_id: project.id,
      detail: {
        package_id: pack.package_id,
        version: pack.version,
        chapter_id: String(chapter.chapter_id),
        updated: Boolean(existing && changed),
        preserved_shots: preserved,
      },
    });
    return {
      id: row.id,
      updated: Boolean(existing && changed),
      unchanged: Boolean(existing && !changed),
      preserved_shots: preserved,
      package_version: pack.version,
    };
  }

  async markRemovedChapters(projectId, pack) {
    const liveIds = new Set((pack.chapters || []).map(item => String(item.chapter_id)));
    const rows = await this.ctx.model.Import.findAll({
      where: { project_id: projectId, package_id: pack.package_id },
    });
    for (const row of rows) {
      if (row.deleted_at || !row.chapter_id) continue;
      const removed = !liveIds.has(String(row.chapter_id));
      if (Boolean(row.upstream_removed) !== removed) await row.update({ upstream_removed: removed });
    }
  }

  async rebase(projectId, payload) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    if (!project.package_id) this.ctx.throw(400, '这个项目还没有钉扎故事包');
    if (!payload.version || !payload.chapter_id) this.ctx.throw(400, '需要目标版本和章节');
    return this.pullPackage(project, {
      package_id: project.package_id,
      version: payload.version,
      chapter_id: payload.chapter_id,
      novel_id: project.source_novel_id,
    });
  }

  async listNovelPackages(novelId) {
    return this.fetchNovel(`/api/novels/${encodeURIComponent(novelId)}/packages`);
  }

  async notifyDownstream(project) {
    if (!project.package_id || !project.source_novel_id) return;
    const base = this.config.novel.baseUrl.replace(/\/$/, '');
    try {
      await fetch(`${base}/api/internal/downstreams`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          narrative_project_id: project.source_novel_id,
          package_id: project.package_id,
          version: project.package_version,
          video_project_id: String(project.id),
          content_type: project.content_type || 'ai_comic',
        }),
        signal: AbortSignal.timeout(8000),
      });
    } catch (err) {
      this.ctx.logger.warn('[cartoon] downstream %s', err.message);
    }
  }

  async promoteShot(shotId, payload) {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot) this.ctx.throw(404, '分镜不存在');
    const project = await this.ctx.model.Project.findByPk(shot.project_id);
    const chapter = shot.import_id ? await this.ctx.model.Import.findByPk(shot.import_id) : null;
    if (!project?.package_id || !chapter?.chapter_id) this.ctx.throw(400, '这个镜头还没有钉扎故事包章节');
    const base = this.config.novel.baseUrl.replace(/\/$/, '');
    let res;
    try {
      res = await fetch(`${base}/api/internal/promotions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video_project_id: String(project.id),
          shot_id: String(shot.id),
          narrative_project_id: project.source_novel_id,
          chapter_id: chapter.chapter_id,
          package_version: chapter.package_version || project.package_version,
          field: 'dialogue',
          before: payload.before,
          after: payload.after,
        }),
        signal: AbortSignal.timeout(15000),
      });
    } catch (err) {
      this.ctx.throw(502, `无法连接叙事工作台：${err.message}`);
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok || (json.code && json.code !== 0 && json.code !== 200)) {
      this.ctx.throw(json.code || res.status || 400, json.message || '提升失败');
    }
    const fields = new Set(Array.isArray(shot.overridden_fields) ? shot.overridden_fields : []);
    fields.add('dialogue');
    await shot.update({ dialogue: payload.after || shot.dialogue, overridden_fields: [ ...fields ] });
    await reportAudit(this.ctx, {
      action: 'video.promote',
      external_id: shot.id,
      detail: {
        project_id: project.id,
        chapter_id: chapter.chapter_id,
        package_version: chapter.package_version || project.package_version,
      },
    });
    return json.data || null;
  }

  async dashboard() {
    const summary = await this.ctx.service.opsInternal.summary({});
    const { Op } = this.app.Sequelize;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [ unpinned, createdToday, recent ] = await Promise.all([
      this.ctx.model.Project.count({ where: { pin_mode: 'required', package_id: null } }),
      this.ctx.model.Project.count({ where: { created_at: { [Op.gte]: start } } }),
      this.ctx.model.Task.findAll({
        where: {
          updated_at: { [Op.gte]: dayAgo },
          status: { [Op.in]: [ 'success', 'failed' ] },
        },
        attributes: [ 'status' ],
      }),
    ]);
    const success = recent.filter(item => item.status === 'success').length;
    return {
      generating: summary.running + summary.backlog,
      failed: summary.today_failed,
      unpinned,
      created_today: createdToday,
      success_rate_24h: recent.length ? Math.round((success / recent.length) * 100) : null,
    };
  }

  async requireScience(projectId) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const type = contentType(project.content_type);
    if (!type?.copy) this.ctx.throw(400, '这个类型使用本地文案');
    return project;
  }

  async listCopyBlocks(projectId) {
    await this.requireScience(projectId);
    return this.ctx.model.CopyBlock.findAll({
      where: { project_id: projectId },
      order: [[ 'sort_order', 'ASC' ], [ 'id', 'ASC' ]],
    });
  }

  async saveCopyBlock(projectId, blockId, payload) {
    await this.requireScience(projectId);
    const title = String(payload.title || '').trim();
    const body = String(payload.body || '').trim();
    if (!title && !body) this.ctx.throw(400, '需要标题或正文');
    const fields = {
      title,
      body,
      sort_order: Number(payload.sort_order) || 1,
    };
    if (blockId) {
      const row = await this.ctx.model.CopyBlock.findOne({ where: { id: blockId, project_id: projectId } });
      if (!row) this.ctx.throw(404, '文案不存在');
      await row.update(fields);
      return row;
    }
    return this.ctx.model.CopyBlock.create({ project_id: Number(projectId), ...fields });
  }

  async removeCopyBlock(projectId, blockId) {
    await this.requireScience(projectId);
    const row = await this.ctx.model.CopyBlock.findOne({ where: { id: blockId, project_id: projectId } });
    if (!row) this.ctx.throw(404, '文案不存在');
    await row.destroy();
  }

  async addShot(projectId, payload) {
    await this.show(projectId);
    let importId = null;
    if (payload.import_id) {
      const chapter = await this.ctx.model.Import.findOne({
        where: { id: payload.import_id, project_id: projectId },
      });
      if (!chapter) this.ctx.throw(404, '章节快照不存在');
      importId = chapter.id;
    }
    const episode = await this.ensureEpisode(projectId);
    const max = await this.ctx.model.Shot.max('sort_order', { where: { project_id: projectId } });
    const afterShotId = Number(payload.after_shot_id) || 0;
    const listAt = await this.insertListSlot(projectId, afterShotId || null);
    const durationSec = Number(payload.duration_sec);
    const durationMs = Number.isFinite(durationSec) && durationSec > 0
      ? Math.round(durationSec * 1000)
      : (Number(payload.duration_ms) > 0 ? Math.round(Number(payload.duration_ms)) : null);
    const shot = await this.ctx.model.Shot.create({
      project_id: Number(projectId),
      import_id: importId,
      video_task_id: episode.id,
      sort_order: Number.isFinite(max) ? max + 1 : 0,
      list_order: listAt,
      shot_code: payload.shot_code || await this.nextShotCode(projectId),
      shot_size: assertShotSizes(
        payload.shot_sizes != null ? payload.shot_sizes : (payload.shot_size || '中景'),
      ),
      camera_move: assertCameraMoves(
        payload.camera_moves != null ? payload.camera_moves : (payload.camera_move || '固定'),
      ),
      description: payload.description || '',
      dialogue: payload.dialogue || '',
      duration_ms: durationMs,
    });
    if (payload.positive_zh || payload.negative_zh || payload.frame_start_zh || payload.frame_end_zh) {
      await this.ctx.model.Prompt.create({
        shot_id: shot.id,
        positive_zh: payload.positive_zh || '',
        frame_start_zh: payload.frame_start_zh || '',
        frame_end_zh: payload.frame_end_zh || '',
        negative_zh: payload.negative_zh || '',
      });
    }
    return shot;
  }

  async shotsInList(projectId) {
    return this.ctx.model.Shot.findAll({
      where: { project_id: projectId },
      order: listOrder(),
    });
  }

  async writeListOrder(rows) {
    for (let index = 0; index < rows.length; index += 1) {
      if (Number(rows[index].list_order) !== index) await rows[index].update({ list_order: index });
    }
  }

  /** 在选中镜头后面空出一个 list_order。不选则接到全片最后。不改镜头编号。 */
  async insertListSlot(projectId, afterShotId) {
    const rows = await this.shotsInList(projectId);
    let index = rows.length;
    if (afterShotId) {
      const at = rows.findIndex(row => Number(row.id) === Number(afterShotId));
      if (at < 0) this.ctx.throw(404, '选中的镜头不存在');
      index = at + 1;
    }
    for (let i = 0; i < rows.length; i += 1) {
      const next = i < index ? i : i + 1;
      if (Number(rows[i].list_order) !== next) await rows[i].update({ list_order: next });
    }
    return index;
  }

  async moveShot(projectId, shotId, payload = {}) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    const afterShotId = Number(payload.after_shot_id) || 0;
    if (!afterShotId) this.ctx.throw(400, '请选择镜头');
    if (Number(shotId) === afterShotId) this.ctx.throw(400, '不能排到自己后面');
    const rows = await this.shotsInList(projectId);
    const from = rows.findIndex(row => Number(row.id) === Number(shotId));
    if (from < 0) this.ctx.throw(404, '镜头不存在');
    const anchor = rows.findIndex(row => Number(row.id) === afterShotId);
    if (anchor < 0) this.ctx.throw(404, '选中的镜头不存在');
    const [ moving ] = rows.splice(from, 1);
    const insertAt = rows.findIndex(row => Number(row.id) === afterShotId) + 1;
    rows.splice(insertAt, 0, moving);
    await this.writeListOrder(rows);
    return { id: Number(shotId), list_order: insertAt };
  }

  assetFields(payload, kind, characterId) {
    const voiceKey = String(payload.voice_key || '').trim();
    if (kind === 'voice' && !voiceKey) this.ctx.throw(400, '需要音色标识');
    const sceneTypes = [ '室内', '室外', '城市', '自然', '古风', '品牌' ];
    const sceneType = String(payload.scene_type || '').trim();
    if (kind === 'scene' && sceneType && !sceneTypes.includes(sceneType)) this.ctx.throw(400, '场景类型不存在');
    const propCategories = [ '服饰', '器物', '食物', '文书', '交通', '其他' ];
    const propCategory = String(payload.prop_category || '').trim();
    if (kind === 'prop' && propCategory && !propCategories.includes(propCategory)) this.ctx.throw(400, '道具分类不存在');
    const character = kind === 'character';
    return {
      kind,
      name: String(payload.name || '').trim(),
      description: payload.description || '',
      reference_path: String(payload.reference_path || '').trim(),
      voice_key: voiceKey,
      speech_rate: String(payload.speech_rate || '').trim(),
      emotion: String(payload.emotion || '').trim(),
      character_id: character ? characterId : '',
      consistency_note: character || kind === 'scene' ? String(payload.consistency_note || '').trim() : '',
      scene_type: kind === 'scene' ? sceneType : '',
      front_path: character ? String(payload.front_path || '').trim() : '',
      side_path: character ? String(payload.side_path || '').trim() : '',
      back_path: character ? String(payload.back_path || '').trim() : '',
      expression_note: character ? String(payload.expression_note || '').trim() : '',
      costume_note: character ? String(payload.costume_note || '').trim() : '',
      lora_ref: character ? String(payload.lora_ref || '').trim() : '',
      angle_paths: kind === 'scene' ? String(payload.angle_paths || '').trim() : '',
      prop_category: kind === 'prop' ? propCategory : '',
      voice_lang: kind === 'voice' ? String(payload.voice_lang || '').trim() : '',
      speaker_name: kind === 'voice' ? String(payload.speaker_name || '').trim() : '',
      parent_asset_id: kind === 'scene' ? (Number(payload.parent_asset_id) || null) : null,
      overhead_note: kind === 'scene' ? String(payload.overhead_note || '').trim() : '',
      overhead_path: kind === 'scene' ? String(payload.overhead_path || '').trim() : '',
      grid_camera_note: kind === 'scene' ? String(payload.grid_camera_note || '').trim() : '',
    };
  }

  async nextCharacterId(projectId) {
    for (let i = 0; i < 5; i += 1) {
      const characterId = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      const hit = await this.ctx.model.Asset.findOne({ where: { project_id: projectId, character_id: characterId } });
      if (!hit) return characterId;
    }
    this.ctx.throw(500, '人物编号没有生成');
  }

  async addAsset(projectId, payload) {
    await this.show(projectId);
    const name = String(payload.name || '').trim();
    if (!name) this.ctx.throw(400, '需要资产名称');
    const kinds = [ 'character', 'scene', 'prop', 'voice', 'bgm', 'sfx', 'subtitle_style', 'transition', 'brand' ];
    const kind = kinds.includes(payload.kind) ? payload.kind : 'character';
    let characterId = kind === 'character' ? String(payload.character_id || '').trim() : '';
    if (kind === 'character' && !characterId) characterId = await this.nextCharacterId(projectId);
    const fields = this.assetFields(payload, kind, characterId);
    if (kind === 'scene') {
      await assertSceneParent(this.ctx, this.ctx.model.Asset, 'parent_asset_id', null, fields.parent_asset_id, projectId);
    }
    return this.ctx.model.Asset.create({
      project_id: Number(projectId),
      ...fields,
      disabled: false,
    });
  }

  async updateAsset(projectId, assetId, payload) {
    const row = await this.ctx.model.Asset.findOne({ where: { id: assetId, project_id: projectId } });
    if (!row) this.ctx.throw(404, '资产不存在');
    const kinds = [ 'character', 'scene', 'prop', 'voice', 'bgm', 'sfx', 'subtitle_style', 'transition', 'brand' ];
    const kind = kinds.includes(payload.kind) ? payload.kind : row.kind;
    const name = String(payload.name || '').trim();
    if (!name) this.ctx.throw(400, '需要资产名称');
    let characterId = kind === 'character' ? String(payload.character_id || '').trim() : '';
    if (kind === 'character' && !characterId) characterId = row.character_id || await this.nextCharacterId(projectId);
    const fields = this.assetFields({ ...payload, name }, kind, characterId);
    if (kind === 'scene') {
      await assertSceneParent(this.ctx, this.ctx.model.Asset, 'parent_asset_id', row.id, fields.parent_asset_id, projectId);
    }
    await row.update(fields);
    return row;
  }

  async saveAssetImage(projectId, payload) {
    await this.show(projectId);
    const image = decodeAssetImage(payload);
    const dir = path.join(outputRoot(this.app), 'asset-files', String(projectId));
    fs.mkdirSync(dir, { recursive: true });
    const filename = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${image.ext}`;
    fs.writeFileSync(path.join(dir, filename), image.bytes);
    return { path: `/projects/${projectId}/asset-files/${filename}` };
  }

  assetImagePath(projectId, filename) {
    const base = path.basename(String(filename || ''));
    if (!/^[a-z0-9]+\.(png|jpg|webp)$/i.test(base)) this.ctx.throw(404, '图片不存在');
    const relative = path.join('asset-files', String(projectId), base);
    const absolute = resolveInside(outputRoot(this.app), relative);
    if (!absolute || !fs.existsSync(absolute)) this.ctx.throw(404, '图片不存在');
    return absolute;
  }

  async purgeShotGroup(projectId, payload) {
    await this.show(projectId);
    const importId = payload?.import_id;
    let chapter = null;
    let shots;
    if (importId == null || importId === '') {
      shots = await this.ctx.model.Shot.findAll({ where: { project_id: projectId, import_id: null } });
    } else {
      chapter = await this.ctx.model.Import.findOne({ where: { id: importId, project_id: projectId } });
      if (!chapter) this.ctx.throw(404, '章节快照不存在');
      if (!chapter.deleted_at && !payload?.clear_only) {
        this.ctx.throw(400, '只能删除已删除快照下的分镜，或未关联快照的分镜');
      }
      shots = await this.ctx.model.Shot.findAll({ where: { project_id: projectId, import_id: chapter.id } });
    }
    const removed = await this.destroyShotsByIds(shots.map(item => item.id));
    if (chapter && !payload?.clear_only) await chapter.destroy();
    return { removed, snapshot: chapter ? Number(chapter.id) : null };
  }

  async disableAsset(projectId, assetId) {
    const row = await this.ctx.model.Asset.findOne({ where: { id: assetId, project_id: projectId } });
    if (!row) this.ctx.throw(404, '资产不存在');
    await row.update({ disabled: true });
    return row;
  }

  async clearAssets(projectId) {
    const rows = await this.ctx.model.Asset.findAll({ where: { project_id: projectId } });
    for (const row of rows) await this.removeAsset(projectId, row.id);
    return { removed: rows.length };
  }

  async removeAsset(projectId, assetId) {
    const row = await this.ctx.model.Asset.findOne({ where: { id: assetId, project_id: projectId } });
    if (!row) this.ctx.throw(404, '资产不存在');
    const packs = await this.ctx.model.Refmod.findAll({ where: { project_id: projectId, asset_id: row.id } });
    for (const pack of packs) await this.ctx.service.refmod.remove(projectId, pack.id);
    const names = assetFileNames(projectId, row);
    if (names.length) {
      const { Op } = this.app.Sequelize;
      const others = await this.ctx.model.Asset.findAll({
        where: { project_id: projectId, id: { [Op.ne]: row.id } },
      });
      const shared = new Set();
      others.forEach(other => assetFileNames(projectId, other).forEach(name => shared.add(name)));
      names.forEach(name => {
        if (shared.has(name)) return;
        const absolute = resolveInside(outputRoot(this.app), path.join('asset-files', String(projectId), name));
        if (absolute) fs.rmSync(absolute, { force: true });
      });
    }
    const shared = row.library_asset_id
      ? await this.ctx.model.LibraryAsset.findByPk(row.library_asset_id)
      : null;
    const unlinked = Boolean(shared && shared.is_public && !shared.disabled);
    await this.ctx.model.ShotBinding.destroy({ where: { asset_id: row.id } });
    await row.destroy();
    return { id: Number(assetId), refmods: packs.length, images: names.length, unlinked };
  }

  async saveScriptRoster(projectId, importId, payload) {
    const chapter = await this.ctx.model.Import.findOne({ where: { id: importId, project_id: projectId } });
    if (!chapter) this.ctx.throw(404, '章节快照不存在');
    const current = chapter.script_data && typeof chapter.script_data === 'object' ? chapter.script_data : {};
    const characters = normalizeScript({ characters: payload.characters }).characters;
    const places = (Array.isArray(payload.places) ? payload.places : []).map(item => ({
      name: placeTag(item?.name),
      note: String(item?.note || '').trim(),
      stage_note: String(item?.stage_note || '').trim().slice(0, 500),
    })).filter(item => item.name);
    await chapter.update({
      characters,
      script_data: { ...current, characters, places },
    });
    if (payload.ensure_assets) {
      await this.ensureCharacterDrafts(projectId, characters.map(item => ({
        name: item.name,
        description: item.look,
      })));
      await this.ensureSceneDrafts(projectId, places);
    }
    return this.show(projectId);
  }

  async assignImportWorkflow(projectId, importId, payload) {
    const media = payload.media === 'image' || payload.media === 'video' ? payload.media : '';
    const workflowId = Number(payload.workflow_id);
    if (!media) this.ctx.throw(400, '请选择图片或视频');
    if (!Number.isInteger(workflowId) || workflowId <= 0) this.ctx.throw(400, '请选择工作流');
    const chapter = await this.ctx.model.Import.findOne({ where: { id: importId, project_id: projectId } });
    if (!chapter) this.ctx.throw(404, '章节快照不存在');
    const workflow = await this.ctx.service.generate.choiceById(workflowId);
    if (workflow.media !== media) this.ctx.throw(400, '这个工作流和所选类型不一致');
    const column = media === 'image' ? 'image_workflow_id' : 'workflow_id';
    const where = { project_id: projectId, import_id: importId };
    const result = await this.ctx.model.Shot.update({ [column]: workflowId }, { where });
    if (media === 'image') {
      const imageIds = (await this.ctx.service.generate.choices())
        .filter(item => item.media === 'image')
        .map(item => item.id);
      if (imageIds.length) {
        await this.ctx.model.Shot.update(
          { workflow_id: null },
          { where: { ...where, workflow_id: imageIds } },
        );
      }
    }
    const updated = Array.isArray(result) ? result[0] : result;
    if (!updated) this.ctx.throw(400, '这个快照还没有镜头');
    return { updated, workflow_id: workflowId, media };
  }

  async applySnapshotFields(projectId, importId, payload) {
    const mode = payload.mode === 'reset' ? 'reset' : 'fill';
    const chapter = await this.ctx.model.Import.findOne({ where: { id: importId, project_id: projectId } });
    if (!chapter) this.ctx.throw(404, '章节快照不存在');
    const charNotes = stageNoteMap(payload.characters);
    const placeNotes = stageNoteMap(payload.places);
    let workflowId = 0;
    if (payload.workflow_id != null && payload.workflow_id !== '') {
      workflowId = Number(payload.workflow_id);
      if (!Number.isInteger(workflowId) || workflowId <= 0) this.ctx.throw(400, '请选择工作流');
      const media = payload.media === 'image' || payload.media === 'video' ? payload.media : '';
      if (!media) this.ctx.throw(400, '请选择图片或视频');
      const workflow = await this.ctx.service.generate.choiceById(workflowId);
      if (workflow.media !== media) this.ctx.throw(400, '这个工作流和所选类型不一致');
    }
    const shots = await this.ctx.model.Shot.findAll({
      where: { project_id: projectId, import_id: importId },
    });
    const catalog = workflowId ? await this.ctx.service.generate.choices() : [];
    const mediaOf = id => catalog.find(item => item.id === Number(id))?.media || '';
    const column = workflowId ? (payload.media === 'image' ? 'image_workflow_id' : 'workflow_id') : '';
    let notes = 0;
    let workflows = 0;
    for (const shot of shots) {
      const saved = shot.stage_notes && typeof shot.stage_notes === 'object' ? shot.stage_notes : {};
      const characters = { ...(saved.characters || {}) };
      const places = { ...(saved.places || {}) };
      let noteChanged = false;
      const writeBucket = (bucket, source) => {
        Object.entries(source).forEach(([ name, note ]) => {
          const owned = Object.prototype.hasOwnProperty.call(bucket, name);
          const current = owned ? String(bucket[name] || '').trim() : '';
          if (mode === 'fill') {
            if (current || !note) return;
            bucket[name] = note;
            noteChanged = true;
            return;
          }
          if (owned && String(bucket[name] ?? '') === note) return;
          bucket[name] = note;
          noteChanged = true;
        });
      };
      writeBucket(characters, charNotes);
      writeBucket(places, placeNotes);
      const patch = {};
      if (noteChanged) {
        patch.stage_notes = {
          characters: cleanNoteMap(characters),
          places: cleanNoteMap(places),
        };
        notes += 1;
      }
      if (workflowId) {
        const current = Number(shot[column]) || 0;
        const filled = column === 'workflow_id' ? mediaOf(current) === 'video' : current > 0;
        let changed = false;
        if ((mode === 'reset' || !filled) && current !== workflowId) {
          if (column === 'workflow_id' && mediaOf(shot.workflow_id) === 'image' && !Number(shot.image_workflow_id)) {
            patch.image_workflow_id = Number(shot.workflow_id);
          }
          patch[column] = workflowId;
          changed = true;
        }
        if (mode === 'reset' && column === 'image_workflow_id' && mediaOf(shot.workflow_id) === 'image') {
          patch.workflow_id = null;
          changed = true;
        }
        if (changed) workflows += 1;
      }
      if (Object.keys(patch).length) await shot.update(patch);
    }
    return { shots: shots.length, notes, workflows, mode, media: payload.media === 'image' ? 'image' : (workflowId ? 'video' : '') };
  }

  async ensureSceneDrafts(projectId, places) {
    const list = Array.isArray(places) ? places : [];
    for (const item of list) {
      const name = placeTag(item?.name);
      if (!name) continue;
      const existing = await this.ctx.model.Asset.findOne({
        where: { project_id: projectId, kind: 'scene', name },
      });
      if (existing) continue;
      await this.ctx.model.Asset.create({
        project_id: Number(projectId),
        kind: 'scene',
        name,
        description: String(item?.note || ''),
        scene_type: '室内',
        disabled: false,
      });
    }
  }

  async ensureCharacterDrafts(projectId, characters) {
    const list = Array.isArray(characters) ? characters : [];
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: projectId, kind: 'character' } });
    for (const item of list) {
      const tag = characterTag(typeof item === 'string' ? item : item?.name);
      const name = tag.name;
      if (!name) continue;
      const look = typeof item === 'string' ? '' : String(item?.look || item?.description || item?.appearance || '');
      const aliases = mergeIdentities(tag.note, identitiesOf(look));
      const characterId = String(typeof item === 'string' ? '' : (item.character_id || item.id || '')).trim();
      const existing = findCharacterAsset(assets, name, aliases);
      if (existing) {
        const identities = mergeIdentities(aliases, name !== String(existing.name || '').trim() ? [ name ] : []).filter(token => token !== String(existing.name || '').trim());
        const merged = mergeCharacter(existing.description, { identities });
        const patch = {};
        if (characterId && !existing.character_id) patch.character_id = characterId;
        if (merged.changed) patch.description = merged.description;
        if (Object.keys(patch).length) {
          await existing.update(patch);
          if (patch.description) existing.description = patch.description;
        }
        continue;
      }
      const created = await this.ctx.model.Asset.create({
        project_id: Number(projectId),
        kind: 'character',
        name,
        description: mergeCharacter(briefLook(item?.appearance || item?.description || look), { identities: aliases }).description,
        character_id: characterId,
        disabled: false,
      });
      assets.push(created);
    }
  }

  scriptOf(chapter) {
    if (!chapter) return {};
    const data = chapter.script_data && typeof chapter.script_data === 'object' ? chapter.script_data : {};
    return {
      ...data,
      characters: Array.isArray(data.characters) && data.characters.length ? data.characters : (chapter.characters || []),
    };
  }

  assetMarksFor(shot, assets, importById, promptByShot, bindings) {
    const prompt = promptByShot.get(shot.id);
    const boundIds = bindings
      .filter(item => Number(item.shot_id) === Number(shot.id))
      .map(item => item.asset_id);
    return auditShot({
      text: shotText({
        description: shot.description,
        dialogue: shot.dialogue,
        positive_zh: prompt?.positive_zh,
        frame_start_zh: prompt?.frame_start_zh,
        frame_end_zh: prompt?.frame_end_zh,
        negative_zh: prompt?.negative_zh,
      }),
      assets,
      script: this.scriptOf(importById.get(shot.import_id)),
      boundIds,
    }).filter(item => item.state === 'have');
  }

  async fillMentionedAssets(projectId, shots, assets, importById, promptByShot, bindings) {
    const boundByShot = new Map();
    bindings.forEach(item => {
      const key = Number(item.shot_id);
      const list = boundByShot.get(key) || [];
      list.push(Number(item.asset_id));
      boundByShot.set(key, list);
    });
    const creating = [];
    shots.forEach(shot => {
      const fields = Array.isArray(shot.overridden_fields) ? shot.overridden_fields : [];
      if (fields.includes('assets')) return;
      const prompt = promptByShot.get(shot.id);
      const text = shotText({
        description: shot.description,
        dialogue: shot.dialogue,
        positive_zh: prompt?.positive_zh,
        frame_start_zh: prompt?.frame_start_zh,
        frame_end_zh: prompt?.frame_end_zh,
        negative_zh: prompt?.negative_zh,
      });
      const have = new Set(boundByShot.get(Number(shot.id)) || []);
      mentionedAssetIds(text, assets).forEach(assetId => {
        const id = Number(assetId);
        if (have.has(id)) return;
        have.add(id);
        creating.push({
          project_id: Number(projectId),
          shot_id: Number(shot.id),
          asset_id: id,
          reason: '名称出现在剧情或提示词里',
        });
      });
    });
    if (!creating.length) return bindings;
    const rows = await this.ctx.model.ShotBinding.bulkCreate(creating);
    return bindings.concat(rows);
  }

  async saveShotAssets(projectId, shotId, payload) {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: projectId } });
    const allowed = new Set(assets
      .filter(asset => !asset.disabled && [ 'character', 'scene', 'prop' ].includes(asset.kind))
      .map(asset => Number(asset.id)));
    const assetIds = [ ...new Set((Array.isArray(payload.asset_ids) ? payload.asset_ids : [])
      .map(id => Number(id))
      .filter(id => id > 0)) ];
    if (assetIds.some(id => !allowed.has(id))) this.ctx.throw(400, '关联资产不在本项目里');
    const picks = payload.refmod_files && typeof payload.refmod_files === 'object' && !Array.isArray(payload.refmod_files)
      ? payload.refmod_files
      : {};
    await this.ctx.model.ShotBinding.destroy({ where: { project_id: projectId, shot_id: shot.id } });
    if (assetIds.length) {
      await this.ctx.model.ShotBinding.bulkCreate(assetIds.map(assetId => {
        const files = picks[assetId] ?? picks[String(assetId)];
        return {
          project_id: Number(projectId),
          shot_id: shot.id,
          asset_id: assetId,
          reason: '生成表单保存',
          refmod_files: Array.isArray(files) ? JSON.stringify(files) : null,
        };
      }));
    }
    if (payload.positive_zh != null || payload.negative_zh != null || payload.frame_start_zh != null || payload.frame_end_zh != null) {
      await this.updateShot(shot.id, {
        positive_zh: payload.positive_zh,
        frame_start_zh: payload.frame_start_zh,
        frame_end_zh: payload.frame_end_zh,
        negative_zh: payload.negative_zh,
      });
    }
    const fresh = await this.ctx.model.Shot.findByPk(shot.id);
    const fields = new Set(Array.isArray(fresh.overridden_fields) ? fresh.overridden_fields : []);
    fields.add('assets');
    await fresh.update({ overridden_fields: [ ...fields ] });
    const chapter = fresh.import_id ? await this.ctx.model.Import.findByPk(fresh.import_id) : null;
    const prompt = await this.ctx.model.Prompt.findOne({ where: { shot_id: fresh.id } });
    const marks = auditShot({
      text: shotText({
        description: payload.description != null ? payload.description : fresh.description,
        dialogue: payload.dialogue != null ? payload.dialogue : fresh.dialogue,
        positive_zh: payload.positive_zh != null ? payload.positive_zh : prompt?.positive_zh,
        frame_start_zh: payload.frame_start_zh != null ? payload.frame_start_zh : prompt?.frame_start_zh,
        frame_end_zh: payload.frame_end_zh != null ? payload.frame_end_zh : prompt?.frame_end_zh,
        negative_zh: payload.negative_zh != null ? payload.negative_zh : prompt?.negative_zh,
      }),
      assets,
      script: this.scriptOf(chapter),
      boundIds: assetIds,
    });
    return { marks: marks.filter(item => item.state === 'have'), asset_ids: assetIds };
  }

  async assetAdjustPreview(projectId, importId) {
    const chapter = await this.importForShots(projectId, importId);
    const shots = await this.ctx.model.Shot.findAll({
      where: this.shotWhere(projectId, importId),
      order: listOrder(),
    });
    const assets = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId },
      order: [[ 'id', 'ASC' ]],
    });
    const visual = assets.filter(asset => !asset.disabled && ADJUST_KINDS.includes(asset.kind));
    const byId = new Map(visual.map(asset => [ Number(asset.id), asset ]));
    const shotIds = shots.map(shot => shot.id);
    const bindings = shotIds.length
      ? await this.ctx.model.ShotBinding.findAll({ where: { project_id: projectId, shot_id: shotIds } })
      : [];
    const script = this.scriptOf(chapter);
    const used = new Set();
    const storedFiles = new Map();
    bindings.forEach(row => {
      const id = Number(row.asset_id);
      if (!byId.has(id)) return;
      used.add(id);
      const files = parseFiles(row.refmod_files);
      if (!files) return;
      const bag = storedFiles.get(id) || new Set();
      files.forEach(name => bag.add(name));
      storedFiles.set(id, bag);
    });
    shots.forEach(shot => {
      const form = cleanFrameForm(shot.frame_form) || {};
      [ 'start_assets', 'end_assets' ].forEach(key => {
        uniqueIds(form[key]).forEach(id => {
          if (byId.has(id)) used.add(id);
        });
      });
      [ 'start_refmods', 'end_refmods' ].forEach(key => {
        Object.entries(form[key] || {}).forEach(([ rawId, names ]) => {
          const id = Number(rawId);
          if (!byId.has(id) || !Array.isArray(names)) return;
          used.add(id);
          const bag = storedFiles.get(id) || new Set();
          names.forEach(name => bag.add(name));
          storedFiles.set(id, bag);
        });
      });
      const sceneId = sceneAssetId(shot, script, visual);
      if (sceneId) used.add(sceneId);
    });
    scriptSceneIds(script, visual).forEach(id => used.add(id));
    await this.ctx.service.refmod.ensureMasterGalleries(projectId, visual);
    const packs = {};
    for (const asset of visual) {
      const files = await this.ctx.service.refmod.filesForAsset(projectId, asset.id);
      const packRow = await this.ctx.model.Refmod.findOne({
        where: { project_id: projectId, asset_id: asset.id },
      });
      packs[asset.id] = {
        pack_id: packRow?.id || 0,
        images: files.map(file => ({ name: file.filename, note: file.note || '' })),
        notes: Object.fromEntries(files.map(file => [ file.filename, file.note || '' ])),
      };
    }
    const rows = [ ...used ].map(id => byId.get(id)).filter(Boolean).map(asset => {
      const pack = packs[asset.id] || { images: [], notes: {} };
      const stored = storedFiles.get(Number(asset.id));
      const files = stored && stored.size
        ? pack.images.map(item => item.name).filter(name => stored.has(name))
        : defaultFiles(asset, { images: pack.images.map(item => item.name), notes: pack.notes });
      return {
        id: asset.id,
        name: asset.name,
        kind: asset.kind,
        files,
      };
    });
    return {
      assets: rows,
      choices: visual.map(asset => ({ id: asset.id, name: asset.name, kind: asset.kind })),
      packs,
    };
  }

  async applyAssetAdjust(projectId, importId, payload = {}) {
    const chapter = await this.importForShots(projectId, importId);
    const items = Array.isArray(payload.items) ? payload.items : [];
    if (!items.length) this.ctx.throw(400, '没有可调整的资产');
    const shots = await this.ctx.model.Shot.findAll({
      where: this.shotWhere(projectId, importId),
      order: listOrder(),
    });
    if (!shots.length) this.ctx.throw(400, '这一章还没有镜头');
    const assets = await this.ctx.model.Asset.findAll({ where: { project_id: projectId } });
    const allowed = new Set(assets
      .filter(asset => !asset.disabled && ADJUST_KINDS.includes(asset.kind))
      .map(asset => Number(asset.id)));
    const mapping = mappingOf(items);
    const filesByTarget = filesOf(items);
    mapping.forEach((to, from) => {
      if (!allowed.has(from) || !allowed.has(to)) this.ctx.throw(400, '关联资产不在本项目里');
    });
    filesByTarget.forEach((_, id) => {
      if (!allowed.has(id)) this.ctx.throw(400, '关联资产不在本项目里');
    });
    const visual = assets.filter(asset => allowed.has(Number(asset.id)));
    const script = this.scriptOf(chapter);
    const shotIds = shots.map(shot => shot.id);
    const bindings = await this.ctx.model.ShotBinding.findAll({
      where: { project_id: projectId, shot_id: shotIds },
    });
    const boundByShot = new Map();
    bindings.forEach(row => {
      const list = boundByShot.get(Number(row.shot_id)) || [];
      list.push(row);
      boundByShot.set(Number(row.shot_id), list);
    });
    let shotCount = 0;
    for (const shot of shots) {
      const current = boundByShot.get(Number(shot.id)) || [];
      const fromIds = current.map(row => Number(row.asset_id));
      const oldPicks = {};
      current.forEach(row => {
        const files = parseFiles(row.refmod_files);
        if (files) oldPicks[row.asset_id] = files;
      });
      let nextIds = remapIds(fromIds, mapping);
      const sceneId = sceneAssetId(shot, script, visual);
      const mappedScene = sceneId ? (mapping.has(sceneId) ? mapping.get(sceneId) : sceneId) : 0;
      if (mappedScene && allowed.has(mappedScene) && !nextIds.includes(mappedScene)) nextIds = nextIds.concat(mappedScene);
      const nextPicks = remapPicks(oldPicks, mapping, filesByTarget, nextIds);
      await this.ctx.model.ShotBinding.destroy({ where: { project_id: projectId, shot_id: shot.id } });
      if (nextIds.length) {
        await this.ctx.model.ShotBinding.bulkCreate(nextIds.map(assetId => ({
          project_id: Number(projectId),
          shot_id: shot.id,
          asset_id: assetId,
          reason: '关联资产调整',
          refmod_files: Array.isArray(nextPicks[assetId]) ? JSON.stringify(nextPicks[assetId]) : null,
        })));
      }
      const form = cleanFrameForm(shot.frame_form) || {
        width: 0,
        height: 0,
        start_assets: [],
        end_assets: [],
        start_refmods: {},
        end_refmods: {},
      };
      const startBase = form.start_assets.length ? form.start_assets : fromIds;
      const endBase = form.end_assets.length ? form.end_assets : fromIds;
      let startIds = remapIds(startBase, mapping);
      let endIds = remapIds(endBase, mapping);
      if (mappedScene && allowed.has(mappedScene)) {
        if (!startIds.includes(mappedScene)) startIds = startIds.concat(mappedScene);
        if (!endIds.includes(mappedScene)) endIds = endIds.concat(mappedScene);
      }
      const nextForm = {
        ...form,
        start_assets: startIds,
        end_assets: endIds,
        start_refmods: remapPicks(form.start_refmods, mapping, filesByTarget, startIds),
        end_refmods: remapPicks(form.end_refmods, mapping, filesByTarget, endIds),
      };
      const fields = new Set(Array.isArray(shot.overridden_fields) ? shot.overridden_fields : []);
      fields.add('assets');
      await shot.update({
        frame_form: nextForm,
        overridden_fields: [ ...fields ],
      });
      shotCount += 1;
    }
    return { shot_count: shotCount };
  }

  async bindMatchedAssets(projectId, shotId, text) {
    const source = String(text || '');
    const assets = await this.ctx.model.Asset.findAll({
      where: { project_id: projectId, disabled: false },
    });
    const hits = assets
      .filter(asset => [ 'character', 'scene', 'prop' ].includes(asset.kind) && asset.name && source.includes(asset.name))
      .sort((a, b) => String(b.name).length - String(a.name).length);
    const previous = await this.ctx.model.ShotBinding.findAll({
      where: { project_id: projectId, shot_id: shotId },
    });
    const keptFiles = new Map(previous.map(row => [ Number(row.asset_id), row.refmod_files ]));
    await this.ctx.model.ShotBinding.destroy({ where: { project_id: projectId, shot_id: shotId } });
    if (!hits.length) return [];
    await this.ctx.model.ShotBinding.bulkCreate(hits.map(asset => ({
      project_id: Number(projectId),
      shot_id: Number(shotId),
      asset_id: asset.id,
      reason: '名称出现在剧情或提示词里',
      refmod_files: keptFiles.has(Number(asset.id)) ? keptFiles.get(Number(asset.id)) : null,
    })));
    return hits.map(asset => asset.id);
  }

  briefPart(task) {
    const raw = task?.generation_brief;
    let brief = raw;
    if (typeof raw === 'string') {
      try { brief = JSON.parse(raw); } catch { brief = {}; }
    }
    return String(brief?.part || '');
  }

  reelCard(output, task, shot, chapter) {
    return {
      id: output.id,
      task_id: task?.id || null,
      shot_id: shot?.id || null,
      shot_code: shot?.shot_code || '',
      chapter_title: chapter?.chapter_title || '',
      media_kind: output.media_kind,
      version_stage: output.version_stage,
      duration_ms: output.duration_ms,
      part: this.briefPart(task),
      created_at: output.created_at,
    };
  }

  async reel(projectId) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    const [ shots, imports, tasks ] = await Promise.all([
      this.ctx.model.Shot.findAll({ where: { project_id: project.id } }),
      this.ctx.model.Import.findAll({
        where: { project_id: project.id },
        attributes: [ 'id', 'chapter_title', 'deleted_at' ],
      }),
      this.ctx.model.Task.findAll({
        where: { project_id: project.id, status: 'success' },
        attributes: { exclude: [ 'workflow_snapshot' ] },
        order: [[ 'id', 'DESC' ]],
      }),
    ]);
    const shotById = new Map(shots.map(row => [ row.id, row ]));
    const importById = new Map(imports.map(row => [ row.id, row ]));
    const taskById = new Map(tasks.map(row => [ row.id, row ]));
    const taskIds = tasks.map(row => row.id);
    const outputs = taskIds.length
      ? await this.ctx.model.Output.findAll({ where: { task_id: taskIds }, order: [[ 'id', 'DESC' ]] })
      : [];
    const videos = [];
    const frames = [];
    outputs.forEach(output => {
      const task = taskById.get(output.task_id);
      if (!task || output.edit_job_id) return;
      const shot = task.shot_id ? shotById.get(task.shot_id) : null;
      const chapter = shot?.import_id ? importById.get(shot.import_id) : null;
      const card = this.reelCard(output, task, shot, chapter);
      const file = String(output.file_path || '');
      const captured = output.version_stage === 'frame_first'
        || output.version_stage === 'frame_last'
        || /\/frames\/(?:first|last)\.png$/i.test(file);
      const frameTask = card.part === 'start' || card.part === 'end';
      if (captured || (output.media_kind === 'image' && frameTask)) {
        const end = output.version_stage === 'frame_last' || card.part === 'end' || /last\.png$/i.test(file);
        frames.push({ ...card, frame_role: end ? 'end' : 'start' });
        return;
      }
      if (output.media_kind === 'video') videos.push(card);
    });
    const edit = await this.ctx.model.Edit.findOne({ where: { project_id: project.id } });
    let finals = [];
    if (edit) {
      const jobs = await this.ctx.model.EditJob.findAll({
        where: { edit_id: edit.id, status: 'success' },
        order: [[ 'id', 'DESC' ]],
      });
      const outputIds = jobs.map(job => job.output_id).filter(Boolean);
      const finalOutputs = outputIds.length
        ? await this.ctx.model.Output.findAll({ where: { id: outputIds } })
        : [];
      const outputById = new Map(finalOutputs.map(row => [ row.id, row ]));
      finals = jobs.filter(job => outputById.has(job.output_id)).map(job => {
        const output = outputById.get(job.output_id);
        return {
          id: output.id,
          job_id: job.id,
          project_id: job.project_id || project.id,
          project_name: project.name,
          title: edit.title || '成片',
          media_kind: 'video',
          duration_ms: output.duration_ms || edit.duration_ms,
          width: output.width || edit.width,
          height: output.height || edit.height,
          created_at: job.created_at,
        };
      });
    }
    return { videos, frames, finals };
  }

  async markRevised(shotId) {
    const tasks = await this.ctx.model.Task.findAll({ where: { shot_id: shotId, status: 'success' } });
    if (!tasks.length) return;
    const outputs = await this.ctx.model.Output.findAll({ where: { task_id: tasks.map(item => item.id) } });
    for (const output of outputs) {
      if (output.version_stage !== 'revised') await output.update({ version_stage: 'revised' });
    }
  }

  splitSpeaker(text) {
    const raw = String(text || '').trim();
    const matched = raw.match(/^([^：:\n]{1,16})[：:](.*)$/);
    if (!matched) return { speaker: '', text: raw };
    const name = matched[1].trim();
    if (!name || /[。！？，,、]/.test(name)) return { speaker: '', text: raw };
    return { speaker: name, text: matched[2].trim() };
  }

  linesOf(shot, cues = []) {
    const stored = shot?.dialogue_lines;
    let list = stored;
    if (typeof stored === 'string') {
      try { list = JSON.parse(stored); } catch { list = null; }
    }
    if (Array.isArray(list) && list.length) {
      return list.map(item => {
        const speaker = String(item?.speaker || '').trim();
        const parsed = speaker ? { speaker, text: String(item?.text || '').trim() } : this.splitSpeaker(item?.text);
        return {
          speaker: parsed.speaker,
          text: parsed.text,
          voice_key: String(item?.voice_key || '').trim(),
        };
      }).filter(item => item.text);
    }
    const cue = (cues || []).find(item => String(item.shot_id) === String(shot?.id));
    const voice = String(cue?.voice_key || '').trim();
    return String(shot?.dialogue || '').split(/\n+/).map(text => text.trim()).filter(Boolean)
      .map(text => ({ ...this.splitSpeaker(text), voice_key: voice }));
  }

  spokenLine(line) {
    const speaker = String(line?.speaker || '').trim();
    const text = String(line?.text || '').trim();
    return speaker ? `${speaker}：${text}` : text;
  }

  async voiceLines(projectId, query = {}) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project || project.deleted_at) this.ctx.throw(404, '项目不存在');
    const importId = Number(query.import_id) || 0;
    const where = { project_id: project.id };
    if (importId) {
      const chapter = await this.ctx.model.Import.findOne({
        where: { id: importId, project_id: project.id },
      });
      if (!chapter || chapter.deleted_at) this.ctx.throw(404, '章节快照不存在');
      where.import_id = chapter.id;
    }
    const [ shots, chapters, cues ] = await Promise.all([
      this.ctx.model.Shot.findAll({
        where,
        order: listOrder(),
      }),
      this.ctx.model.Import.findAll({
        where: { project_id: project.id },
        order: [[ 'id', 'ASC' ]],
      }),
      this.ctx.model.VoiceCue.findAll({ where: { project_id: project.id } }),
    ]);
    const chapterById = new Map(chapters.map(item => [ item.id, item ]));
    const list = [];
    shots.forEach(shot => {
      const chapter = chapterById.get(shot.import_id);
      const snapshot = String(chapter?.chapter_title || '').trim()
        || (shot.import_id ? `快照 #${shot.import_id}` : '未关联快照');
      this.linesOf(shot, cues).forEach((line, index) => {
        list.push({
          key: `${shot.id}:${index}`,
          shot_id: shot.id,
          index,
          shot_code: shot.shot_code || `镜头 ${shot.id}`,
          import_id: shot.import_id || null,
          snapshot,
          speaker: line.speaker,
          text: line.text,
          voice_key: line.voice_key,
        });
      });
    });
    return { list };
  }

  async syncLineCues(shot, lines) {
    await this.ctx.model.VoiceCue.destroy({ where: { project_id: shot.project_id, shot_id: shot.id } });
    const spoken = (lines || []).filter(item => item.text && item.voice_key);
    if (!spoken.length) return;
    const duration = Number(shot.duration_ms) > 0 ? Number(shot.duration_ms) : 3000;
    const slice = Math.max(1, Math.floor(duration / spoken.length));
    await this.ctx.model.VoiceCue.bulkCreate(spoken.map((item, index) => {
      const start = Math.min(duration - 1, index * slice);
      const end = index === spoken.length - 1 ? duration : Math.min(duration, start + slice);
      return {
        project_id: shot.project_id,
        shot_id: shot.id,
        text: item.text.slice(0, 500),
        start_ms: start,
        end_ms: Math.max(start + 1, end),
        voice_key: item.voice_key,
        media_ref: '',
      };
    }));
  }

  async stageSuffix(shot) {
    if (!shot?.import_id) return '';
    const chapter = await this.ctx.model.Import.findByPk(shot.import_id);
    const data = chapter?.script_data && typeof chapter.script_data === 'object' ? chapter.script_data : {};
    const saved = shot.stage_notes && typeof shot.stage_notes === 'object' ? shot.stage_notes : {};
    const characters = saved.characters || {};
    const places = saved.places || {};
    const lines = [];
    (Array.isArray(data.characters) ? data.characters : []).forEach(person => {
      const name = String(person?.name || '').trim();
      if (!name) return;
      const note = Object.prototype.hasOwnProperty.call(characters, name)
        ? String(characters[name] || '').trim()
        : String(person?.stage_note || '').trim();
      if (note) lines.push(`本章说明：角色「${name}」在这一章的差别：${note}`);
    });
    (Array.isArray(data.places) ? data.places : []).forEach(place => {
      const name = String(place?.name || '').trim();
      if (!name) return;
      const note = Object.prototype.hasOwnProperty.call(places, name)
        ? String(places[name] || '').trim()
        : String(place?.stage_note || '').trim();
      if (note) lines.push(`本章说明：场景「${name}」在这一章的差别：${note}`);
    });
    return lines.join('\n');
  }

  async carryStartFile(shot) {
    const prev = await this.previousSceneShot(shot);
    if (!prev) return null;
    const names = [
      `frames/${shot.project_id}/${prev.id}/board-end.png`,
      `frames/${shot.project_id}/${prev.id}/end.png`,
    ];
    for (const relative of names) {
      const absolute = resolveInside(outputRoot(this.app), relative);
      if (absolute && fs.existsSync(absolute)) return absolute;
    }
    return null;
  }

  async confirmFrameBoard(projectId, shotIds) {
    const ids = [ ...new Set((shotIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) this.ctx.throw(400, '没有镜头');
    const { Op } = require('sequelize');
    const shots = await this.ctx.model.Shot.findAll({
      where: { id: { [Op.in]: ids }, project_id: Number(projectId) },
    });
    let startCount = 0;
    let endCount = 0;
    for (const shot of shots) {
      const boardStart = resolveInside(outputRoot(this.app), `frames/${projectId}/${shot.id}/board-start.png`);
      let startFile = boardStart && fs.existsSync(boardStart) ? boardStart : null;
      if (!startFile && !shot.manual_frame_path) startFile = await this.carryStartFile(shot);
      if (startFile) {
        const relative = `frames/${projectId}/${shot.id}/manual.png`;
        const absolute = resolveInside(outputRoot(this.app), relative);
        if (absolute) {
          await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
          if (path.resolve(startFile) !== path.resolve(absolute)) await fs.promises.copyFile(startFile, absolute);
          await shot.update({ manual_frame_path: relative });
          startCount += 1;
        }
      }
      const boardEnd = resolveInside(outputRoot(this.app), `frames/${projectId}/${shot.id}/board-end.png`);
      if (boardEnd && fs.existsSync(boardEnd)) {
        const relative = `frames/${projectId}/${shot.id}/end.png`;
        const absolute = resolveInside(outputRoot(this.app), relative);
        if (!absolute) continue;
        await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
        if (path.resolve(boardEnd) !== path.resolve(absolute)) await fs.promises.copyFile(boardEnd, absolute);
        endCount += 1;
      }
    }
    return { start_count: startCount, end_count: endCount };
  }

  async startFrameBoard(projectId, body = {}) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const sides = [ ...new Set((Array.isArray(body.sides) ? body.sides : [])
      .map(side => (side === 'end' ? 'end' : (side === 'start' ? 'start' : '')))) ]
      .filter(Boolean);
    if (!sides.length) this.ctx.throw(400, '请选择首帧或尾帧');
    const workflow = await this.ctx.service.fullAuto.imageChoice(body.workflow_id, { allowReference: true });
    let width = Math.round(Number(body.width));
    let height = Math.round(Number(body.height));
    if (!Number.isFinite(width)) width = 0;
    if (!Number.isFinite(height)) height = 0;
    const sized = width > 0 || height > 0;
    if (sized && ![ width, height ].every(value => Number.isInteger(value) && value > 0)) {
      this.ctx.throw(400, '宽高不对');
    }
    const ids = [ ...new Set((body.shot_ids || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) this.ctx.throw(400, '没有可生成的镜头');
    const { Op } = require('sequelize');
    const shots = await this.ctx.model.Shot.findAll({
      where: { id: { [Op.in]: ids }, project_id: project.id },
    });
    const byId = new Map(shots.map(shot => [ Number(shot.id), shot ]));
    const ordered = ids.map(id => byId.get(id)).filter(shot => shot && !shot.disabled);
    const prompts = ordered.length
      ? await this.ctx.model.Prompt.findAll({ where: { shot_id: { [Op.in]: ordered.map(shot => shot.id) } } })
      : [];
    const promptByShot = new Map(prompts.map(row => [ Number(row.shot_id), row ]));
    const bindings = ordered.length
      ? await this.ctx.model.ShotBinding.findAll({
        where: { project_id: project.id, shot_id: { [Op.in]: ordered.map(shot => shot.id) } },
      })
      : [];
    const assetIds = [ ...new Set(bindings.map(row => Number(row.asset_id)).filter(id => id > 0)) ];
    const assets = assetIds.length
      ? await this.ctx.model.Asset.findAll({ where: { id: { [Op.in]: assetIds }, project_id: project.id } })
      : [];
    const visual = new Set(assets
      .filter(asset => !asset.disabled && [ 'character', 'scene', 'prop' ].includes(asset.kind))
      .map(asset => Number(asset.id)));
    const refs = new Map();
    for (const row of bindings) {
      const assetId = Number(row.asset_id);
      if (!visual.has(assetId)) continue;
      const list = refs.get(Number(row.shot_id)) || [];
      list.push(assetId);
      refs.set(Number(row.shot_id), list);
    }
    const items = [];
    const importIds = [];
    for (const shot of ordered) {
      const prompt = promptByShot.get(Number(shot.id));
      const importId = Number(shot.import_id) || 0;
      if (importId && !importIds.includes(importId)) importIds.push(importId);
      for (const side of sides) {
        const raw = side === 'end' ? prompt?.frame_end_zh : prompt?.frame_start_zh;
        if (!String(raw || '').trim()) continue;
        const frameForm = cleanFrameForm(shot.frame_form) || {};
        const sideAssets = frameForm[side === 'end' ? 'end_assets' : 'start_assets'] || [];
        items.push({
          shotId: shot.id,
          side,
          positive: String(prompt?.positive_zh || ''),
          start: String(prompt?.frame_start_zh || ''),
          end: String(prompt?.frame_end_zh || ''),
          negative: String(prompt?.negative_zh || ''),
          assetIds: sideAssets.length ? sideAssets : (refs.get(Number(shot.id)) || []),
          refmods: frameForm[side === 'end' ? 'end_refmods' : 'start_refmods'] || {},
        });
      }
    }
    if (!items.length) this.ctx.throw(400, '没有可生成的首尾帧');
    const claim = begin(this.app, { projectId: project.id, kind: 'frame-board', targetId: project.id });
    if (claim.joined) this.ctx.throw(409, '已有首尾帧在生成');
    const job = {
      projectId: project.id,
      done: 0,
      total: items.length,
      items,
      taskIds: new Set(),
      currentTaskId: 0,
      workflowId: workflow.id,
      workflowName: workflow.name || '',
      width: sized ? width : 0,
      height: sized ? height : 0,
      importIds,
      row: claim.row,
      signal: claim.signal,
    };
    frameBoardJobs(this.app).set(String(project.id), job);
    const startedId = project.id;
    setImmediate(() => {
      this.app.createAnonymousContext().service.project.walkFrameBoard(startedId)
        .catch(err => this.app.logger.error('[cartoon] frame board %s', err.message));
    });
    return { started: true, total: items.length };
  }

  async walkFrameBoard(projectId) {
    const jobs = frameBoardJobs(this.app);
    const job = jobs.get(String(projectId));
    if (!job?.row) return;
    const signal = job.signal;
    const chainId = `frame-board:${projectId}`;
    this.ctx.state.localChain = {
      projectId: Number(projectId),
      chainId,
      chainLabel: '首尾帧',
      content: '首尾帧',
    };
    const onAbort = () => {
      this.ctx.service.localQueue.cancelChain(chainId).catch(() => {});
      if (job.currentTaskId) this.cancelBoardTask(job.currentTaskId).catch(() => {});
    };
    signal?.addEventListener('abort', onAbort);
    try {
      for (const item of job.items) {
        if (signal?.aborted) break;
        const sideLabel = item.side === 'end' ? '尾帧' : '首帧';
        this.ctx.state.localChain = {
          projectId: Number(projectId),
          chainId,
          chainLabel: '首尾帧',
          content: sideLabel,
          detail: sideLabel,
          shotId: item.shotId,
        };
        let task = null;
        try {
          task = await this.ctx.service.generate.start(projectId, item.shotId, {
            positive_zh: item.positive,
            frame_start_zh: item.start,
            frame_end_zh: item.end,
            frame_target: item.side,
            negative_zh: item.negative,
            workflow_id: job.workflowId,
            reference_asset_ids: item.assetIds,
            refmod_files: item.refmods,
            width: job.width,
            height: job.height,
            seed: boardSeed(),
            httpSignal: signal,
          }, 'image');
        } catch (err) {
          if (err?.stop || signal?.aborted || err?.message === '已停止') break;
          this.ctx.logger.warn('[cartoon] frame board shot %s %s', item.shotId, err.message);
          job.done += 1;
          continue;
        }
        if (task?.id) {
          job.taskIds.add(Number(task.id));
          job.currentTaskId = Number(task.id);
        }
        if (!task || task.status === 'cancelled' || signal?.aborted) break;
        const settled = await this.waitBoardTask(task, signal);
        job.currentTaskId = 0;
        if (!settled || settled.status === 'cancelled' || signal?.aborted) break;
        if (settled.status === 'success') {
          try {
            await this.keepBoardFrame(projectId, item.shotId, settled.id, item.side);
          } catch (err) {
            this.ctx.logger.warn('[cartoon] frame board save %s %s', item.shotId, err.message);
          }
        } else {
          this.ctx.logger.warn('[cartoon] frame board shot %s %s', item.shotId, settled.error_message || settled.status);
        }
        job.done += 1;
      }
    } catch (err) {
      this.ctx.logger.warn('[cartoon] frame board %s', err.message);
    } finally {
      signal?.removeEventListener('abort', onAbort);
      finish(this.app, job.row, null);
      jobs.delete(String(projectId));
    }
  }

  async waitBoardTask(task, signal) {
    if (!task?.id) return task || null;
    const open = new Set([ 'pending', 'queued', 'running', 'saving' ]);
    const started = Date.now();
    let current = task;
    while (open.has(current.status) && Date.now() - started < 20 * 60 * 1000) {
      if (signal?.aborted) {
        await this.cancelBoardTask(current.id);
        return null;
      }
      await new Promise(resolve => setTimeout(resolve, 2000));
      const fresh = await this.ctx.model.Task.findByPk(current.id);
      if (!fresh) return null;
      current = fresh;
    }
    if (signal?.aborted) {
      await this.cancelBoardTask(current.id);
      return null;
    }
    return current;
  }

  async cancelBoardTask(taskId) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task || ![ 'pending', 'queued', 'running', 'saving' ].includes(task.status)) return;
    if (task.prompt_id) {
      await this.ctx.service.generate.dropComfyPrompts([ task.prompt_id ]).catch(err => {
        this.ctx.logger.warn('[cartoon] frame board stop %s', err.message);
      });
    }
    await this.ctx.model.Task.update(
      { status: 'cancelled', error_message: '已停止' },
      { where: { id: task.id, status: [ 'pending', 'queued', 'running', 'saving' ] } },
    );
    this.ctx.service.localQueue.releaseTask(task.id);
    cancelOne(this.app, task.project_id, 'generate', task.shot_id);
  }

  async startBoardSide(projectId, shotId, body = {}) {
    const side = body.side === 'end' ? 'end' : (body.side === 'start' ? 'start' : '');
    if (!side) this.ctx.throw(400, '请选择首帧或尾帧');
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    if (shot.disabled) this.ctx.throw(400, `${shot.shot_code || shot.id} 已停用`);
    const prompt = await this.ctx.model.Prompt.findOne({ where: { shot_id: shot.id } });
    const raw = side === 'end' ? prompt?.frame_end_zh : prompt?.frame_start_zh;
    const text = uniquePrompt(String(raw || '')).trim();
    if (!text) {
      this.ctx.throw(400, side === 'end' ? '请先在首尾帧里保存尾帧提示词' : '请先在首尾帧里保存首帧提示词');
    }
    const workflowId = Number(shot.image_workflow_id) || 0;
    if (!workflowId) this.ctx.throw(400, '请先在首尾帧里保存工作流');
    const workflow = await this.ctx.service.fullAuto.imageChoice(workflowId, { allowReference: true });
    const project = await this.ctx.model.Project.findByPk(projectId);
    const frameForm = cleanFrameForm(shot.frame_form) || {};
    const sideAssets = Array.isArray(frameForm[side === 'end' ? 'end_assets' : 'start_assets'])
      ? frameForm[side === 'end' ? 'end_assets' : 'start_assets']
      : [];
    const sidePicks = frameForm[side === 'end' ? 'end_refmods' : 'start_refmods'] || {};
    let referenceIds = sideAssets.slice();
    const { takesImageGallery } = require('../lib/galleryRefs');
    if (!referenceIds.length && takesImageGallery(workflow)) {
      const assets = await this.ctx.model.Asset.findAll({
        where: { project_id: project.id, disabled: false, kind: [ 'character', 'scene', 'prop' ] },
      });
      referenceIds = mentionedAssetIds(text, assets);
    }
    const locks = frameSideLocks(this.app);
    const key = `${project.id}:${shot.id}`;
    if (locks.has(key) || current(this.app, project.id, 'generate', shot.id)) {
      this.ctx.throw(409, '这一镜正在生成');
    }
    locks.add(key);
    const sideLabel = side === 'end' ? '尾帧' : '首帧';
    this.ctx.state.localChain = {
      projectId: Number(project.id),
      chainId: `shot:${shot.id}`,
      chainLabel: '单镜生成',
      content: sideLabel,
      detail: sideLabel,
      shotId: shot.id,
    };
    const savedWidth = Number(frameForm.width) || 0;
    const savedHeight = Number(frameForm.height) || 0;
    const width = savedWidth > 0 && savedHeight > 0 ? savedWidth : (Number(workflow.width) || 0);
    const height = savedWidth > 0 && savedHeight > 0 ? savedHeight : (Number(workflow.height) || 0);
    let task;
    try {
      task = await this.ctx.service.generate.start(project.id, shot.id, {
        positive_zh: uniquePrompt(String(prompt?.positive_zh || '')),
        frame_start_zh: uniquePrompt(String(prompt?.frame_start_zh || '')),
        frame_end_zh: uniquePrompt(String(prompt?.frame_end_zh || '')),
        frame_target: side,
        preserve_frame_prompt: true,
        negative_zh: uniquePrompt(String(prompt?.negative_zh || '')),
        workflow_id: workflow.id,
        reference_asset_ids: referenceIds,
        refmod_files: sidePicks,
        width: width > 0 && height > 0 ? width : undefined,
        height: width > 0 && height > 0 ? height : undefined,
        seed: boardSeed(),
      }, 'image');
    } catch (err) {
      locks.delete(key);
      throw err;
    }
    if (!task || task.status === 'failed' || task.status === 'cancelled') {
      locks.delete(key);
      this.ctx.throw(400, task?.error_message || '没有生成');
    }
    const taskId = task.id;
    const shotKey = shot.id;
    const projectKey = project.id;
    setImmediate(() => {
      this.app.createAnonymousContext().service.project.finishBoardSide(projectKey, shotKey, taskId, side)
        .catch(err => this.app.logger.error('[cartoon] frame side %s', err.message))
        .finally(() => locks.delete(key));
    });
    return { started: true, task_id: taskId };
  }

  async finishBoardSide(projectId, shotId, taskId, side) {
    const task = await this.ctx.model.Task.findByPk(taskId);
    if (!task) return;
    const settled = await this.waitBoardTask(task, null);
    if (settled?.status !== 'success') return;
    await this.keepBoardFrame(projectId, shotId, settled.id, side);
  }

  async keepBoardFrame(projectId, shotId, taskId, side) {
    const rows = await this.ctx.model.Output.findAll({
      where: { task_id: taskId },
      order: [[ 'id', 'DESC' ]],
    });
    const output = rows.find(row => row.media_kind !== 'video' && row.file_path);
    if (!output) return;
    await this.saveManualFrame(projectId, shotId, {
      output_id: output.id,
      target: side === 'end' ? 'board-end' : 'board-start',
    });
  }

  async saveManualFrame(projectId, shotId, payload) {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    const allowed = new Set([ 'start', 'end', 'board-start', 'board-end' ]);
    let target = allowed.has(payload?.target) ? payload.target : 'start';
    const outputId = Number(payload?.output_id) || 0;
    let bytes = null;
    if (payload?.source === 'carry') {
      const carried = await this.carryStartFile(shot);
      if (!carried) this.ctx.throw(400, '没有上镜尾帧');
      bytes = await fs.promises.readFile(carried);
      target = 'board-start';
    } else if (outputId) {
      const output = await this.ctx.model.Output.findByPk(outputId);
      const task = output ? await this.ctx.model.Task.findByPk(output.task_id) : null;
      if (!output?.file_path || !task || String(task.project_id) !== String(projectId) || String(task.shot_id) !== String(shot.id)) {
        this.ctx.throw(404, '生成图不存在');
      }
      if (output.media_kind === 'video') this.ctx.throw(400, '视频不能当作首尾帧');
      const source = resolveInside(outputRoot(this.app), output.file_path);
      if (!source || !fs.existsSync(source)) this.ctx.throw(404, '生成图不在磁盘上');
      bytes = await fs.promises.readFile(source);
    } else {
      const decoded = decodeAssetImage({ data_base64: payload?.data_base64 || payload?.data || '', filename: 'manual.png' });
      bytes = decoded.bytes;
    }
    if (!bytes?.length) this.ctx.throw(400, '没有图片');
    const names = {
      start: 'manual.png',
      end: 'end.png',
      'board-start': 'board-start.png',
      'board-end': 'board-end.png',
    };
    const relative = `frames/${projectId}/${shot.id}/${names[target]}`;
    const absolute = resolveInside(outputRoot(this.app), relative);
    if (!absolute) this.ctx.throw(400, '帧路径无效');
    await fs.promises.mkdir(path.dirname(absolute), { recursive: true });
    await fs.promises.writeFile(absolute, bytes);
    const mirror = payload?.also_board === true && (target === 'start' || target === 'end')
      ? (target === 'end' ? 'board-end' : 'board-start')
      : '';
    let boardPath = '';
    if (mirror) {
      boardPath = `frames/${projectId}/${shot.id}/${names[mirror]}`;
      const boardAbsolute = resolveInside(outputRoot(this.app), boardPath);
      if (!boardAbsolute) this.ctx.throw(400, '帧路径无效');
      await fs.promises.writeFile(boardAbsolute, bytes);
    }
    if (target === 'start') await shot.update({ manual_frame_path: relative });
    if (target === 'end') return { end_frame_path: relative, board_path: boardPath };
    if (target === 'start') return { manual_frame_path: relative, board_path: boardPath };
    return { path: relative, target };
  }

  async clearBoardFrame(projectId, shotId, which) {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    const drop = async relative => {
      if (!relative) return;
      const absolute = resolveInside(outputRoot(this.app), relative);
      if (absolute && fs.existsSync(absolute)) await fs.promises.unlink(absolute);
    };
    if (which === 'end') {
      await drop(`frames/${projectId}/${shot.id}/end.png`);
      return { removed: true, target: which, end_path: '' };
    }
    if (which === 'manual') {
      await drop(shot.manual_frame_path);
      await shot.update({ manual_frame_path: '' });
      return { removed: true, target: which, start_path: shot.first_frame_path || '' };
    }
    if (which === 'auto') {
      await drop(shot.first_frame_path);
      await shot.update({ first_frame_path: '' });
      return { removed: true, target: which, start_path: '' };
    }
    const names = { 'board-start': 'board-start.png', 'board-end': 'board-end.png' };
    if (!names[which]) this.ctx.throw(400, '只能删除首帧或尾帧');
    await drop(`frames/${projectId}/${shot.id}/${names[which]}`);
    return { removed: true, target: which };
  }

  async previousSceneShot(shot) {
    const key = sceneKeyOf(shot);
    if (!key) return null;
    const { Op } = require('sequelize');
    const prev = await this.ctx.model.Shot.findOne({
      where: {
        project_id: shot.project_id,
        import_id: shot.import_id || null,
        ...neighborWhere(Op, shot, 'before'),
      },
      order: neighborOrder('before'),
    });
    if (!prev || sceneKeyOf(prev) !== key) return null;
    return prev;
  }

  async sendFrame(projectId, shotId, which) {
    const shot = await this.ctx.model.Shot.findByPk(shotId);
    if (!shot || String(shot.project_id) !== String(projectId)) this.ctx.throw(404, '分镜不存在');
    const column = which === 'manual' ? 'manual_frame_path' : 'first_frame_path';
    const carry = /^carry-(\d+)$/.exec(String(which || ''));
    let relative = '';
    if (carry) {
      const index = Number(carry[1]);
      const prev = await this.previousSceneShot(shot);
      if (!prev) this.ctx.throw(404, '帧不存在');
      const relatives = [
        `frames/${projectId}/${prev.id}/b${index}-end.png`,
        `frames/${projectId}/${prev.id}/b${index}-last.png`,
      ];
      relative = relatives.find(item => {
        const absolute = resolveInside(outputRoot(this.app), item);
        return absolute && fs.existsSync(absolute);
      }) || '';
    } else if (which === 'end') relative = `frames/${projectId}/${shot.id}/end.png`;
    else if (which === 'board-start') relative = `frames/${projectId}/${shot.id}/board-start.png`;
    else if (which === 'board-end') relative = `frames/${projectId}/${shot.id}/board-end.png`;
    else if (which === 'manual' || which === 'auto') relative = shot[column];
    else this.ctx.throw(404, '帧不存在');
    if (!relative) this.ctx.throw(404, '帧不存在');
    const root = outputRoot(this.app);
    const absolute = resolveInside(root, relative);
    if (!absolute || !fs.existsSync(absolute)) this.ctx.throw(404, '帧文件不在磁盘上');
    this.ctx.type = 'png';
    this.ctx.body = fs.createReadStream(absolute);
  }

  async alignPromptDurations(shots, promptByShot) {
    const pending = [];
    (shots || []).forEach(shot => {
      const covered = promptCoveredMs(promptByShot.get(shot.id)?.positive_zh);
      const proposed = covered ? covered / 1000 : (Number(shot.duration_ms) > 0 ? Number(shot.duration_ms) / 1000 : 10);
      const next = fitDurationSec(proposed, shot.dialogue, proposed, durationLimitsOf(shot)) * 1000;
      if (!next || Number(shot.duration_ms) === next) return;
      pending.push(shot.update({ duration_ms: next }).then(() => {
        shot.duration_ms = next;
      }));
    });
    if (pending.length) await Promise.all(pending);
  }

  async promptTraces(id) {
    const shot = await this.ctx.model.Shot.findByPk(id);
    if (!shot) this.ctx.throw(404, '分镜不存在');
    const rows = await this.ctx.model.PromptTrace.findAll({
      where: { shot_id: shot.id },
      order: [[ 'step', 'ASC' ], [ 'id', 'ASC' ]],
    });
    const project = await this.ctx.model.Project.findByPk(shot.project_id);
    return {
      av_mode: Boolean(project?.av_mode),
      list: rows.map(row => ({
        id: row.id,
        part: row.part,
        step: row.step,
        title: row.title,
        status: row.status === 'error' || row.status === 'skip' ? row.status : 'ok',
        skill: row.skill,
        input_text: row.input_text,
        output_text: row.output_text,
        elapsed_ms: Number(row.elapsed_ms) || 0,
        error_json: row.error_json || '',
      })),
    };
  }

  traceReason(raw) {
    const text = String(raw || '').trim();
    if (!text) return '失败';
    try {
      const parsed = JSON.parse(text);
      const message = parsed?.message || parsed?.reply || parsed?.error || '';
      return String(message || text).slice(0, 800);
    } catch {
      return text.slice(0, 800);
    }
  }

  async promptFailures(projectId, importId) {
    const chapter = await this.ctx.model.Import.findOne({
      where: { id: importId, project_id: projectId },
    });
    if (!chapter || chapter.deleted_at) this.ctx.throw(404, '章节快照不存在');
    const shots = await this.ctx.model.Shot.findAll({
      where: { project_id: projectId, import_id: chapter.id },
      order: listOrder(),
    });
    if (!shots.length) return [];
    const traces = await this.ctx.model.PromptTrace.findAll({
      where: { shot_id: shots.map(row => row.id) },
      order: [[ 'id', 'DESC' ]],
    });
    const prompts = await this.ctx.model.Prompt.findAll({
      where: { shot_id: shots.map(row => row.id) },
    });
    const promptByShot = new Map(prompts.map(row => [ Number(row.shot_id), row ]));
    const ready = row => Boolean(
      String(row?.positive_zh || '').trim()
      && String(row?.frame_start_zh || '').trim()
      && String(row?.frame_end_zh || '').trim(),
    );
    const grouped = new Map();
    traces.forEach(row => {
      const id = Number(row.shot_id);
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id).push(row);
    });
    return shots.filter(shot => !ready(promptByShot.get(Number(shot.id)))).map(shot => {
      const list = grouped.get(Number(shot.id)) || [];
      const row = list.find(item => String(item.error_json || '').trim() && item.status !== 'ok')
        || list.find(item => String(item.error_json || '').trim())
        || list[0];
      return {
        shot_id: shot.id,
        shot_code: shot.shot_code || String(shot.id),
        title: row?.title || '',
        reason: row ? this.traceReason(row.error_json) : '没有写回视频提示词或首尾帧提示词',
      };
    });
  }

  async workflowColumns(payload, shot) {
    const next = {
      workflow_id: shot.workflow_id || null,
      image_workflow_id: shot.image_workflow_id || null,
    };
    let wroteImage = false;
    const take = async (raw, kind) => {
      if (raw == null || raw === '') return;
      const id = Number(raw);
      if (!Number.isInteger(id) || id <= 0) {
        if (kind === 'image') next.image_workflow_id = null;
        else next.workflow_id = null;
        return;
      }
      const chosen = await this.ctx.service.generate.choiceById(id);
      if (kind === 'image' || chosen.media === 'image') {
        if (chosen.media !== 'image') this.ctx.throw(400, '请选择生图工作流');
        next.image_workflow_id = id;
        wroteImage = true;
        return;
      }
      if (chosen.media !== 'video') this.ctx.throw(400, '请选择生视频工作流');
      next.workflow_id = id;
    };
    if (Object.prototype.hasOwnProperty.call(payload, 'image_workflow_id')) {
      await take(payload.image_workflow_id, 'image');
    }
    if (Object.prototype.hasOwnProperty.call(payload, 'workflow_id')) {
      await take(payload.workflow_id, 'video');
    }
    if (wroteImage && next.workflow_id) {
      const rows = await this.ctx.service.generate.choices();
      const current = rows.find(item => item.id === Number(next.workflow_id));
      if (current?.media === 'image') next.workflow_id = null;
    }
    return next;
  }

  async setShotDisabled(id, payload) {
    const shot = await this.ctx.model.Shot.findByPk(id);
    if (!shot) this.ctx.throw(404, '镜头不存在');
    const raw = payload.disabled;
    const disabled = raw === true || raw === 1 || raw === '1' || raw === 'true';
    const enabled = raw === false || raw === 0 || raw === '0' || raw === 'false';
    if (!disabled && !enabled) this.ctx.throw(400, '需要说明停用还是启用');
    await shot.update({ disabled });
    return { id: Number(shot.id), shot_code: shot.shot_code || '', disabled: Boolean(shot.disabled) };
  }

  async updateShot(id, payload) {
    const shot = await this.ctx.model.Shot.findByPk(id);
    if (!shot) this.ctx.throw(404, '分镜不存在');
    const before = shot.toJSON();
    let durationMs = shot.duration_ms;
    if (payload.duration_sec != null) {
      const sec = Number(payload.duration_sec);
      if (Number.isFinite(sec) && sec > 0) durationMs = Math.round(sec * 1000);
    } else if (payload.duration_ms != null) {
      const ms = Number(payload.duration_ms);
      if (Number.isFinite(ms) && ms > 0) durationMs = Math.round(ms);
    }
    if (payload.positive_zh != null) {
      const covered = promptCoveredMs(payload.positive_zh);
      if (covered) {
        const dialogue = payload.dialogue != null ? payload.dialogue : shot.dialogue;
        durationMs = fitDurationSec(covered / 1000, dialogue, durationMs / 1000, durationLimitsOf(shot, payload)) * 1000;
      }
    }
    const nextShotSize = payload.shot_sizes != null || payload.shot_size != null
      ? assertShotSizes(payload.shot_sizes != null ? payload.shot_sizes : payload.shot_size)
      : shot.shot_size;
    const nextCamera = payload.camera_moves != null || payload.camera_move != null
      ? assertCameraMoves(payload.camera_moves != null ? payload.camera_moves : payload.camera_move)
      : shot.camera_move;
    const workflowPatch = await this.workflowColumns(payload, shot);
    const nextWorkflow = workflowPatch.workflow_id;
    const nextImageWorkflow = workflowPatch.image_workflow_id;
    let dialogueLines;
    if (Array.isArray(payload.dialogue_lines)) {
      dialogueLines = payload.dialogue_lines.map(item => ({
        speaker: String(item?.speaker || '').trim().slice(0, 40),
        text: String(item?.text || '').trim().slice(0, 2000),
        voice_key: String(item?.voice_key || '').trim().slice(0, 80),
      })).filter(item => item.text);
    }
    const nextDialogue = dialogueLines
      ? dialogueLines.map(item => this.spokenLine(item)).join('\n')
      : (payload.dialogue ?? shot.dialogue);
    const overridePayload = dialogueLines ? { ...payload, dialogue: nextDialogue } : payload;
    const next = {
      shot_size: nextShotSize,
      camera_move: nextCamera,
      description: payload.description ?? shot.description,
      sort_order: payload.sort_order ?? shot.sort_order,
      dialogue: nextDialogue,
      duration_ms: durationMs,
      workflow_id: nextWorkflow,
      image_workflow_id: nextImageWorkflow,
      overridden_fields: withOverride(shot, {
        ...overridePayload,
        shot_size: nextShotSize,
      }),
    };
    if (payload.stage_notes && typeof payload.stage_notes === 'object') {
      next.stage_notes = {
        characters: cleanNoteMap(payload.stage_notes.characters),
        places: cleanNoteMap(payload.stage_notes.places),
      };
    }
    if (payload.frame_form && typeof payload.frame_form === 'object') {
      next.frame_form = cleanFrameForm(payload.frame_form);
    }
    if (dialogueLines) next.dialogue_lines = dialogueLines;
    await shot.update(next);
    if (dialogueLines) await this.syncLineCues(shot, dialogueLines);
    if (payload.positive_zh != null || payload.negative_zh != null || payload.frame_start_zh != null || payload.frame_end_zh != null) {
      const existing = await this.ctx.model.Prompt.findOne({ where: { shot_id: shot.id } });
      const fields = {
        positive_zh: payload.positive_zh ?? existing?.positive_zh ?? '',
        frame_start_zh: payload.frame_start_zh ?? existing?.frame_start_zh ?? '',
        frame_end_zh: payload.frame_end_zh ?? existing?.frame_end_zh ?? '',
        negative_zh: payload.negative_zh ?? existing?.negative_zh ?? '',
      };
      const selectedModel = String(this.ctx.state?.llmSession?.llm_profile || '').trim().slice(0, 80);
      if (selectedModel) {
        [
          [ 'positive_zh', 'positive_model' ],
          [ 'frame_start_zh', 'frame_start_model' ],
          [ 'frame_end_zh', 'frame_end_model' ],
        ].forEach(([ textKey, modelKey ]) => {
          if (payload[textKey] == null) return;
          const before = String(existing?.[textKey] || '').trim();
          const after = String(payload[textKey] || '').trim();
          if (!existing || before !== after) fields[modelKey] = selectedModel;
        });
      }
      if (existing) await existing.update(fields);
      else await this.ctx.model.Prompt.create({ shot_id: shot.id, ...fields });
    }
    const changed = [ 'description', 'shot_size', 'camera_move', 'dialogue' ].some(key => {
      if (key === 'shot_size') {
        return nextShotSize != null && String(nextShotSize) !== String(before.shot_size ?? '');
      }
      return payload[key] != null && String(payload[key]) !== String(before[key] ?? '');
    });
    if (changed || payload.positive_zh != null || payload.negative_zh != null || payload.frame_start_zh != null || payload.frame_end_zh != null) await this.markRevised(shot.id);
    return shot;
  }

  async removeShot(id) {
    const shot = await this.ctx.model.Shot.findByPk(id);
    if (!shot) this.ctx.throw(404, '镜头不存在');
    await this.destroyShotsByIds([ shot.id ]);
    return { id: Number(id) };
  }

  async ensureShotCodes(projectId) {
    try {
      const rows = await this.ctx.model.Shot.findAll({
        where: { project_id: projectId },
        order: [[ 'sort_order', 'ASC' ], [ 'id', 'ASC' ]],
      });
      let cursor = await this.maxShotCodeNum(projectId);
      for (const row of rows) {
        if (row.shot_code) continue;
        cursor += 1;
        await row.update({ shot_code: `S${String(cursor).padStart(6, '0')}` });
      }
    } catch (err) {
      this.ctx.logger.warn('[cartoon] ensureShotCodes %s', err.message);
    }
  }

  async savePanel(projectId, payload) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const type = contentType(project.content_type);
    if (!type?.panel?.length) this.ctx.throw(400, '这个类型没有面板');
    const stored = normalizePanel(type, payload);
    const fields = { payload: JSON.stringify(stored) };
    for (const key of LEGACY_KEYS) {
      if (Object.prototype.hasOwnProperty.call(stored, key)) fields[key] = stored[key];
    }
    const row = await this.ctx.model.TypePanel.findOne({ where: { project_id: project.id } });
    if (row) await row.update(fields);
    else await this.ctx.model.TypePanel.create({ project_id: project.id, ...fields });
    return this.panelOf(project.id);
  }

  async panelOf(projectId) {
    const project = await this.ctx.model.Project.findByPk(projectId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const type = contentType(project.content_type);
    const row = await this.ctx.model.TypePanel.findOne({ where: { project_id: project.id } });
    return {
      content_type: project.content_type,
      label: type?.label || '',
      ready: await this.panelReady(project),
      fields: panelFields(type, row),
      panel: row,
    };
  }

  async panelReady(projectOrId) {
    const project = projectOrId && projectOrId.content_type
      ? projectOrId
      : await this.ctx.model.Project.findByPk(projectOrId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const type = contentType(project.content_type);
    if (!type?.panel?.length) return true;
    const row = await this.ctx.model.TypePanel.findOne({ where: { project_id: project.id } });
    return fieldsReady(type, row);
  }

  async missingPanelLabels(projectOrId) {
    const project = projectOrId && projectOrId.content_type
      ? projectOrId
      : await this.ctx.model.Project.findByPk(projectOrId);
    if (!project) this.ctx.throw(404, '项目不存在');
    const type = contentType(project.content_type);
    if (!type?.panel?.length) return [];
    const row = await this.ctx.model.TypePanel.findOne({ where: { project_id: project.id } });
    return panelFields(type, row).filter(field => !field.optional && !field.value).map(field => field.label);
  }
}

module.exports = ProjectService;
