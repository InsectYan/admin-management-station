export function sceneSpaceText(asset, assets) {
  if (!asset || asset.kind !== 'scene') return '';
  const list = Array.isArray(assets) ? assets : [];
  const parent = list.find(item => item && item.id === asset.parent_asset_id);
  const lines = [];
  const map = String(parent?.overhead_note || '').trim();
  if (parent && map) {
    lines.push(`空间总图（${parent.name}）：${map}。只用来判断房间相对位置，不要把其他房间的家具写进这一镜。`);
  }
  const overhead = String(asset.overhead_note || '').trim();
  if (overhead) lines.push(`本空间俯视：${overhead}`);
  const grid = String(asset.grid_camera_note || '').trim();
  if (grid) lines.push(`机位：${grid}。选择空间和物品位置时按对应机位写。默认参考图只锁母镜头，另勾的图集按各自说明使用。`);
  return lines.join('\n');
}
