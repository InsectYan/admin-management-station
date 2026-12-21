'use strict';

const IMAGE_PACK_CAP = 9;

function graphHas(apiJson, classType) {
  let graph = apiJson;
  if (typeof graph === 'string') {
    try { graph = JSON.parse(graph); } catch { graph = {}; }
  }
  return Object.values(graph || {}).some(node => node?.class_type === classType);
}

function imageSlots(choice) {
  return (choice?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
}

function takesImageGallery(choice, apiJson) {
  if (!choice || choice.media === 'video' || choice.media === 'director') return false;
  if (/反推|改图/.test(String(choice.name || ''))) return false;
  if (imageSlots(choice).length) return true;
  if (apiJson && graphHas(apiJson, 'MiniMaxH3ImageConditioning')) return true;
  return /minimax-h3/i.test(String(choice.name || ''));
}

function takesVideoGallery(choice, apiJson) {
  if (!choice || choice.media === 'image' || choice.media === 'director') return false;
  if (/\[refmod\]/i.test(String(choice.name || ''))) return true;
  if (apiJson && graphHas(apiJson, 'MiniMaxH3ReferenceToVideo')) return true;
  return false;
}

function isPlainTextVideo(choice) {
  const name = String(choice?.name || '');
  return choice?.media === 'video' && /文生视频/.test(name) && !/\[refmod\]/i.test(name);
}

function refmodTwinName(name) {
  const base = String(name || '').replace(/\s*\[RefMod\]\s*$/i, '').trim();
  return base ? `${base}[RefMod]` : '';
}

function findRefmodTwin(rows, choice) {
  const twin = refmodTwinName(choice?.name);
  if (!twin) return null;
  return (rows || []).find(item => item.media === 'video' && String(item.name || '') === twin) || null;
}

function imageGalleryCap(choice) {
  const slots = imageSlots(choice);
  if (slots.length) {
    const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
    if (expanded) return Number(expanded.limit);
    return slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
  }
  return takesImageGallery(choice) ? IMAGE_PACK_CAP : 0;
}

function pictureIndexes(prompt) {
  const pictures = new Set();
  const re = /<Picture\s+(\d+)\s*>/g;
  let match;
  while ((match = re.exec(String(prompt || '')))) pictures.add(Number(match[1]));
  return pictures;
}

function linkedLoadImages(graph, node, keyRe) {
  return Object.entries(node?.inputs || {}).filter(([ key, value ]) => {
    if (!keyRe.test(key) || !Array.isArray(value)) return false;
    const loader = graph[String(value[0])];
    const name = String(loader?.inputs?.image || '').split(/[/\\]/).pop();
    return loader?.class_type === 'LoadImage' && name && name !== 'reference.png';
  }).length;
}

function assertReferenceGraph(graph, expected) {
  const video = Object.values(graph || {}).find(item => item?.class_type === 'MiniMaxH3ReferenceToVideo');
  const image = Object.values(graph || {}).find(item => item?.class_type === 'MiniMaxH3ImageConditioning');
  const node = video || image;
  if (!node) {
    const error = new Error('提交给 ComfyUI 的工作流没有参考图入口，RefMod 图片不会被引用');
    error.status = 400;
    throw error;
  }
  const linked = video
    ? linkedLoadImages(graph, video, /^ref_images\.ref_image_\d+$/)
    : linkedLoadImages(graph, image, /^images\.image_\d+$/);
  const pictures = pictureIndexes(node.inputs?.prompt);
  const missing = [];
  for (let index = 1; index <= expected; index += 1) {
    if (!pictures.has(index)) missing.push(index);
  }
  if (linked !== expected || missing.length) {
    const error = new Error(`参考图没有完整接进 ComfyUI：工作流接上 ${linked} 张，提示词标了 ${pictures.size} 张，这次要交 ${expected} 张`);
    error.status = 400;
    throw error;
  }
}

module.exports = {
  IMAGE_PACK_CAP,
  takesImageGallery,
  takesVideoGallery,
  isPlainTextVideo,
  findRefmodTwin,
  imageGalleryCap,
  imageSlots,
  assertReferenceGraph,
};
