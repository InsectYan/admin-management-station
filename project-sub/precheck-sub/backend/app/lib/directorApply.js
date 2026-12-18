'use strict';

const { UNET_LIGHT, UNET_FULL, UNET_REF } = require('./h3Templates');

const CONTINUITY_TAIL_FRAMES = 22;

const TASKS = {
  t2v: 't2v — 文生视频(Text to Video)',
  i2v: 'i2v — 图生视频(Image to Video)',
  fl2v: 'fl2v — 首尾帧生视频(First-Last Frame)',
  r2v: 'r2v — 参考主体生视频(Reference to Video)',
  v2v: 'v2v — 视频转视频(Video to Video)',
  rv2v: 'rv2v — 参考素材改视频(Reference Video Edit)',
  mixed: 'mixed — 混合模式(Mixed Segments)',
};

function alignFrames(count) {
  let frames = Math.max(5, Math.round(Number(count) || 124));
  while (frames % 17 !== 5) frames += 1;
  return frames;
}

function framesForSeconds(seconds, fps) {
  const rate = Number(fps) > 0 ? Number(fps) : 24;
  return alignFrames(Number(seconds) * rate);
}

function findNode(graph, classType) {
  return Object.entries(graph || {}).find(([, node]) => node?.class_type === classType) || null;
}

function fileItem(index, file, key) {
  const name = String(file || '').replace(/\\/g, '/');
  return {
    index,
    [key]: name,
    fileName: name.split('/').pop(),
    type: 'input',
    subfolder: '',
  };
}

function imageRef(file) {
  const name = String(file || '').replace(/\\/g, '/');
  if (!name) return null;
  return { imageFile: name, fileName: name.split('/').pop(), type: 'input', subfolder: '' };
}

const LORA_TRIGGERS = [
  { file: /detailed_penis/i, word: 'Pen15' },
];

function nodeById(graph, id) {
  return graph?.[String(id)] || graph?.[id] || null;
}

const LORA_PASSTHROUGH = new Set([ 'MiniMaxH3SigmaShift', 'MiniMaxH3PDDAccApply' ]);

function loraChain(graph, modelLink) {
  const rows = [];
  let link = modelLink;
  let passedThrough = false;
  const seen = new Set();
  while (Array.isArray(link) && link.length >= 2 && !seen.has(String(link[0]))) {
    seen.add(String(link[0]));
    const node = nodeById(graph, link[0]);
    const type = node?.class_type;
    if (LORA_PASSTHROUGH.has(type)) {
      passedThrough = true;
      link = node.inputs?.model;
      continue;
    }
    if (type !== 'LoraLoaderModelOnly' && type !== 'LoraLoader') break;
    const name = String(node.inputs?.lora_name || '').trim();
    const strength = Number(node.inputs?.strength_model);
    if (name && Number.isFinite(strength) && Math.abs(strength) > 1e-6) {
      rows.unshift({ name, strength, active: true });
    }
    link = node.inputs?.model;
  }
  return { rows, base: link, passedThrough };
}

function withLoraTriggers(prompt, rows) {
  let text = String(prompt || '');
  (rows || []).forEach(row => {
    const hit = LORA_TRIGGERS.find(item => item.file.test(row.name));
    if (!hit || text.includes(hit.word)) return;
    text = text ? `${text}\n${hit.word}` : hit.word;
  });
  return text;
}

function groupShot(row) {
  const shot = {
    durationSec: row.durationSec,
    prompt: row.prompt,
    loras: Array.isArray(row.loras) ? row.loras : [],
  };
  if (row.startImage) shot.startImage = row.startImage;
  if (row.endImage) shot.endImage = row.endImage;
  const subjects = (row.refs || []).filter(ref => ref && ref.imageFile).slice(0, 9);
  if (subjects.length) {
    shot.subjectRefs = subjects.map(ref => ({
      imageFile: ref.imageFile,
      fileName: ref.fileName,
      type: ref.type || 'input',
      subfolder: ref.subfolder || '',
      label: String(ref.label || '').slice(0, 80),
      note: String(ref.note || '').slice(0, 80),
      assetKind: String(ref.assetKind || ''),
    }));
  }
  return shot;
}

