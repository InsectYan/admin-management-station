'use strict';

function assetLook(asset) {
  const description = String(asset?.description || '').trim();
  if (description) return { label: asset?.kind === 'scene' ? '母镜头提示词' : '描述', text: description };
  const setting = String(asset?.consistency_note || '').trim();
  if (!setting) return { label: '', text: '' };
  return {
    label: asset?.kind === 'scene' ? '场景设定' : '设定说明',
    text: setting,
  };
}

function galleryNotes(notes) {
  return (Array.isArray(notes) ? notes : [])
    .map(item => String(item || '').trim())
    .filter(Boolean);
}

function sceneSubmitText(asset) {
  if (!asset || asset.kind !== 'scene') return '';
  const look = assetLook(asset);
  if (!look.text) return '';
  return `${look.label}：${look.text}`;
}

function assetSubmitText(asset) {
  if (!asset) return '';
  if (asset.kind === 'scene') return sceneSubmitText(asset);
  const look = assetLook(asset);
  if (!look.text) return '';
  return `${look.label}：${look.text}`;
}

function scenePromptText(asset, parent, options = {}) {
  if (!asset || asset.kind !== 'scene') return '';
  const lines = [];
  const gallery = galleryNotes(options.galleryNotes);
  const description = String(asset.description || '').trim();
  if (gallery.length) {
    lines.push(`图集：${gallery.join('、')}`);
    if (description) lines.push(`母镜头提示词：${description}`);
  } else {
    const look = assetLook(asset);
    if (look.text) lines.push(`${look.label}：${look.text}`);
  }
  const map = String(parent?.overhead_note || '').trim();
  const parentName = String(parent?.name || '').trim();
  if (parent && map) {
    lines.push(`空间总图（${parentName}）：${map}。只用来判断房间相对位置，不要把其他房间的家具写进这一镜。`);
  }
  const overhead = String(asset.overhead_note || '').trim();
  if (overhead) lines.push(`本空间俯视：${overhead}`);
  const grid = String(asset.grid_camera_note || '').trim();
  if (grid) lines.push(`九宫格提示词：${grid}`);
  return lines.join('\n');
}

function assetPromptText(asset, parent, options = {}) {
  if (!asset || asset.disabled) return '';
  const kind = asset.kind === 'scene' ? '场景' : (asset.kind === 'prop' ? '道具' : '人物');
  const name = String(asset.name || '').trim();
  if (!name) return '';
  const gallery = galleryNotes(options.galleryNotes);
  let body = '';
  if (asset.kind === 'scene') {
    body = scenePromptText(asset, parent, options);
  } else {
    const lines = [];
    if (gallery.length) lines.push(`图集：${gallery.join('、')}`);
    const description = String(asset.description || '').trim();
    if (gallery.length) {
      if (description) lines.push(`描述：${description}`);
    } else {
      const look = assetSubmitText(asset);
      if (look) lines.push(look);
    }
    body = lines.join('\n');
  }
  if (!body) return '';
  return `${kind}「${name}」\n${body}`;
}

function sceneSpaceText(asset, parent, options = {}) {
  return scenePromptText(asset, parent, options);
}

function matchSceneAssets(assets, text, label) {
  const source = `${label || ''}\n${text || ''}`;
  const scenes = (Array.isArray(assets) ? assets : [])
    .filter(item => item && item.kind === 'scene' && !item.disabled && String(item.name || '').trim());
  const named = scenes.filter(item => source.includes(String(item.name).trim()));
  if (named.length) return named;
  const place = String(label || '').trim();
  if (!place) return [];
  return scenes.filter(item => {
    const name = String(item.name).trim();
    return place.includes(name) || name.includes(place);
  });
}

async function assertSceneParent(ctx, Model, field, selfId, parentId, projectId) {
  const parent = Number(parentId) || 0;
  if (!parent) return null;
  if (selfId && Number(selfId) === parent) ctx.throw(400, '不能把场景关联到自己');
  const seen = new Set();
  if (selfId) seen.add(Number(selfId));
  let cursor = parent;
  while (cursor) {
    if (seen.has(cursor)) ctx.throw(400, '上级场景不能绕成环');
    seen.add(cursor);
    const row = await Model.findByPk(cursor);
    if (!row || row.kind !== 'scene' || row.disabled) ctx.throw(400, '上级场景不存在');
    if (projectId && row.project_id && Number(row.project_id) !== Number(projectId)) {
      ctx.throw(400, '上级场景不在这个项目里');
    }
    cursor = Number(row[field]) || 0;
  }
  return parent;
}

module.exports = {
  assetLook,
  sceneSubmitText,
  assetSubmitText,
  scenePromptText,
  assetPromptText,
  sceneSpaceText,
  matchSceneAssets,
  assertSceneParent,
};
