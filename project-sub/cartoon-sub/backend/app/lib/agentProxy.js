'use strict';

const { Agent } = require('undici');

const FETCH_CAUSE = {
  UND_ERR_HEADERS_TIMEOUT: '等待响应头超时，技能还在生成时连接被断开',
  UND_ERR_BODY_TIMEOUT: '读取响应体超时',
  UND_ERR_CONNECT_TIMEOUT: '连接 Agent 超时',
  ECONNREFUSED: 'Agent 拒绝连接',
  ECONNRESET: 'Agent 连接被重置',
  ENOTFOUND: '找不到 Agent 地址',
  EAI_AGAIN: '解析 Agent 地址失败',
  UND_ERR_SOCKET: '与 Agent 的连接中断',
  EPIPE: '写入 Agent 时连接已关闭',
  ETIMEDOUT: '连接 Agent 超时',
};

function platformBase(ctx) {
  const base = String(ctx.app.config.agentPlatform?.baseUrl || '').replace(/\/$/, '');
  if (!base) {
    const err = new Error('未配置 AGENT_PLATFORM_URL');
    err.status = 503;
    err.errorCode = 'AGENT_UNCONFIGURED';
    throw err;
  }
  return base;
}

function resolveInvokeTimeout(ctx, timeoutMs) {
  const floor = 2 * 60 * 60 * 1000;
  const explicit = Number(timeoutMs);
  if (Number.isFinite(explicit) && explicit > 0) return Math.max(explicit, floor);
  const configured = Number(ctx.app.config.agentPlatform?.timeoutMs);
  if (Number.isFinite(configured) && configured > 0) return Math.max(configured, floor);
  return floor;
}

function asAbortSignal(value) {
  if (!value || typeof value !== 'object') return undefined;
  if (value instanceof AbortSignal) return value;
  if (value.signal instanceof AbortSignal) return value.signal;
  return undefined;
}

function linkSignals(signals) {
  const list = [];
  for (const item of signals) {
    const signal = asAbortSignal(item);
    if (signal && !list.includes(signal)) list.push(signal);
  }
  if (!list.length) return undefined;
  if (list.length === 1) return list[0];
  if (typeof AbortSignal.any === 'function') return AbortSignal.any(list);
  const controller = new AbortController();
  for (const signal of list) {
    if (signal.aborted) {
      controller.abort();
      break;
    }
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }
  return controller.signal;
}

function fetchFailureText(err) {
  const cause = err?.cause;
  const code = String(cause?.code || '');
  const hint = FETCH_CAUSE[code] || '';
  const raw = String(err?.message || 'fetch failed');
  if (hint) return `${raw}（${code}：${hint}）`;
  const extra = cause?.message && cause.message !== raw ? String(cause.message) : '';
  if (code || extra) return `${raw}（${[ code, extra ].filter(Boolean).join('：')}）`;
  return raw;
}

function wrapAgentError(err, { skill, action, status, message, errorCode }) {
  const wrapped = new Error(message);
  wrapped.status = status;
  wrapped.errorCode = errorCode || '';
  wrapped.skill = skill;
  wrapped.action = action;
  const cause = err?.cause;
  wrapped.detail = [ errorCode, cause?.message && cause.message !== message ? cause.message : '' ].filter(Boolean).join(' ');
  if (cause) wrapped.cause = cause;
  if (err?.response && typeof err.response === 'object') wrapped.response = err.response;
  return wrapped;
}

function llmSessionFields(ctx) {
  const session = ctx.state?.llmSession || {};
  const profile = String(session.llm_profile || '').trim().slice(0, 80);
  const maxTokens = Number(session.max_tokens);
  const fields = {};
  if (profile) fields.llm_profile = profile;
  if (Number.isFinite(maxTokens) && maxTokens > 0) fields.max_tokens = Math.min(Math.round(maxTokens), 131072);
  return fields;
}

function consumeSse(buffer, onEvent) {
  const chunks = buffer.split(/\r?\n\r?\n/);
  const rest = chunks.pop() || '';
  for (const chunk of chunks) {
    if (!chunk.trim()) continue;
    let event = 'message';
    const dataLines = [];
    for (const line of chunk.split(/\r?\n/)) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
    }
    if (!dataLines.length) continue;
    let data = {};
    try {
      data = JSON.parse(dataLines.join('\n'));
    } catch {
      data = {};
    }
    onEvent(event, data);
  }
  return rest;
}

function skillContent(skill) {
  const name = String(skill || '');
  if (name.includes('prompt')) return '写提示词';
  if (name.includes('storyboard') || name.includes('outline')) return '拆分镜头';
  if (name.includes('script') || name.includes('novel')) return '生成剧本';
  if (name.includes('profile') || name.includes('asset') || name.includes('desc')) return '资产描述';
  return '模型生成';
}

