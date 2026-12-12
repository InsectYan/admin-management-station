'use strict';

function state(app) {
  if (!app.cartoonLocalGate) {
    app.cartoonLocalGate = { running: null, queue: [], seq: 0, byTask: new Map() };
  }
  return app.cartoonLocalGate;
}

function isLocalProfile(profile) {
  const id = String(profile || '').trim().toLowerCase();
  if (!id) return true;
  return id.startsWith('ollama') || id === 'env-fallback' || id === 'comfy-local';
}

function stopError() {
  const err = new Error('已停止');
  err.stop = true;
  return err;
}

function present(ticket) {
  return {
    id: ticket.id,
    project_id: ticket.projectId,
    chain_id: ticket.chainId,
    chain_label: ticket.chainLabel || '单独任务',
    content: ticket.content || '',
    detail: ticket.detail || '',
    shot_id: Number(ticket.shotId) || 0,
    task_id: Number(ticket.taskId) || 0,
    engine: ticket.engine,
    status: ticket.status,
    queued_at: ticket.queuedAt,
  };
}

function snapshot(app) {
  const gate = state(app);
  const rows = [];
  if (gate.running) rows.push(present(gate.running));
  gate.queue.forEach(ticket => rows.push(present(ticket)));
  return rows;
}

function peek(app) {
  const gate = state(app);
  return { running: gate.running, queue: gate.queue.slice() };
}

function grantNext(gate) {
  while (gate.queue.length) {
    const next = gate.queue.shift();
    if (!next || next.settled) continue;
    next.status = 'running';
    gate.running = next;
    next.resolveAcquire();
    return;
  }
  gate.running = null;
}

function settle(gate, ticket) {
  if (!ticket || ticket.settled) return;
  ticket.settled = true;
  ticket.status = 'done';
  if (ticket.taskId) gate.byTask.delete(Number(ticket.taskId));
  const index = gate.queue.indexOf(ticket);
  if (index >= 0) gate.queue.splice(index, 1);
  if (gate.running === ticket) {
    gate.running = null;
    grantNext(gate);
  }
}

async function cancelTicket(gate, ticket) {
  if (!ticket || ticket.settled) return;
  ticket.cancelled = true;
  if (ticket.status === 'waiting') {
    const index = gate.queue.indexOf(ticket);
    if (index >= 0) gate.queue.splice(index, 1);
    ticket.settled = true;
    ticket.status = 'done';
    ticket.rejectAcquire(stopError());
    return;
  }
  try { ticket.controller.abort(); } catch { /* already aborted */ }
  if (typeof ticket.onCancel === 'function') {
    try { await ticket.onCancel(); } catch { /* interrupt is best-effort */ }
  }
  settle(gate, ticket);
}

function acquire(app, fields) {
  const gate = state(app);
  const controller = new AbortController();
  const ticket = {
    id: ++gate.seq,
    projectId: Number(fields.projectId) || 0,
    chainId: String(fields.chainId || `local:${Date.now()}`),
    chainLabel: String(fields.chainLabel || '单独任务'),
    content: String(fields.content || ''),
    detail: String(fields.detail || ''),
    shotId: Number(fields.shotId) || 0,
    engine: fields.engine === 'comfy' ? 'comfy' : 'ollama',
    status: 'waiting',
    queuedAt: new Date().toISOString(),
    controller,
    signal: controller.signal,
    taskId: 0,
    onCancel: null,
    settled: false,
    cancelled: false,
    resolveAcquire: null,
    rejectAcquire: null,
  };
  const upstream = fields.signal;
  if (upstream?.aborted) return Promise.reject(stopError());
  return new Promise((resolve, reject) => {
    ticket.resolveAcquire = () => resolve(ticket);
    ticket.rejectAcquire = reject;
    if (upstream) {
      upstream.addEventListener('abort', () => {
        cancelTicket(gate, ticket).catch(() => {});
      }, { once: true });
    }
    if (!gate.running) {
      ticket.status = 'running';
      gate.running = ticket;
      resolve(ticket);
      return;
    }
    gate.queue.push(ticket);
  });
}

function hold(app, fields) {
  const gate = state(app);
  if (gate.running) return gate.running;
  const controller = new AbortController();
  const ticket = {
    id: ++gate.seq,
    projectId: Number(fields.projectId) || 0,
    chainId: String(fields.chainId || `task:${fields.taskId || Date.now()}`),
    chainLabel: String(fields.chainLabel || '单独任务'),
    content: String(fields.content || ''),
    detail: '',
    shotId: Number(fields.shotId) || 0,
    engine: 'comfy',
    status: 'running',
    queuedAt: new Date().toISOString(),
    controller,
    signal: controller.signal,
    taskId: Number(fields.taskId) || 0,
    onCancel: null,
    settled: false,
    cancelled: false,
    resolveAcquire: null,
    rejectAcquire: null,
  };
  gate.running = ticket;
  if (ticket.taskId) gate.byTask.set(ticket.taskId, ticket);
  return ticket;
}

function release(app, ticket) {
  if (!ticket) return;
  settle(state(app), ticket);
}

function attachTask(app, ticket, taskId) {
  if (!ticket || ticket.settled) return;
  ticket.taskId = Number(taskId) || 0;
  if (ticket.taskId) state(app).byTask.set(ticket.taskId, ticket);
}

function releaseTask(app, taskId) {
  const ticket = state(app).byTask.get(Number(taskId));
  if (ticket) settle(state(app), ticket);
}

async function cancelChain(app, chainId) {
  const gate = state(app);
  const id = String(chainId || '');
  const hits = [];
  if (gate.running && gate.running.chainId === id) hits.push(gate.running);
  gate.queue.forEach(ticket => {
    if (ticket.chainId === id) hits.push(ticket);
  });
  for (const ticket of hits) await cancelTicket(gate, ticket);
}

async function cancelProject(app, projectId) {
  const gate = state(app);
  const id = Number(projectId);
  const hits = [];
  if (gate.running && Number(gate.running.projectId) === id) hits.push(gate.running);
  gate.queue.forEach(ticket => {
    if (Number(ticket.projectId) === id) hits.push(ticket);
  });
  for (const ticket of hits) await cancelTicket(gate, ticket);
}

async function cancelAll(app) {
  const gate = state(app);
  const waiting = gate.queue.slice();
  for (const ticket of waiting) await cancelTicket(gate, ticket);
  if (gate.running) await cancelTicket(gate, gate.running);
}

module.exports = {
  isLocalProfile,
  snapshot,
  peek,
  acquire,
  hold,
  release,
  attachTask,
  releaseTask,
  cancelChain,
  cancelProject,
  cancelAll,
};
