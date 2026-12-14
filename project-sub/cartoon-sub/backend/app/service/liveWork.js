'use strict';

const Service = require('egg').Service;
const { listAll, cancelOne, cancelAll: cancelRuns } = require('../lib/activeRuns');

const OPEN = [ 'pending', 'queued', 'running', 'saving' ];
const VIDEO_KINDS = new Set([ 'video', 'i2v', 't2v', 'refmod' ]);

// 名称和停止入口绑在一起。枚举管理里是画风、景别这类可以改的选项，这里不放进去。
const STEP_LABEL = {
  script: '生成剧本',
  profiles: '资产描述',
  assets: '资产生图',
  storyboard: '拆分镜头',
  prompts: '生成提示词',
  workflow: '确认工作流',
  video: '生成视频',
};
const TEXT_STEPS = new Set([ '生成剧本', '资产描述', '拆分镜头', '生成提示词' ]);
const SCOPE_TASK = {
  all: '全流程',
  full: '全流程',
  profiles: '资产描述',
  assets: '设定图',
  'assets-reset': '设定图',
  'snapshot-batch': '批量生成',
  'snapshot-video': '批量视频',
};

const NODE_CATEGORY = {
  script: [ 'script', '剧本' ],
  profiles: [ 'profiles', '资产描述' ],
  assets: [ 'image', '设定图' ],
  storyboard: [ 'storyboard', '拆分镜头' ],
  prompts: [ 'prompts', '提示词' ],
  workflow: [ 'workflow', '工作流' ],
  video: [ 'video', '视频' ],
  submit: [ 'video', '视频' ],
};

function readJson(text, fallback) {
  try {
    const value = JSON.parse(text || '');
    return value == null ? fallback : value;
  } catch {
    return fallback;
  }
}

function iso(value) {
  const time = value instanceof Date
    ? value.getTime()
    : (typeof value === 'number' ? value : Date.parse(value || ''));
  if (!Number.isFinite(time) || time <= 0) return '';
  return new Date(time).toISOString();
}

function taskStarted(task) {
  const brief = readJson(task?.generation_brief, {});
  return iso(brief.started_at) || iso(task?.created_at);
}

function taskWaiting(task) {
  return !task || task.status === 'queued' || task.status === 'pending';
}

// 一条卡片里可能叠着多条任务。开始时刻取最早的那条，已执行只算当前正在跑的那条。
function noteClock(group, started, status) {
  if (!started) return;
  if (!group.flow_started_at || started < group.flow_started_at) group.flow_started_at = started;
  if (status === 'running' && (!group.current_started_at || started > group.current_started_at)) {
    group.current_started_at = started;
  }
  if (!group.started_at || started > group.started_at) group.started_at = started;
}

function finishClock(group) {
  if (group.current_started_at) group.started_at = group.current_started_at;
  delete group.current_started_at;
  return group;
}
function taskWork(task) {
  const brief = readJson(task?.generation_brief, {});
  if (brief.part === 'start') return '首帧';
  if (brief.part === 'end') return '尾帧';
  if (VIDEO_KINDS.has(task?.kind)) return '生视频';
  if (task?.kind === 'image') return '生图';
  return '生成';
}

function pairOf(text) {
  const hit = String(text || '').match(/[（(]\s*(\d+)\s*\/\s*(\d+)\s*[）)]/);
  if (!hit) return null;
  return { done: Number(hit[1]) || 0, total: Number(hit[2]) || 0 };
}

function ownedByFlow(chainId) {
  return /^(full|job):/.test(String(chainId || ''));
}

class LiveWorkService extends Service {
  async list() {
    const { Op } = this.app.Sequelize;
    const runs = await this.ctx.model.FullRun.findAll({
      where: { status: 'running', scope: { [Op.ne]: 'note' } },
      order: [[ 'id', 'ASC' ]],
    });
    const jobs = await this.ctx.model.AutoJob.findAll({
      where: { status: 'running' },
      order: [[ 'id', 'ASC' ]],
    });
    const jobIds = jobs.map(job => job.id);
    const jobItems = jobIds.length
      ? await this.ctx.model.AutoJobItem.findAll({
        where: { job_id: jobIds },
        attributes: [ 'job_id', 'task_id' ],
      })
      : [];
    const takes = await this.openDirectorTakes();
    const captions = await this.ctx.model.CaptionCard.findAll({
      where: { status: [ 'running', 'queued' ] },
      order: [[ 'id', 'ASC' ]],
    });
    const tasks = await this.ctx.model.Task.findAll({
      where: { status: OPEN },
      order: [[ 'id', 'ASC' ]],
    });
    const covered = new Set();
    for (const run of runs) {
      for (const id of readJson(run.task_ids, [])) {
        const num = Number(id);
        if (num) covered.add(num);
      }
    }
    for (const item of jobItems) {
      const num = Number(item.task_id);
      if (num) covered.add(num);
    }
    for (const take of takes) {
      const num = Number(take.task_id);
      if (num) covered.add(num);
    }
    const boardTaskIds = new Set();
    for (const job of this.app.frameBoardJobs?.values() || []) {
      for (const id of job.taskIds || []) boardTaskIds.add(Number(id));
    }
    const openShots = new Set(tasks.map(task => `${task.project_id}:${task.shot_id || 0}`));
    const taskById = new Map(tasks.map(task => [ Number(task.id), task ]));
    const itemsByJob = new Map();
    for (const item of jobItems) {
      const list = itemsByJob.get(Number(item.job_id)) || [];
      list.push(item);
      itemsByJob.set(Number(item.job_id), list);
    }
    const items = [];
    for (const run of runs) items.push(this.runCard(run));
    for (const job of jobs) items.push(this.jobCard(job, taskById, itemsByJob.get(Number(job.id)) || []));
    items.push(...this.claimCards(listAll(this.app), openShots));
    items.push(...this.directorCards(takes, taskById));
    await this.stampDirectorClocks(items, takes, taskById);
    items.push(...this.captionCards(captions));
    items.push(...this.taskCards(tasks.filter(task => (
      !task.take_id && !covered.has(Number(task.id)) && !boardTaskIds.has(Number(task.id))
    ))));
    await this.attachSnapshots(items);
    const names = await this.namesOf(items.map(item => item.project_id));
    for (const item of items) {
      item.project_name = names.get(Number(item.project_id)) || (item.project_id ? `项目 ${item.project_id}` : '未归属项目');
    }
    items.sort((a, b) => String(a.started_at).localeCompare(String(b.started_at)));
    return { items };
  }

