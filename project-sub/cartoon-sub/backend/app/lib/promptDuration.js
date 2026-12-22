'use strict';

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

const MIN_DURATION_SEC = 5;
const VIDEO_MAX_SEC = 15;
const TOTAL_MAX_SEC = 20;
const DIALOGUE_EXTRA_SEC = 5;
const SPEECH_CHARS_PER_SEC = 4;
const VIDEO_MAX_OPTIONS = [ 5, 10, 15, 20 ];
const DIALOGUE_EXTRA_OPTIONS = [ 0, 5, 10 ];

function pickOption(value, options, fallback) {
  const n = Number(value);
  return options.includes(n) ? n : fallback;
}

function normalizeDurationLimits(input = {}) {
  const videoMax = pickOption(
    input.video_max_sec != null ? input.video_max_sec : input.videoMax,
    VIDEO_MAX_OPTIONS,
    VIDEO_MAX_SEC,
  );
  const extraRaw = input.dialogue_extra_sec != null ? input.dialogue_extra_sec : input.dialogueExtra;
  const dialogueExtra = extraRaw == null || extraRaw === ''
    ? DIALOGUE_EXTRA_SEC
    : pickOption(extraRaw, DIALOGUE_EXTRA_OPTIONS, DIALOGUE_EXTRA_SEC);
  return {
    videoMax,
    dialogueExtra,
    totalMax: videoMax + dialogueExtra,
    video_max_sec: videoMax,
    dialogue_extra_sec: dialogueExtra,
  };
}

function durationLimitsOf(...sources) {
  const merged = {};
  sources.forEach(source => {
    if (!source || typeof source !== 'object') return;
    if (source.video_max_sec != null && source.video_max_sec !== '') merged.video_max_sec = source.video_max_sec;
    if (source.dialogue_extra_sec != null && source.dialogue_extra_sec !== '') merged.dialogue_extra_sec = source.dialogue_extra_sec;
  });
  return normalizeDurationLimits(merged);
}

function durationColumns(input) {
  const limits = durationLimitsOf(input);
  return {
    video_max_sec: limits.video_max_sec,
    dialogue_extra_sec: limits.dialogue_extra_sec,
  };
}

function clampDurationSec(value, fallback = 10, limits) {
  const caps = normalizeDurationLimits(limits);
  const n = Number(value);
  const floor = Math.min(MIN_DURATION_SEC, caps.videoMax);
  if (!Number.isFinite(n)) return Math.min(caps.videoMax, Math.max(floor, fallback));
  return Math.min(caps.videoMax, Math.max(floor, Math.round(n)));
}

function speechSeconds(dialogue) {
  const chars = String(dialogue || '').replace(/\s+/g, '').replace(/[「」“”‘’]/g, '').length;
  if (!chars) return 0;
  return Math.ceil(chars / SPEECH_CHARS_PER_SEC);
}

/** 动作秒数收在 5 到视频时长上限。没有对白就停在这里。有对白时，说不完的部分按允许延时补到总时长。 */
function fitDurationSec(proposed, dialogue, fallback = 10, limits) {
  const caps = normalizeDurationLimits(limits);
  const n = Number(proposed);
  const raw = Number.isFinite(n) ? Math.round(n) : fallback;
  const video = clampDurationSec(raw, fallback, caps);
  const speech = speechSeconds(dialogue);
  if (!speech) return video;
  const withSpeech = Math.max(video, speech);
  const chosen = raw > video ? Math.max(withSpeech, raw) : withSpeech;
  return Math.min(caps.totalMax, chosen);
}

/** 视频提示词时间轴覆盖到的秒数，换算成毫秒。没有时间轴时返回 null。 */
function promptCoveredMs(text) {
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

module.exports = {
  promptCoveredMs,
  clampDurationSec,
  fitDurationSec,
  speechSeconds,
  normalizeDurationLimits,
  durationLimitsOf,
  durationColumns,
  VIDEO_MAX_OPTIONS,
  DIALOGUE_EXTRA_OPTIONS,
  VIDEO_MAX_SEC,
  DIALOGUE_EXTRA_SEC,
  TOTAL_MAX_SEC,
};
