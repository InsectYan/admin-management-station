'use strict';

const { placeTag } = require('./rosterNames');

const VISUAL_KINDS = [ 'character', 'scene', 'prop' ];

function uniqueIds(list) {
  return [ ...new Set((Array.isArray(list) ? list : []).map(id => Number(id)).filter(id => id > 0)) ];
}

function parseFiles(raw) {
  if (Array.isArray(raw)) return raw.map(name => String(name || '')).filter(Boolean);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.map(name => String(name || '')).filter(Boolean) : null;
  } catch {
    return null;
  }
}

function mappingOf(items) {
  const map = new Map();
  (Array.isArray(items) ? items : []).forEach(item => {
    const from = Number(item?.from_id);
    const to = Number(item?.to_id || item?.from_id);
    if (from > 0 && to > 0) map.set(from, to);
  });
  return map;
}

function filesOf(items) {
  const map = new Map();
  (Array.isArray(items) ? items : []).forEach(item => {
    const to = Number(item?.to_id || item?.from_id);
    if (!(to > 0) || !Array.isArray(item?.files)) return;
    const next = item.files.map(name => String(name || '')).filter(Boolean);
    const prev = map.get(to) || [];
    const seen = new Set(prev);
    next.forEach(name => {
      if (seen.has(name)) return;
      seen.add(name);
      prev.push(name);
    });
    map.set(to, prev);
  });
  return map;
}

function remapIds(ids, mapping) {
  const next = [];
  const seen = new Set();
  uniqueIds(ids).forEach(id => {
    const mapped = mapping.has(id) ? mapping.get(id) : id;
    if (!mapped || seen.has(mapped)) return;
    seen.add(mapped);
    next.push(mapped);
  });
  return next;
}

function remapPicks(picks, mapping, filesByTarget, ids) {
  const source = picks && typeof picks === 'object' && !Array.isArray(picks) ? picks : {};
  const next = {};
  uniqueIds(ids).forEach(id => {
    if (filesByTarget.has(id)) {
      next[id] = filesByTarget.get(id).slice();
      return;
    }
    const fromKeys = [ ...mapping.entries() ].filter(([, to]) => to === id).map(([ from ]) => from);
    const names = [];
    const seen = new Set();
    [ id, ...fromKeys ].forEach(key => {
      const list = source[key] ?? source[String(key)];
      (Array.isArray(list) ? list : []).forEach(name => {
        const file = String(name || '');
        if (!file || seen.has(file)) return;
        seen.add(file);
        names.push(file);
      });
    });
    if (names.length) next[id] = names;
  });
  return next;
}

function sceneNameOf(shot, script) {
  const scenes = Array.isArray(script?.scenes) ? script.scenes : [];
  const index = Number(shot?.scene_index);
  const scene = Number.isInteger(index) && index > 0 ? scenes[index - 1] : null;
  return placeTag(scene?.place || scene?.title || scene?.name || shot?.scene_label || '');
}

function sceneAssetId(shot, script, assets) {
  const name = sceneNameOf(shot, script);
  if (!name) return 0;
  const hit = (assets || []).find(asset => (
    !asset.disabled
    && asset.kind === 'scene'
    && (asset.name === name || placeTag(asset.name) === name)
  ));
  return hit ? Number(hit.id) : 0;
}

function scriptSceneIds(script, assets) {
  const names = new Set();
  (script?.places || []).forEach(item => {
    const name = placeTag(typeof item === 'string' ? item : item?.name);
    if (name) names.add(name);
  });
  (script?.scenes || []).forEach(item => {
    const name = placeTag(item?.place || item?.title || item?.name);
    if (name) names.add(name);
  });
  return (assets || [])
    .filter(asset => !asset.disabled && asset.kind === 'scene' && (names.has(asset.name) || names.has(placeTag(asset.name))))
    .map(asset => Number(asset.id));
}

function defaultFiles(asset, pack) {
  const names = pack?.images || [];
  if (asset?.kind !== 'scene') return names.slice();
  const notes = pack?.notes || {};
  const masters = names.filter(name => String(notes[name] || '').includes('场景参考图'));
  if (masters.length) return masters;
  return names.length ? [ names[0] ] : [];
}

module.exports = {
  VISUAL_KINDS,
  uniqueIds,
  parseFiles,
  mappingOf,
  filesOf,
  remapIds,
  remapPicks,
  sceneAssetId,
  scriptSceneIds,
  defaultFiles,
};