async function invokeSkill(ctx, options) {
  const { isLocalProfile } = require('./localGate');
  const local = isLocalProfile(ctx.state?.llmSession?.llm_profile);
  let ticket = null;
  if (local) {
    const chain = ctx.state?.localChain || {};
    ticket = await ctx.service.localQueue.acquire({
      projectId: chain.projectId,
      chainId: chain.chainId || `skill:${options?.skill || 'llm'}`,
      chainLabel: chain.chainLabel || '模型任务',
      content: chain.content || skillContent(options?.skill),
      detail: chain.detail || '',
      shotId: chain.shotId,
      engine: 'ollama',
      signal: options?.signal,
    });
  }
  try {
    if (typeof options?.onPace === 'function') return await invokeSkillStream(ctx, options);
    return await invokeSkillJson(ctx, options);
  } finally {
    if (ticket) ctx.service.localQueue.release(ticket);
  }
}

async function invokeSkillStream(ctx, { skill, action, payload, timeoutMs, signal, onPace }) {
  const url = `${platformBase(ctx)}/api/skills/${skill}/invoke-stream`;
  const waitMs = resolveInvokeTimeout(ctx, timeoutMs);
  const session = llmSessionFields(ctx);
  const dispatcher = new Agent({
    headersTimeout: 60000,
    bodyTimeout: waitMs + 30000,
    connectTimeout: 15000,
  });
  let chars = 0;
  try {
    const body = { action, ...(payload || {}), ...session };
    const headers = { 'content-type': 'application/json', 'x-trace-app': 'cartoon' };
    if (body.trace_run_id) headers['x-trace-run-id'] = String(body.trace_run_id);
    if (body.trace_title) headers['x-trace-title'] = encodeURIComponent(String(body.trace_title));
    delete body.trace_run_id;
    delete body.trace_title;
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: linkSignals([ AbortSignal.timeout(waitMs), signal ]),
      dispatcher,
    });
    if (!res.ok || !String(res.headers.get('content-type') || '').includes('text/event-stream')) {
      const data = await res.json().catch(() => ({}));
      const message = data.error || data.message || `Agent HTTP ${res.status}`;
      throw wrapAgentError(null, {
        skill,
        action,
        status: res.status >= 500 ? 502 : res.status,
        message: typeof message === 'string' ? message : `Agent HTTP ${res.status}`,
        errorCode: String(data.code || data.error_code || `HTTP_${res.status}`),
      });
    }
    const reader = res.body?.getReader();
    if (!reader) throw wrapAgentError(null, { skill, action, status: 502, message: 'Agent 没有返回生成流', errorCode: 'NO_STREAM' });
    const decoder = new TextDecoder();
    let pending = '';
    let doneBody = null;
    let failed = '';
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      pending += decoder.decode(chunk.value, { stream: true });
      pending = consumeSse(pending, (event, data) => {
        if (event === 'delta') {
          const text = String(data.text || '');
          chars = text ? text.length : chars + String(data.delta || '').length;
          onPace({ chars, label: '' });
        } else if (event === 'status') {
          onPace({ chars, label: data.label || '' });
        } else if (event === 'done') {
          doneBody = data;
        } else if (event === 'error') {
          failed = data.message || 'Agent 没有完成起草';
        }
      });
      if (failed) {
        await reader.cancel().catch(() => {});
        break;
      }
    }
    if (failed) {
      throw wrapAgentError(null, { skill, action, status: 502, message: failed, errorCode: 'AGENT_STREAM' });
    }
    if (!doneBody) {
      throw wrapAgentError(null, { skill, action, status: 502, message: 'Agent 生成流中断', errorCode: 'AGENT_STREAM' });
    }
    if (doneBody.output?.stoppedReason === 'no_llm' || doneBody.output?.stoppedReason === 'llm_error') {
      const llmErr = wrapAgentError(null, {
        skill,
        action,
        status: 502,
        message: doneBody.output.summary || doneBody.reply || 'Agent 没有完成起草',
        errorCode: String(doneBody.output.stoppedReason),
      });
      llmErr.response = doneBody;
      throw llmErr;
    }
    return doneBody;
  } catch (err) {
    if (err?.skill) throw err;
    if (signal?.aborted) {
      throw wrapAgentError(err, { skill, action, status: 499, message: '已停止', errorCode: 'AGENT_ABORTED' });
    }
    const aborted = err?.name === 'AbortError' || /aborted due to timeout/i.test(String(err?.message || ''));
    const errorCode = aborted ? 'AGENT_TIMEOUT' : String(err?.cause?.code || 'FETCH_FAILED');
    const message = aborted
      ? `Agent 调用超时（${Math.round(waitMs / 1000)} 秒仍未返回，技能 ${skill}/${action}）`
      : `Agent 调用失败：${fetchFailureText(err)}`;
    throw wrapAgentError(err, { skill, action, status: 503, message, errorCode });
  } finally {
    await dispatcher.close().catch(() => {});
  }
}

