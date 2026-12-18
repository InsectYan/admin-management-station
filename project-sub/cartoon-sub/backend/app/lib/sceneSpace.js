'use strict';

function sceneSpaceText(asset, parent) {
  if (!asset || asset.kind !== 'scene') return '';
  const lines = [];
  const map = String(parent?.overhead_note || '').trim();
  const parentName = String(parent?.name || '').trim();
  if (parent && map) {
    lines.push(`空间总图（${parentName}）：${map}。只用来判断房间相对位置，不要把其他房间的家具写进这一镜。`);
  }
  const overhead = String(asset.overhead_note || '').trim();
  if (overhead) lines.push(`本空间俯视：${overhead}`);
  const grid = String(asset.grid_camera_note || '').trim();
  if (grid) lines.push(`机位：${grid}。选择空间和物品位置时按对应机位写。默认参考图只锁母镜头，另勾的图集按各自说明使用。`);
  return lines.join('\n');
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
  sceneSpaceText,
  matchSceneAssets,
  assertSceneParent,
};
