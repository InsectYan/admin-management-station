function rangeEnd(chunk, requireDecimal) {
  const rangeRe = /(\d+(?:\.\d+)?)\s*[秒s]?\s*[—–\-－~～到至]\s*(\d+(?:\.\d+)?)\s*[秒s]?/g;
  let max = 0;
  let match;
  while ((match = rangeRe.exec(chunk))) {
    const start = Number(match[1]);
    const end = Number(match[2]);
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
    if (end <= start || start < 0 || end > 120) continue;
    if (requireDecimal && !match[0].includes('.')) continue;
    if (end > max) max = end;
  }
  return max || null;
}

function declaredSeconds(source) {
  const patterns = [
    /本段视频\s*(\d+(?:\.\d+)?)\s*秒/,
    /【时长】[^【】]{0,40}?(\d+(?:\.\d+)?)\s*秒/,
  ];
  for (const pattern of patterns) {
    const match = source.match(pattern);
    if (!match) continue;
    const sec = Number(match[1]);
    if (sec > 0 && sec <= 120) return sec;
  }
  return null;
}

export const VIDEO_MAX_OPTIONS = [ 5, 10, 15, 20 ];
export const DIALOGUE_EXTRA_OPTIONS = [ 0, 5, 10 ];
export const DEFAULT_VIDEO_MAX_SEC = 15;
export const DEFAULT_DIALOGUE_EXTRA_SEC = 5;

function pickOption(value, options, fallback) {
  const n = Number(value);
  return options.includes(n) ? n : fallback;
}

export function normalizeDurationLimits(input = {}) {
  const videoMax = pickOption(
    input.video_max_sec != null ? input.video_max_sec : input.videoMax,
    VIDEO_MAX_OPTIONS,
    DEFAULT_VIDEO_MAX_SEC,
  );
  const extraRaw = input.dialogue_extra_sec != null ? input.dialogue_extra_sec : input.dialogueExtra;
  const dialogueExtra = extraRaw == null || extraRaw === ''
    ? DEFAULT_DIALOGUE_EXTRA_SEC
    : pickOption(extraRaw, DIALOGUE_EXTRA_OPTIONS, DEFAULT_DIALOGUE_EXTRA_SEC);
  return {
    videoMax,
    dialogueExtra,
    totalMax: videoMax + dialogueExtra,
    video_max_sec: videoMax,
    dialogue_extra_sec: dialogueExtra,
  };
}

export function durationLimitsOf(...sources) {
  const merged = {};
  sources.forEach(source => {
    if (!source || typeof source !== 'object') return;
    if (source.video_max_sec != null && source.video_max_sec !== '') merged.video_max_sec = source.video_max_sec;
    if (source.dialogue_extra_sec != null && source.dialogue_extra_sec !== '') merged.dialogue_extra_sec = source.dialogue_extra_sec;
  });
  return normalizeDurationLimits(merged);
}

export function fitDurationSec(proposed, dialogue, fallback = 10, limits) {
  const caps = normalizeDurationLimits(limits);
  const n = Number(proposed);
  const raw = Number.isFinite(n) ? Math.round(n) : fallback;
  const floor = Math.min(5, caps.videoMax);
  const video = Math.min(caps.videoMax, Math.max(floor, raw));
  const chars = String(dialogue || '').replace(/\s+/g, '').replace(/[「」“”‘’]/g, '').length;
  if (!chars) return video;
  const speech = Math.ceil(chars / 4);
  const withSpeech = Math.max(video, speech);
  const chosen = raw > video ? Math.max(withSpeech, raw) : withSpeech;
  return Math.min(caps.totalMax, chosen);
}

export function promptCoveredMs(text) {
  const source = String(text || '');
  if (!source.trim()) return null;
  const blocks = source.match(/【[^】\n]{0,80}】/g) || [];
  let end = null;
  blocks.forEach(block => {
    const found = rangeEnd(block, false);
    if (found && (!end || found > end)) end = found;
  });
  if (!end) end = rangeEnd(source, true);
  if (!end) end = declaredSeconds(source);
  if (!end) return null;
  return Math.round(end * 1000);
}

export function formatCoveredSeconds(ms) {
  const sec = Math.round(Number(ms) / 100) / 10;
  if (!Number.isFinite(sec) || sec <= 0) return '';
  return Number.isInteger(sec) ? String(sec) : sec.toFixed(1);
}
