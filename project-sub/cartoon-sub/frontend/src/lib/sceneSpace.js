export function assetLook(asset) {
  const description = String(asset?.description || '').trim();
  if (description) return { label: '描述', text: description };
  const setting = String(asset?.consistency_note || '').trim();
  if (!setting) return { label: '', text: '' };
  return {
    label: asset?.kind === 'scene' ? '场景设定' : '设定说明',
    text: setting,
  };
}

export function sceneSubmitText(asset) {
  if (!asset || asset.kind !== 'scene') return '';
  const look = assetLook(asset);
  if (!look.text) return '';
  return `${look.label}：${look.text}`;
}

export function assetSubmitText(asset) {
  if (!asset) return '';
  if (asset.kind === 'scene') return sceneSubmitText(asset);
  const look = assetLook(asset);
  if (!look.text) return '';
  return `${look.label}：${look.text}`;
}

export function scenePromptText(asset, assets) {
  if (!asset || asset.kind !== 'scene') return '';
  const list = Array.isArray(assets) ? assets : [];
  const parent = list.find(item => item && item.id === asset.parent_asset_id);
  const lines = [];
  const look = assetLook(asset);
  if (look.text) lines.push(`${look.label}：${look.text}`);
  const map = String(parent?.overhead_note || '').trim();
  if (parent && map) {
    lines.push(`空间总图（${parent.name}）：${map}。只用来判断房间相对位置，不要把其他房间的家具写进这一镜。`);
  }
  const overhead = String(asset.overhead_note || '').trim();
  if (overhead) lines.push(`本空间俯视：${overhead}`);
  const grid = String(asset.grid_camera_note || '').trim();
  if (grid) lines.push(`九宫格说明：${grid}`);
  return lines.join('\n');
}

export function sceneSpaceText(asset, assets) {
  return scenePromptText(asset, assets);
}
