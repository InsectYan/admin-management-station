'use strict';

function flagged(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

function denseVideoOn(payload) {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    if (payload.dense_video_prompt != null) return flagged(payload.dense_video_prompt);
    return flagged(payload.dense_prompt);
  }
  return flagged(payload);
}

function denseFrameOn(payload) {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    if (payload.dense_frame_prompt != null) return flagged(payload.dense_frame_prompt);
    return flagged(payload.dense_prompt);
  }
  return flagged(payload);
}

function densePromptOn(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return denseVideoOn(value) || denseFrameOn(value);
  }
  return flagged(value);
}

function promptSkillOf(payload, part) {
  const frame = part === 'frame_start' || part === 'frame_end';
  const dense = frame ? denseFrameOn(payload) : denseVideoOn(payload);
  return dense ? 'cartoon-dense-prompt-skill' : 'cartoon-prompt-skill';
}

function denseColumns(payload) {
  const video = denseVideoOn(payload);
  const frame = denseFrameOn(payload);
  return {
    dense_video_prompt: video,
    dense_frame_prompt: frame,
    dense_prompt: video || frame,
  };
}

module.exports = {
  densePromptOn,
  denseVideoOn,
  denseFrameOn,
  promptSkillOf,
  denseColumns,
};