  async stop(body = {}) {
    const type = String(body.type || '');
    const projectId = Number(body.project_id);
    if (type === 'run') {
      if (!projectId || !body.target_id) this.ctx.throw(400, '没有这条任务');
      await this.ctx.service.fullAuto.stop(projectId, body.target_id);
      return { stopped: 1 };
    }
    if (type === 'job') {
      if (!projectId || !body.target_id) this.ctx.throw(400, '没有这条任务');
      const stopped = await this.ctx.service.autoJob.halt(projectId, { jobId: body.target_id });
      return { stopped };
    }
    if (type === 'claims') {
      if (!projectId) this.ctx.throw(400, '没有这条任务');
      let stopped = 0;
      for (const row of body.targets || []) {
        stopped += cancelOne(this.app, projectId, row.kind, row.target_id);
      }
      return { stopped };
    }
    if (type === 'tasks') return { stopped: await this.stopTasks(body.task_ids) };
    if (type === 'caption') {
      if (!projectId) this.ctx.throw(400, '没有这条任务');
      await this.ctx.service.caption.stop(projectId);
      return { stopped: 1 };
    }
    if (type === 'director') {
      if (!body.target_id) this.ctx.throw(400, '没有这条任务');
      await this.ctx.service.director.stop(body.target_id);
      return { stopped: 1 };
    }
    this.ctx.throw(400, '没有这条任务');
  }

  async stopAll() {
    const { Op } = this.app.Sequelize;
    const [ runs, jobs, tasks, takes, captions ] = await Promise.all([
      this.ctx.model.FullRun.findAll({
        where: { status: 'running' },
        attributes: [ 'project_id' ],
      }),
      this.ctx.model.AutoJob.findAll({
        where: { status: 'running' },
        attributes: [ 'project_id' ],
      }),
      this.ctx.model.Task.findAll({
        where: { status: OPEN },
        attributes: [ 'project_id' ],
      }),
      this.ctx.model.DirectorTake.findAll({
        where: { status: OPEN },
        attributes: [ 'project_id' ],
      }),
      this.ctx.model.CaptionCard.findAll({
        where: { status: [ 'running', 'queued' ] },
        attributes: [ 'project_id' ],
      }),
    ]);
    const projectIds = new Set();
    for (const row of [ ...runs, ...jobs, ...tasks, ...takes, ...captions ]) {
      const id = Number(row.project_id);
      if (id) projectIds.add(id);
    }
    for (const row of listAll(this.app)) {
      const id = Number(row.project_id);
      if (id) projectIds.add(id);
    }
    let stopped = 0;
    await this.ctx.service.localQueue.cancelAll();
    for (const projectId of projectIds) {
      const result = await this.ctx.service.generate.stopProject(projectId).catch(err => {
        this.ctx.logger.warn('[cartoon] stop project %s %s', projectId, err.message);
        return { stopped: 0 };
      });
      stopped += Number(result?.stopped) || 0;
    }
    await this.ctx.service.localQueue.cancelAll();
    stopped += cancelRuns(this.app);
    const [ openTasks, openRuns, openJobs ] = await Promise.all([
      this.ctx.model.Task.count({ where: { status: OPEN } }),
      this.ctx.model.FullRun.count({ where: { status: 'running', scope: { [Op.ne]: 'note' } } }),
      this.ctx.model.AutoJob.count({ where: { status: 'running' } }),
    ]);
    const memory = openTasks || openRuns || openJobs
      ? { comfy: 'skipped', ollama: 'skipped' }
      : await this.ctx.service.generate.releaseLocalMemory();
    return { stopped, memory };
  }

  async detail(key) {
    const wanted = String(key || '');
    if (!wanted) this.ctx.throw(400, '没有这条任务');
    const listed = await this.list();
    const item = (listed.items || []).find(row => row.key === wanted);
    if (!item) this.ctx.throw(404, '这条任务已经不在执行');
    const body = await this.describe(item);
    body.project_name = item.project_name;
    body.category_label = item.category_label;
    body.flow_started_at = item.waiting ? '' : (item.flow_started_at || '');
    body.waiting = Boolean(item.waiting);
    body.done = item.done;
    body.total = item.total;
    body.shots = Array.isArray(body.shots) ? body.shots : [];
    return body;
  }