function applyDirector(graph, spec) {
  const found = findNode(graph, 'MiniMaxH3Director');
  if (!found || !spec) return graph;
  const node = found[1];
  const taskKey = TASKS[spec.taskType] ? spec.taskType : 't2v';
  const fps = Number(spec.fps) > 0 ? Number(spec.fps) : 24;
  const width = Number(spec.width) > 0 ? Number(spec.width) : 864;
  const height = Number(spec.height) > 0 ? Number(spec.height) : 480;
  const source = spec.segments?.length ? spec.segments : [{ prompt: spec.globalPrompt || '', durationSec: 5 }];
  const built = source.map(item => ({
    ...item,
    frames: item.frames || framesForSeconds(item.durationSec || item.duration_sec || 5, fps),
  }));
  const total = built.reduce((sum, item) => sum + item.frames, 0);
  const refMax = Number(spec.refMaxSize || spec.ref_max_size) > 0 ? Number(spec.refMaxSize || spec.ref_max_size) : Math.max(width, height);
  let cursor = 0;
  const segments = built.map((item, index) => {
    const start = cursor;
    cursor += item.frames;
    const row = {
      id: `s${index}`,
      start,
      length: item.frames,
      durationSec: Number(item.durationSec || item.duration_sec) > 0 ? Number(item.durationSec || item.duration_sec) : item.frames / fps,
      prompt: String(item.prompt || ''),
      taskType: TASKS[item.taskType || item.task_type] || '',
      refs: (item.pictures || []).filter(pic => pic.file).map(pic => ({
        ...fileItem(Number.isInteger(Number(pic.index)) ? Number(pic.index) : 0, pic.file, 'imageFile'),
        label: String(pic.label || '').slice(0, 80),
        note: String(pic.note || '').slice(0, 80),
        assetKind: String(pic.assetKind || ''),
      })),
      refAudios: (item.audios || []).filter(pic => pic.file).map(pic => fileItem(Number(pic.index) || 0, pic.file, 'audioFile')),
    };
    const startImage = imageRef(item.startImage || item.start_image);
    const endImage = imageRef(item.endImage || item.end_image);
    if (startImage) {
      row.startImage = startImage;
      row.genImage = startImage;
    }
    if (endImage) row.endImage = endImage;
    return row;
  });
  const videoFile = String(spec.sourceVideo || spec.source_video || '');
  const sourceTask = taskKey === 'v2v' || taskKey === 'rv2v';
  const timeline = {
    version: 4,
    timelineMode: sourceTask ? 'video' : (taskKey === 'fl2v' ? 'fl2v' : 'prompt_batch'),
    editMode: 'segment',
    totalFrames: total,
    frameRate: fps,
    width,
    height,
    refMaxSize: refMax,
    output: {
      mode: 'fixed',
      longEdge: refMax,
      width,
      height,
      maxExportFrames: 0,
      exportMode: 'all',
      audioMode: spec.audioMode || spec.audio_mode || (sourceTask ? 'source' : 'generate'),
      refImageSize: 'match',
      continuityEnabled: spec.continuity !== false,
      continuityOverlapFrames: CONTINUITY_TAIL_FRAMES,
      // Export each segment at its own length. The align remainder stays out of
      // the file and out of the next segment's pin.
      continuityKeepTail: false,
    },
    video: {
      fileName: videoFile ? videoFile.split('/').pop() : '',
      videoFile,
      subfolder: '',
      type: 'input',
      frames: [],
      frameMap: [],
    },
    global: {
      taskType: TASKS[taskKey],
      prompt: String(spec.globalPrompt || spec.global_prompt || ''),
      commonEnabled: Boolean(String(spec.globalPrompt || spec.global_prompt || '').trim() || (spec.pictures || []).some(item => item.file)),
      refs: (spec.pictures || []).filter(item => item.file).map(item => fileItem(Number(item.index) || 0, item.file, 'imageFile')),
      refAudios: (spec.audios || []).filter(item => item.file).map(item => fileItem(Number(item.index) || 0, item.file, 'audioFile')),
      referenceVideo: {},
      continuousReference: false,
    },
    segments,
  };
  const inputs = node.inputs;
  const stack = loraChain(graph, inputs.model);
  // PDD 图上 LoRA 已经接在加速前面。再写进时间线会再加一次。触发词仍然要补。
  const timelineLoras = stack.passedThrough ? [] : stack.rows;
  if (timelineLoras.length && Array.isArray(stack.base)) inputs.model = stack.base;
  segments.forEach(row => {
    row.loras = timelineLoras;
    row.prompt = withLoraTriggers(row.prompt, stack.rows);
  });
  timeline.global.loras = timelineLoras;
  timeline.global.prompt = withLoraTriggers(timeline.global.prompt, stack.rows);
  if (taskKey === 'fl2v') timeline.shots = segments.map(groupShot);
  inputs.task_type = TASKS[taskKey];
  inputs.global_prompt = withLoraTriggers(
    String(spec.globalPrompt || spec.global_prompt || built.map(item => item.prompt).filter(Boolean).join('\n')),
    stack.rows,
  );
  inputs.cfg = Number.isFinite(Number(spec.cfg)) ? Number(spec.cfg) : 1;
  inputs.seed = Number.isSafeInteger(Number(spec.seed)) ? Number(spec.seed) : 0;
  inputs.frame_rate = fps;
  inputs.width = width;
  inputs.height = height;
  inputs.ref_max_size = refMax;
  inputs.total_frames = total;
  inputs.timeline_data = JSON.stringify(timeline);
  inputs.steps = Number(spec.steps) > 0 ? Number(spec.steps) : 25;
  inputs.sampler = spec.sampler || 'res_multistep';
  if (findNode(graph, 'MiniMaxH3PDDAccApply') && Array.isArray(inputs.sigmas)) {
    // 8 步加速只认 euler。页面上的 res_multistep 会采样到训练网格外，PDD 直接报错。
    inputs.sampler = 'euler';
  }
  inputs.scheduler = spec.scheduler || 'simple';
  inputs.shift_video = Number(spec.shiftVideo || spec.shift_video) > 0 ? Number(spec.shiftVideo || spec.shift_video) : 12;
  inputs.shift_audio = Number(spec.shiftAudio || spec.shift_audio) > 0 ? Number(spec.shiftAudio || spec.shift_audio) : 3;
  inputs.bd_grp_sample = inputs.bd_grp_sample || '采样设置';
  inputs.clear_vram_between_segments = spec.clearVram !== false;
  inputs.clear_vram_before_face_refine = spec.face !== false;
  const unet = findNode(graph, 'UNETLoader');
  if (unet && unet[1].inputs.unet_name !== UNET_FULL) {
    const ref = taskKey === 'r2v' || sourceTask;
    unet[1].inputs.unet_name = ref ? UNET_REF : UNET_LIGHT;
  }
  const face = findNode(graph, 'MiniMaxH3DirectorFaceRefine');
  if (face) {
    face[1].inputs.confidence = Number(spec.faceConfidence || spec.face_confidence) > 0 ? Number(spec.faceConfidence || spec.face_confidence) : 0.35;
    face[1].inputs.denoise = Number(spec.faceDenoise || spec.face_denoise) > 0 ? Number(spec.faceDenoise || spec.face_denoise) : 0.4;
    face[1].inputs.steps = Number(spec.faceSteps || spec.face_steps) > 0 ? Number(spec.faceSteps || spec.face_steps) : 8;
    face[1].inputs.detector = spec.detector || 'face_yolov8m.pt';
    face[1].inputs.bd_grp_face_detect = face[1].inputs.bd_grp_face_detect || '脸部检测设置';
    face[1].inputs.bd_grp_face_sample = face[1].inputs.bd_grp_face_sample || '采样设置';
  }
  if (spec.face === false) delete inputs.face_refine;
  else if (face) inputs.face_refine = [ face[0], 0 ];
  return graph;
}

function directorOptionRows(spec) {
  if (!spec) return [];
  const rows = [
    { label: '任务类型', text: TASKS[spec.taskType] || spec.taskType || 't2v' },
    { label: '小脸修复', text: spec.face === false ? '关闭' : '开启' },
  ];
  (spec.segments || []).forEach((item, index) => {
    rows.push({ label: `第 ${index + 1} 段`, text: String(item.prompt || '') });
  });
  return rows;
}

module.exports = {
  applyDirector,
  directorOptionRows,
  TASKS,
  alignFrames,
  framesForSeconds,
};
