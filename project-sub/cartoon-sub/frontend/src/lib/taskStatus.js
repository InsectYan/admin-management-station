import { request } from '../services/apiConfig.js';

const listeners = new Set();
let timer = 0;
let inflight = false;

function snapshotOf(data) {
  return Array.isArray(data?.running) ? data.running : [];
}

async function tick() {
  if (inflight) return;
  inflight = true;
  try {
    const latest = snapshotOf(await request('/task-status'));
    for (const listener of listeners) {
      try {
        listener(latest);
      } catch {
        // 页面自己处理刷新失败，后面的订阅仍要收到这一轮
      }
    }
  } catch {
    // 下一轮再问，避免一次失败把订阅停掉
  } finally {
    inflight = false;
  }
}

function arm() {
  if (timer || !listeners.size) return;
  tick();
  timer = setInterval(() => { tick(); }, 3000);
}

function disarm() {
  if (listeners.size || !timer) return;
  clearInterval(timer);
  timer = 0;
}

export async function peekTaskStatus(projectId) {
  const params = projectId ? { project_id: projectId } : undefined;
  return snapshotOf(await request('/task-status', { params }));
}

export function watchTaskStatus(listener) {
  listeners.add(listener);
  arm();
  return () => {
    listeners.delete(listener);
    disarm();
  };
}

export function projectWork(running, projectId) {
  return (running || []).filter(item => String(item.project_id) === String(projectId));
}

export function frameWorkOf(running, projectId) {
  return projectWork(running, projectId).filter(item => (
    item.kind === 'frame-board'
    || item.work === 'frame-board'
    || item.work === 'frame-start'
    || item.work === 'frame-end'
    || (item.kind === 'task' && (item.side === 'start' || item.side === 'end' || item.work === 'image'))
    || (item.kind === 'claim' && item.work === 'image')
  ));
}

export function captionWorkOf(running, projectId) {
  return projectWork(running, projectId).filter(item => item.kind === 'caption');
}

export function claimRunsOf(running, projectId) {
  return projectWork(running, projectId)
    .filter(item => item.kind === 'claim')
    .map(item => ({
      project_id: item.project_id,
      kind: item.run_kind || item.work,
      target_id: item.target_id,
      started_at: item.started_at,
      label: item.label || '',
      chars: Number(item.chars) || 0,
      chars_per_sec: Number(item.chars_per_sec) || 0,
      chain_id: '',
      task_kind: item.work === 'video' ? 'video' : (item.work === 'image' ? 'image' : ''),
    }));
}

export function workStamp(rows) {
  return (rows || []).map(item => (
    `${item.key}:${item.status}:${item.done}:${item.total}:${item.shot_id}:${item.progress_percent}:${item.progress_value}:${item.data_seq}:${item.chars_per_sec}:${item.message}:${item.phase}:${item.node}`
  )).join('|');
}