  async describe(item) {
    const stop = item.stop || {};
    if (stop.type === 'run') return this.describeRun(stop.target_id);
    if (stop.type === 'job') return this.describeJob(stop.target_id);
    if (stop.type === 'director') return this.describeDirector(stop.target_id);
    if (stop.type === 'caption') return this.describeCaption(stop.project_id);
    if (stop.type === 'claims') return this.describeClaims(item);
    if (stop.type === 'tasks') return this.describeTasks(stop.task_ids, item.category_label);
    return { task_label: item.category_label, chapters: [], functions: [ item.category_label ], workflows: [] };
  }

  async describeRun(runId) {
    const run = await this.ctx.model.FullRun.findByPk(runId);
    if (!run) this.ctx.throw(404, '这条任务已经不在执行');
    const nodes = readJson(run.nodes, {});
    const plan = nodes._plan || {};
    const importIds = (Array.isArray(plan.import_ids) ? plan.import_ids : [ run.import_id ])
      .map(id => Number(id))
      .filter(id => id > 0);
    const steps = Array.isArray(plan.steps) && plan.steps.length
      ? plan.steps.map(key => STEP_LABEL[key] || key)
      : this.scopeFunctions(run.scope);
    const workflows = [];
    const snapshot = run.scope === 'snapshot-batch' || run.scope === 'snapshot-video';
    this.pushNamed(workflows, '设定图', run.asset_workflow_name, run.asset_width, run.asset_height);
    this.pushNamed(
      workflows,
      '首尾帧',
      run.frame_workflow_name,
      snapshot ? 0 : run.frame_width,
      snapshot ? 0 : run.frame_height,
    );
    this.pushNamed(
      workflows,
      '视频',
      run.video_workflow_name,
      snapshot ? run.frame_width : 0,
      snapshot ? run.frame_height : 0,
    );
    if (steps.includes('生成视频') && !String(run.video_workflow_name || '').trim()) {
      workflows.push(...await this.shotWorkflows(importIds, 'video'));
    }
    if (steps.some(label => TEXT_STEPS.has(label))) {
      workflows.push({ role: '语言模型', name: String(run.llm_profile || '').trim() || '当前项目的语言模型' });
    }
    const openIds = readJson(run.task_ids, []).map(id => Number(id)).filter(id => id > 0);
    const openTasks = openIds.length
      ? await this.ctx.model.Task.findAll({
        where: { id: openIds, status: OPEN },
        attributes: [ 'shot_id', 'kind', 'generation_brief' ],
      })
      : [];
    const pairs = openTasks.map(task => ({ id: task.shot_id, label: taskWork(task) }));
    for (const row of listAll(this.app)) {
      if (String(row.chain_id) !== `full:${run.id}`) continue;
      if (!/prompt/.test(String(row.kind || ''))) continue;
      pairs.push({ id: row.target_id, label: '写提示词' });
    }
    return {
      task_label: SCOPE_TASK[run.scope] || SCOPE_TASK[run.run_kind] || '全流程',
      chapters: await this.chapterRows(importIds, run.import_id),
      functions: steps,
      workflows,
      shots: await this.focusLines(pairs),
    };
  }

  scopeFunctions(scope) {
    if (scope === 'profiles') return [ '资产描述' ];
    if (scope === 'assets' || scope === 'assets-reset') return [ '资产生图' ];
    if (scope === 'snapshot-batch' || scope === 'snapshot-video') return [];
    return [ '生成剧本', '资产描述', '资产生图', '拆分镜头', '生成提示词', '生成视频' ];
  }

  async describeJob(jobId) {
    const job = await this.ctx.model.AutoJob.findByPk(jobId);
    if (!job) this.ctx.throw(404, '这条任务已经不在执行');
    const automatic = (job.source || 'video') === 'all';
    const functions = automatic ? [ '全自动执行', '生成视频' ] : [ '自动生成视频' ];
    const importIds = Number(job.import_id) ? [ Number(job.import_id) ] : [];
    const names = await this.workflowNames([ job.video_workflow_id, job.frame_workflow_id, job.asset_workflow_id ]);
    const workflows = [];
    this.pushId(workflows, '视频', job.video_workflow_id, names);
    this.pushId(workflows, '首尾帧', job.frame_workflow_id, names);
    this.pushId(workflows, '设定图', job.asset_workflow_id, names);
    if (!Number(job.video_workflow_id)) workflows.push(...await this.shotWorkflows(importIds, 'video'));
    if (automatic) workflows.push({ role: '语言模型', name: String(job.llm_profile || '').trim() || '当前项目的语言模型' });
    const items = await this.ctx.model.AutoJobItem.findAll({
      where: { job_id: job.id, status: 'running' },
      attributes: [ 'shot_id' ],
    });
    const pairs = items.map(item => ({ id: item.shot_id, label: '生成视频' }));
    for (const row of listAll(this.app)) {
      if (String(row.chain_id) !== `job:${job.id}`) continue;
      if (!/prompt/.test(String(row.kind || ''))) continue;
      pairs.push({ id: row.target_id, label: '写提示词' });
    }
    return {
      task_label: automatic ? '全自动执行' : '自动生成视频',
      chapters: await this.chapterRows(importIds, job.import_id),
      functions,
      workflows,
      shots: await this.focusLines(pairs),
    };
  }