async function invokeSkillJson(ctx, { skill, action, payload, timeoutMs, signal }) {
  const url = `${platformBase(ctx)}/api/skills/${skill}/invoke`;
  const waitMs = resolveInvokeTimeout(ctx, timeoutMs);
  const session = llmSessionFields(ctx);
  ctx.logger.info(
    '[cartoon] agent POST %s action=%s timeoutMs=%s profile=%s maxTokens=%s',
    url,
    action,
    waitMs,
    session.llm_profile || '',
    session.max_tokens || 0,
  );
  // undici 默认 300 秒收不到响应头就断开，短于技能超时，长调用会变成笼统的 fetch failed
  const dispatcher = new Agent({
    headersTimeout: waitMs + 30000,
    bodyTimeout: waitMs + 30000,
    connectTimeout: 15000,
  });
  try {
    let res;
    try {
      const body = { action, ...(payload || {}), ...session };
      const headers = { 'content-type': 'application/json', 'x-trace-app': 'cartoon' };
      if (body.trace_run_id) headers['x-trace-run-id'] = String(body.trace_run_id);
      if (body.trace_title) headers['x-trace-title'] = encodeURIComponent(String(body.trace_title));
      delete body.trace_run_id;
      delete body.trace_title;
      res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: linkSignals([ AbortSignal.timeout(waitMs), signal ]),
        dispatcher,
      });
    } catch (err) {
      if (signal?.aborted) {
        throw wrapAgentError(err, {
          skill,
          action,
          status: 499,
          message: '已停止',
          errorCode: 'AGENT_ABORTED',
        });
      }
      const aborted = err?.name === 'AbortError' || /aborted due to timeout/i.test(String(err?.message || ''));
      const errorCode = aborted ? 'AGENT_TIMEOUT' : String(err?.cause?.code || 'FETCH_FAILED');
      const message = aborted
        ? `Agent 调用超时（${Math.round(waitMs / 1000)} 秒仍未返回，技能 ${skill}/${action}）`
        : `Agent 调用失败：${fetchFailureText(err)}`;
      ctx.logger.error(
        '[cartoon] agent fetch failed skill=%s action=%s code=%s cause=%s',
        skill,
        action,
        errorCode,
        err?.cause?.message || err?.message,
      );
      throw wrapAgentError(err, { skill, action, status: 503, message, errorCode });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message = data.error || data.message || `Agent HTTP ${res.status}`;
      const httpErr = wrapAgentError(null, {
        skill,
        action,
        status: res.status >= 500 ? 502 : res.status,
        message: typeof message === 'string' ? message : `Agent HTTP ${res.status}`,
        errorCode: String(data.code || data.error_code || `HTTP_${res.status}`),
      });
      httpErr.response = data;
      throw httpErr;
    }
    if (data.output?.stoppedReason === 'no_llm' || data.output?.stoppedReason === 'llm_error') {
      const llmErr = wrapAgentError(null, {
        skill,
        action,
        status: 502,
        message: data.output.summary || data.reply || 'Agent 没有完成起草',
        errorCode: String(data.output.stoppedReason),
      });
      llmErr.response = data;
      throw llmErr;
    }
    return data;
  } finally {
    await dispatcher.close().catch(() => {});
  }
}

function agentBases(ctx) {
  const configured = String(ctx.app.config.agentPlatform?.baseUrl || '').replace(/\/$/, '');
  if (!configured) return [];
  const list = [ configured ];
  if (/127\.0\.0\.1|localhost/.test(configured)) {
    list.push(configured.replace(/127\.0\.0\.1|localhost/, 'host.docker.internal'));
  }
  return list;
}

async function listMediaProfiles(ctx) {
  for (const base of agentBases(ctx)) {
    try {
      const res = await fetch(`${base}/api/media/profiles`, { signal: AbortSignal.timeout(2500) });
      if (!res.ok) continue;
      const data = await res.json().catch(() => ({}));
      return Array.isArray(data.profiles) ? data.profiles : [];
    } catch {
      // 换一个地址再读
    }
  }
  return [];
}

async function recordPromptMemory(ctx, snapshot) {
  const text = JSON.stringify(snapshot);
  let lastError = null;
  for (const base of agentBases(ctx)) {
    try {
      const res = await fetch(`${base}/api/memory/cartoon-prompt-memory/append`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, section: '生成提示词' }),
        signal: AbortSignal.timeout(15000),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastError = new Error(body.error || body.message || `记忆返回 ${res.status}`);
        continue;
      }
      return true;
    } catch (err) {
      lastError = err;
    }
  }
  ctx.logger.warn('[cartoon] 生成提示词记忆没有写下 %s', lastError?.message || '没有可用的 Agent');
  return false;
}

module.exports = { invokeSkill, listMediaProfiles, recordPromptMemory };