  async openDirectorTakes() {
    const takes = await this.ctx.model.DirectorTake.findAll({
      where: { status: OPEN },
      order: [[ 'id', 'ASC' ]],
    });
    const ids = takes.map(take => Number(take.task_id)).filter(id => id > 0);
    const linked = ids.length
      ? await this.ctx.model.Task.findAll({ where: { id: ids }, attributes: [ 'id', 'status' ] })
      : [];
    const statusOf = new Map(linked.map(task => [ Number(task.id), task.status ]));
    const open = [];
    for (const take of takes) {
      const status = statusOf.get(Number(take.task_id));
      if (status && !OPEN.includes(status)) {
        await take.update({ status: status === 'cancelled' ? 'stopped' : status });
        continue;
      }
      open.push(take);
    }
    return open;
  }

  async describeDirector(takeId) {
    const take = await this.ctx.model.DirectorTake.findByPk(takeId);
    if (!take) this.ctx.throw(404, '这条任务已经不在执行');
    const names = await this.workflowNames([ take.precheck_workflow_id ]);
    const workflows = [];
    this.pushId(workflows, '导演台', take.precheck_workflow_id, names);
    const mode = take.task_type === 't2v' ? '文生视频' : (take.task_type === 'v2v' || take.task_type === 'rv2v' ? '视频改写' : '图生视频');
    const task = take.task_id
      ? await this.ctx.model.Task.findByPk(take.task_id, { attributes: [ 'id', 'status', 'prompt_id' ] })
      : null;
    const stage = await this.directorStage(task);
    return {
      task_label: '导演台',
      chapters: await this.chapterRows(take.import_id ? [ take.import_id ] : [], take.import_id),
      functions: [ '导演台', mode ],
      workflows,
      shots: [],
      current_stage: stage.current,
      stages: stage.stages,
    };
  }

  async directorStage(task) {
    if (!task) return { current: '还没有提交到采样', stages: [] };
    if (task.status === 'saving') return { current: '各段已经生成，正在保存成片', stages: [] };
    if (task.status === 'success') return { current: '视频已生成并保存', stages: [] };
    if (task.status === 'failed') return { current: '生成失败', stages: [] };
    if (task.status === 'cancelled') return { current: '已停止', stages: [] };
    if (task.status === 'queued' || task.status === 'pending' || !task.prompt_id) return { current: '待开始', stages: [] };
    const live = await this.ctx.service.generate.liveProgress([ task.prompt_id ]).catch(() => ({}));
    return this.directorStages(live[task.prompt_id] || {});
  }

  directorStages(view) {
    const labels = {
      UNETLoader: '加载视频模型',
      CLIPLoader: '加载文本模型',
      VAELoader: '加载解码器',
      MiniMaxH3DirectorFaceRefine: '准备小脸修复',
      MiniMaxH3Director: '生成各段视频',
      CreateVideo: '合成画面和声音',
      SaveVideo: '保存成片',
    };
    const done = new Set((view.done_nodes || []).map(id => String(id)));
    const currentId = String(view.node || '');
    let vae = 0;
    const stages = (view.graph_nodes || []).map(node => {
      let label = labels[node.class_type] || node.class_type || `节点 ${node.id}`;
      if (node.class_type === 'VAELoader') {
        label = vae === 0 ? '加载视频解码器' : '加载音频解码器';
        vae += 1;
      }
      const id = String(node.id);
      let state = '等待';
      if (done.has(id)) state = '已完成';
      else if (currentId && currentId === id) state = '进行中';
      const detail = node.class_type === 'MiniMaxH3Director' ? this.directorPhaseText(view.director, state) : '';
      return { id, label, state, detail };
    });
    const running = stages.find(item => item.state === '进行中');
    let current = '';
    if (running) current = running.detail ? `${running.label}：${running.detail}` : `正在${running.label}`;
    else if (view.director) current = this.directorPhaseText(view.director, '进行中');
    else if (view.phase === 'queued') current = view.queue_ahead > 0 ? `排队，前面还有 ${view.queue_ahead} 个` : '排队中';
    else if (view.phase === 'error') current = view.error || '执行失败';
    else if (view.phase === 'running') current = '正在执行，还没有收到当前节点';
    if (!current && stages.length && stages.every(item => item.state === '已完成')) current = '节点都已跑完，正在收尾';
    return { stages, current };
  }

  directorPhaseText(director, state) {
    if (!director) return '';
    const segment = Number(director.segment) || 0;
    const total = Number(director.segment_total) || 0;
    const phase = String(director.phase || '');
    if (phase === 'finish' && state === '进行中') return '各段视频已生成，正在合并';
    const head = segment && total ? `第 ${segment}/${total} 段` : '';
    const name = String(director.phase_label || '').trim();
    const stepMax = Number(director.phase_max) || 0;
    const step = Math.round(Number(director.phase_value) || 0);
    const stepText = stepMax > 1 ? ` ${step}/${Math.round(stepMax)}` : '';
    return [ head, name ? `${name}${stepText}` : '' ].filter(Boolean).join(' · ');
  }

  async describeCaption(projectId) {
    const rows = await this.ctx.model.CaptionCard.findAll({
      where: { project_id: projectId, status: [ 'running', 'queued' ] },
    });
    const functions = [ ...new Set(rows.map(row => (row.media_kind === 'video' ? '视频反推' : '图片反推'))) ];
    const names = [ ...new Set(rows.map(row => String(row.workflow_name || '').trim()).filter(Boolean)) ];
    return {
      task_label: '反推',
      chapters: [],
      functions: functions.length ? functions : [ '反推' ],
      workflows: names.map(name => ({ role: '反推', name })),
      shots: [],
    };
  }

  async describeClaims(item) {
    const targets = item.stop?.targets || [];
    const kinds = new Set(targets.map(row => row.kind));
    const functions = [];
    if (kinds.has('script')) functions.push('生成剧本');
    if (kinds.has('outline')) functions.push('拆分镜头');
    if ([ ...kinds ].some(kind => kind === 'prompt' || kind === 'prompt-fill' || kind === 'prompt-form')) functions.push('生成提示词');
    const generate = kinds.has('generate');
    if (generate) functions.push(item.category_label === '视频' ? '生成视频' : '生图');
    if (kinds.has('frame-board')) functions.push('首尾帧');
    const importIds = [];
    const shotIds = [];
    for (const row of targets) {
      if (row.kind === 'script' || row.kind === 'outline') importIds.push(Number(row.target_id) || 0);
      else if (row.kind !== 'frame-board') shotIds.push(Number(row.target_id) || 0);
    }
    const shots = await this.shotsById(shotIds);
    shots.forEach(shot => importIds.push(Number(shot.import_id) || 0));
    const workflows = [];
    if (functions.some(label => TEXT_STEPS.has(label))) {
      workflows.push({ role: '语言模型', name: '当前项目的语言模型' });
    }
    if (generate) {
      const field = item.category_label === '视频' ? 'workflow_id' : 'image_workflow_id';
      workflows.push(...await this.namedShotWorkflows(shots, field, item.category_label === '视频' ? '视频' : '生图'));
    }
    const pairs = [];
    for (const row of targets) {
      if (row.kind === 'prompt' || row.kind === 'prompt-fill' || row.kind === 'prompt-form') {
        pairs.push({ id: row.target_id, label: '写提示词' });
      } else if (row.kind === 'generate') {
        pairs.push({ id: row.target_id, label: item.category_label === '视频' ? '生视频' : '生图' });
      }
    }
    if (kinds.has('frame-board')) {
      const job = this.app.frameBoardJobs?.get(String(item.project_id));
      if (job?.workflowName) {
        const size = job.width > 0 && job.height > 0 ? ` ${job.width}×${job.height}` : '';
        workflows.push({ role: '生图', name: `${job.workflowName}${size}` });
      }
      for (const id of job?.importIds || []) importIds.push(Number(id) || 0);
      if (job?.currentTaskId) {
        const task = await this.ctx.model.Task.findByPk(job.currentTaskId, {
          attributes: [ 'shot_id', 'kind', 'generation_brief' ],
        });
        if (task) pairs.push({ id: task.shot_id, label: taskWork(task) });
      }
    }
    return {
      task_label: functions[0] || item.category_label,
      chapters: await this.chapterRows(importIds),
      functions,
      workflows,
      shots: await this.focusLines(pairs),
    };
  }

  async describeTasks(taskIds, categoryLabel) {
    const ids = (taskIds || []).map(id => Number(id)).filter(id => id > 0);
    const tasks = ids.length
      ? await this.ctx.model.Task.findAll({
        where: { id: ids },
        attributes: [ 'id', 'shot_id', 'kind', 'precheck_workflow_id', 'generation_brief' ],
      })
      : [];
    const shots = await this.shotsById(tasks.map(task => task.shot_id));
    const importIds = shots.map(shot => shot.import_id);
    const names = await this.workflowNames(tasks.map(task => task.precheck_workflow_id));
    const counts = new Map();
    for (const task of tasks) {
      const id = Number(task.precheck_workflow_id) || 0;
      if (!id) continue;
      const name = names.get(id) || `工作流 #${id}`;
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    return {
      task_label: categoryLabel || '生成',
      chapters: await this.chapterRows(importIds),
      functions: [ categoryLabel || '生成' ],
      shots: await this.focusLines(tasks.map(task => ({ id: task.shot_id, label: taskWork(task) }))),
      workflows: [ ...counts ].map(([ name, count ]) => ({
        role: categoryLabel || '生成',
        name: count > 1 ? `${name}（${count} 条）` : name,
      })),
    };
  }

  pushNamed(list, role, name, width, height) {
    const text = String(name || '').trim();
    if (!text) return;
    const sized = Number(width) > 0 && Number(height) > 0 ? `${text} · ${width}×${height}` : text;
    list.push({ role, name: sized });
  }

  pushId(list, role, workflowId, names) {
    const id = Number(workflowId) || 0;
    if (!id) return;
    list.push({ role, name: names.get(id) || `工作流 #${id}` });
  }

  async chapterRows(ids, currentId = 0) {
    const list = [ ...new Set((ids || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!list.length) return [];
    const rows = await this.ctx.model.Import.findAll({
      where: { id: list },
      attributes: [ 'id', 'chapter_title' ],
    });
    const titles = new Map(rows.map(row => [ Number(row.id), String(row.chapter_title || '').trim() || `快照 #${row.id}` ]));
    const current = Number(currentId) || 0;
    return list.map(id => ({
      title: titles.get(id) || `快照 #${id}`,
      current: id === current,
    }));
  }

  async focusLines(pairs) {
    const shots = await this.shotsById((pairs || []).map(item => item.id));
    const byId = new Map(shots.map(shot => [ Number(shot.id), shot ]));
    const lines = [];
    const seen = new Set();
    for (const pair of pairs || []) {
      const shot = byId.get(Number(pair.id));
      if (!shot) continue;
      const code = shot.shot_code || `镜头 ${shot.id}`;
      const label = String(pair.label || '').trim();
      const key = `${shot.id}:${label}`;
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push({ code, label });
    }
    return lines;
  }

  async shotsById(ids) {
    const list = [ ...new Set((ids || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!list.length) return [];
    return this.ctx.model.Shot.findAll({
      where: { id: list },
      attributes: [ 'id', 'shot_code', 'import_id', 'workflow_id', 'image_workflow_id' ],
    });
  }

  async shotWorkflows(importIds, field) {
    const ids = [ ...new Set((importIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) return [];
    const column = field === 'video' ? 'workflow_id' : 'image_workflow_id';
    const shots = await this.ctx.model.Shot.findAll({
      where: { import_id: ids },
      attributes: [ 'id', column ],
    });
    return this.namedShotWorkflows(shots, column, field === 'video' ? '镜头视频' : '镜头生图');
  }

  async namedShotWorkflows(shots, field, role) {
    const ids = shots.map(shot => Number(shot[field]) || 0).filter(Boolean);
    const names = await this.workflowNames(ids);
    const counts = new Map();
    for (const id of ids) {
      const name = names.get(id) || `工作流 #${id}`;
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    if (!counts.size) return [ { role, name: '按镜头上已经挂好的工作流' } ];
    return [ ...counts ].map(([ name, count ]) => ({
      role,
      name: count > 1 ? `${name}（${count} 个镜头）` : name,
    }));
  }

  async workflowNames(ids) {
    const wanted = new Set((ids || []).map(id => Number(id)).filter(id => id > 0));
    const map = new Map();
    if (!wanted.size) return map;
    try {
      const all = await this.ctx.service.generate.workflowNames();
      for (const id of wanted) {
        const name = String(all.get(id) || '').trim();
        if (name) map.set(id, name);
      }
    } catch (err) {
      this.ctx.logger.warn('[cartoon] workflow names %s', err.message);
    }
    return map;
  }

  runCard(run) {
    const pair = NODE_CATEGORY[run.current_node] || [ 'workflow', '工作流' ];
    const progress = this.runProgress(run);
    const nodes = readJson(run.nodes, {});
    return {
      key: `run:${run.id}`,
      project_id: run.project_id,
      project_name: '',
      category: pair[0],
      category_label: pair[1],
      done: progress.done,
      total: progress.total,
      started_at: iso(nodes[run.current_node]?.started_at || run.created_at),
      flow_started_at: iso(run.created_at),
      snapshot_title: String(run.chapter_title || '').trim(),
      import_id: Number(run.import_id) || 0,
      stop: { type: 'run', project_id: run.project_id, target_id: run.id },
    };
  }

  runProgress(run) {
    const fine = pairOf(run.message);
    if (fine?.total) return fine;
    if (String(run.current_node) === 'video' && Number(run.video_total) > 0) {
      const total = Number(run.video_total);
      return { done: Math.min(total, Number(run.video_done) || 0), total };
    }
    const plan = readJson(run.nodes, {})._plan || {};
    const ids = Array.isArray(plan.import_ids) ? plan.import_ids : [];
    if (ids.length) {
      return { done: Math.min(ids.length, (Number(plan.cursor) || 0) + 1), total: ids.length };
    }
    const chapter = String(run.message || '').match(/第\s*(\d+)\s*\/\s*(\d+)\s*个/);
    if (chapter) return { done: Number(chapter[1]) || 0, total: Number(chapter[2]) || 0 };
    return { done: 0, total: 0 };
  }

  jobCard(job, taskById, jobItems) {
    const total = Number(job.total) || 0;
    const done = total ? Math.min(total, (Number(job.done) || 0) + 1) : 0;
    const card = {
      key: `job:${job.id}`,
      project_id: job.project_id,
      project_name: '',
      category: 'video',
      category_label: '视频',
      done,
      total,
      started_at: '',
      flow_started_at: iso(job.created_at),
      snapshot_title: '',
      import_id: Number(job.import_id) || 0,
      stop: { type: 'job', project_id: job.project_id, target_id: job.id },
    };
    for (const item of jobItems || []) {
      const task = taskById.get(Number(item.task_id));
      if (!task || taskWaiting(task)) continue;
      noteClock(card, taskStarted(task), task.status);
    }
    if (!card.started_at) card.started_at = card.flow_started_at;
    return finishClock(card);
  }

  claimCards(rows, openShots) {
    const groups = new Map();
    for (const row of rows) {
      if (ownedByFlow(row.chain_id)) continue;
      if (row.kind === 'generate' && openShots.has(`${row.project_id}:${row.target_id}`)) continue;
      const shaped = this.claimShape(row);
      if (!shaped) continue;
      const key = shaped.separate
        ? `claim:${row.kind}:${row.project_id}:${row.target_id}`
        : `claim:${shaped.category}:${row.project_id}`;
      let group = groups.get(key);
      if (!group) {
        group = {
          key,
          project_id: row.project_id,
          project_name: '',
          category: shaped.category,
          category_label: shaped.label,
          done: 0,
          total: 0,
          started_at: iso(row.started_at),
          flow_started_at: iso(row.started_at),
          snapshot_title: '',
          import_ids: [],
          shot_ids: [],
          stop: { type: 'claims', project_id: row.project_id, targets: [] },
        };
        groups.set(key, group);
      }
      group.stop.targets.push({ kind: row.kind, target_id: row.target_id });
      if (row.kind === 'script' || row.kind === 'outline') group.import_ids.push(Number(row.target_id) || 0);
      else if (row.kind !== 'frame-board') group.shot_ids.push(Number(row.target_id) || 0);
      group.done = group.stop.targets.length;
      if (row.kind === 'frame-board') {
        const job = this.app.frameBoardJobs?.get(String(row.project_id));
        if (job) {
          group.done = Number(job.done) || 0;
          group.total = Number(job.total) || 0;
          for (const id of job.importIds || []) {
            const importId = Number(id) || 0;
            if (importId && !group.import_ids.includes(importId)) group.import_ids.push(importId);
          }
        }
      }
      noteClock(group, iso(row.started_at), 'running');
    }
    return [ ...groups.values() ].map(finishClock);
  }

  claimShape(row) {
    if (row.kind === 'script') return { category: 'script', label: '剧本', separate: true };
    if (row.kind === 'outline') return { category: 'storyboard', label: '拆分镜头', separate: true };
    if (row.kind === 'prompt' || row.kind === 'prompt-fill' || row.kind === 'prompt-form') {
      return { category: 'prompts', label: '提示词', separate: false };
    }
    if (row.kind === 'generate') {
      const video = row.task_kind === 'video';
      return { category: video ? 'video' : 'image', label: video ? '视频' : '图片', separate: false };
    }
    if (row.kind === 'frame-board') return { category: 'image', label: '首尾帧', separate: true };
    return null;
  }

  directorCards(takes, taskById) {
    return takes.map(take => {
      const task = taskById.get(Number(take.task_id));
      const waiting = taskWaiting(task);
      const started = waiting ? '' : taskStarted(task);
      return {
        key: `director:${take.id}`,
        project_id: take.project_id,
        project_name: '',
        category: 'director',
        category_label: '导演台',
        done: 0,
        total: 0,
        waiting,
        started_at: started,
        flow_started_at: started,
        snapshot_title: '',
        import_id: Number(take.import_id) || 0,
        stop: { type: 'director', project_id: take.project_id, target_id: take.id },
      };
    });
  }

  captionCards(rows) {
    const groups = new Map();
    for (const row of rows) {
      const key = `caption:${row.project_id}`;
      let group = groups.get(key);
      if (!group) {
        const video = row.media_kind === 'video';
        group = {
          key,
          project_id: row.project_id,
          project_name: '',
          category: 'caption',
          category_label: video ? '视频反推' : '图片反推',
          done: 0,
          total: 0,
          started_at: iso(row.created_at || row.updated_at),
          flow_started_at: iso(row.created_at || row.updated_at),
          snapshot_title: '',
          stop: { type: 'caption', project_id: row.project_id },
          kinds: new Set([ row.media_kind ]),
        };
        groups.set(key, group);
      }
      group.kinds.add(row.media_kind);
      if (group.kinds.size > 1) group.category_label = '反推';
      const max = Number(row.progress_max) || 0;
      if (row.status === 'running' && max > 0) {
        group.done = Number(row.progress_value) || 0;
        group.total = max;
      } else if (!group.total) {
        group.done += 1;
      }
      noteClock(group, iso(row.created_at || row.updated_at), row.status);
    }
    return [ ...groups.values() ].map(group => {
      delete group.kinds;
      return finishClock(group);
    });
  }

  taskCards(tasks) {
    const groups = new Map();
    for (const task of tasks) {
      const video = VIDEO_KINDS.has(task.kind);
      const category = video ? 'video' : 'image';
      const key = `tasks:${task.project_id}:${category}`;
      let group = groups.get(key);
      if (!group) {
        group = {
          key,
          project_id: task.project_id,
          project_name: '',
          category,
          category_label: video ? '视频' : '图片',
          done: 0,
          total: 0,
          started_at: '',
          flow_started_at: '',
          waiting: true,
          snapshot_title: '',
          shot_ids: [],
          stop: { type: 'tasks', project_id: task.project_id, task_ids: [] },
        };
        groups.set(key, group);
      }
      group.stop.task_ids.push(task.id);
      if (task.shot_id) group.shot_ids.push(Number(task.shot_id));
      group.done = group.stop.task_ids.length;
      if (taskWaiting(task)) continue;
      group.waiting = false;
      noteClock(group, taskStarted(task), task.status);
    }
    return [ ...groups.values() ].map(finishClock);
  }

  async stampDirectorClocks(items, takes, taskById) {
    const promptOf = new Map();
    for (const take of takes) {
      const task = taskById.get(Number(take.task_id));
      if (!task?.prompt_id || taskWaiting(task)) continue;
      promptOf.set(`director:${take.id}`, {
        promptId: String(task.prompt_id),
        fallback: taskStarted(task),
      });
    }
    if (!promptOf.size) return;
    const live = await this.ctx.service.generate.liveProgress([ ...new Set([ ...promptOf.values() ].map(row => row.promptId)) ]);
    const clocks = this.app.directorSegmentClocks || (this.app.directorSegmentClocks = new Map());
    const seen = new Set();
    for (const item of items) {
      const row = promptOf.get(item.key);
      if (!row) continue;
      seen.add(row.promptId);
      const view = live[row.promptId] || {};
      const director = view.director || {};
      const segment = Number(director.segment) || 0;
      const total = Number(director.segment_total) || 0;
      if (segment && total) {
        item.done = segment;
        item.total = total;
      }
      const stamped = iso(view.segment_started_at);
      if (stamped) {
        item.started_at = stamped;
        if (segment) clocks.set(row.promptId, { segment, started: stamped });
        continue;
      }
      if (!segment) continue;
      const prev = clocks.get(row.promptId);
      if (prev && prev.segment === segment) {
        item.started_at = prev.started;
        continue;
      }
      const started = (!prev && segment <= 1 && row.fallback) ? row.fallback : new Date().toISOString();
      clocks.set(row.promptId, { segment, started });
      item.started_at = started;
    }
    for (const key of clocks.keys()) {
      if (!seen.has(key)) clocks.delete(key);
    }
  }

  async stopTasks(taskIds) {
    const ids = [ ...new Set((taskIds || []).map(id => Number(id)).filter(id => id > 0)) ];
    if (!ids.length) this.ctx.throw(400, '没有这条任务');
    const tasks = await this.ctx.model.Task.findAll({ where: { id: ids, status: OPEN } });
    if (tasks.length) {
      try {
        await this.ctx.service.generate.dropComfyPrompts(tasks.map(task => task.prompt_id));
      } catch (err) {
        this.ctx.logger.warn('[cartoon] live stop prompts %s', err.message);
      }
    }
    let stopped = 0;
    for (const task of tasks) {
      const [ count ] = await this.ctx.model.Task.update(
        { status: 'cancelled', error_message: '已停止' },
        { where: { id: task.id, status: OPEN } },
      );
      stopped += count;
      this.ctx.service.localQueue.releaseTask(task.id);
      if (task.shot_id) cancelOne(this.app, task.project_id, 'generate', task.shot_id);
    }
    return stopped;
  }

  async attachSnapshots(items) {
    const shotIds = new Set();
    const importIds = new Set();
    for (const item of items) {
      const direct = Number(item.import_id) || 0;
      if (direct) importIds.add(direct);
      for (const id of item.import_ids || []) {
        const num = Number(id) || 0;
        if (num) importIds.add(num);
      }
      for (const id of item.shot_ids || []) {
        const num = Number(id) || 0;
        if (num) shotIds.add(num);
      }
    }
    const shots = shotIds.size
      ? await this.ctx.model.Shot.findAll({
        where: { id: [ ...shotIds ] },
        attributes: [ 'id', 'import_id' ],
      })
      : [];
    const shotImport = new Map(shots.map(shot => [ Number(shot.id), Number(shot.import_id) || 0 ]));
    for (const importId of shotImport.values()) {
      if (importId) importIds.add(importId);
    }
    const imports = importIds.size
      ? await this.ctx.model.Import.findAll({
        where: { id: [ ...importIds ] },
        attributes: [ 'id', 'chapter_title' ],
      })
      : [];
    const titles = new Map(imports.map(row => {
      const title = String(row.chapter_title || '').trim() || `快照 #${row.id}`;
      return [ Number(row.id), title ];
    }));
    for (const item of items) {
      if (!item.snapshot_title) {
        const ids = new Set();
        const direct = Number(item.import_id) || 0;
        if (direct) ids.add(direct);
        for (const id of item.import_ids || []) {
          const num = Number(id) || 0;
          if (num) ids.add(num);
        }
        for (const id of item.shot_ids || []) {
          const importId = shotImport.get(Number(id));
          if (importId) ids.add(importId);
        }
        const names = [ ...ids ].map(id => titles.get(id)).filter(Boolean);
        item.snapshot_title = [ ...new Set(names) ].join('、');
      }
      delete item.import_id;
      delete item.import_ids;
      delete item.shot_ids;
    }
  }

  async namesOf(projectIds) {
    const ids = [ ...new Set(projectIds.map(id => Number(id)).filter(id => id > 0)) ];
    const map = new Map();
    if (!ids.length) return map;
    const rows = await this.ctx.model.Project.findAll({
      where: { id: ids },
      attributes: [ 'id', 'name' ],
    });
    for (const row of rows) map.set(Number(row.id), row.name || `项目 ${row.id}`);
    return map;
  }
}

module.exports = LiveWorkService;
