'use strict';

const FACE = 'MiniMaxH3VideoFaceRefine';

function entries(graph) {
  return Object.entries(graph || {}).filter(([, node]) => node && typeof node === 'object' && node.class_type);
}

function isLink(value) {
  return Array.isArray(value) && value.length >= 2 && value[0] != null && value[0] !== '';
}

function copyLink(link) {
  return [ String(link[0]), Number(link[1]) || 0 ];
}

function nextId(graph) {
  const max = Object.keys(graph).reduce((n, key) => Math.max(n, Number(key) || 0), 0);
  return String(max + 1);
}

function modelLink(graph) {
  const prefer = [ 'BasicGuider', 'KSampler', 'KSamplerAdvanced', 'MiniMaxH3PDDAccApply' ];
  for (const name of prefer) {
    const found = entries(graph).find(([, node]) => node.class_type === name && isLink(node.inputs?.model));
    if (found) return copyLink(found[1].inputs.model);
  }
  const loader = entries(graph).find(([, node]) => node.class_type === 'UNETLoader');
  return loader ? [ loader[0], 0 ] : null;
}

function clipLink(graph) {
  const cond = entries(graph).find(([, node]) => (
    node.class_type === 'MiniMaxH3ImageToVideo' || node.class_type === 'MiniMaxH3ReferenceToVideo'
  ) && isLink(node.inputs?.clip));
  if (cond) return copyLink(cond[1].inputs.clip);
  const text = entries(graph).find(([, node]) => node.class_type === 'CLIPTextEncode' && isLink(node.inputs?.clip));
  if (text) return copyLink(text[1].inputs.clip);
  const loader = entries(graph).find(([, node]) => node.class_type === 'CLIPLoader');
  return loader ? [ loader[0], 0 ] : null;
}

function audioVaeLink(graph) {
  const loader = entries(graph).find(([, node]) => (
    node.class_type === 'VAELoader' && /audio/i.test(String(node.inputs?.vae_name || ''))
  ));
  return loader ? [ loader[0], 0 ] : null;
}

function promptOf(graph) {
  const cond = entries(graph).find(([, node]) => (
    node.class_type === 'MiniMaxH3ImageToVideo' || node.class_type === 'MiniMaxH3ReferenceToVideo'
  ));
  const typed = cond && typeof cond[1].inputs?.prompt === 'string' ? cond[1].inputs.prompt : '';
  if (typed.trim()) return typed.trim().slice(0, 2000);
  const clip = entries(graph).find(([, node]) => node.class_type === 'CLIPTextEncode' && typeof node.inputs?.text === 'string');
  const text = String(clip?.[1].inputs.text || '').trim();
  return (text || 'a person, face close-up').slice(0, 2000);
}

function seedOf(graph) {
  const noise = entries(graph).find(([, node]) => node.class_type === 'RandomNoise');
  const n = Number(noise?.[1].inputs?.noise_seed);
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

const IMAGE_PASS = {
  ImageScaleBy: 'image',
  ImageScale: 'image',
};

function decodeChain(graph, link) {
  let current = link;
  let hook = null;
  const seen = new Set();
  while (isLink(current)) {
    const id = String(current[0]);
    if (seen.has(id)) return null;
    seen.add(id);
    const node = graph[id];
    if (!node) return null;
    if (node.class_type === FACE || node.class_type === 'VAEDecode') return { id, node, hook };
    const key = IMAGE_PASS[node.class_type];
    if (!key || !isLink(node.inputs?.[key])) return null;
    hook = { node, key };
    current = node.inputs[key];
  }
  return null;
}

function faceNode(graph, decodeId, decode, enabled) {
  const vae = decode.inputs?.vae;
  const model = modelLink(graph);
  const clip = clipLink(graph);
  const audio = audioVaeLink(graph);
  if (!isLink(vae) || !model || !clip || !audio) return null;
  return {
    class_type: FACE,
    inputs: {
      images: [ String(decodeId), 0 ],
      model,
      vae: copyLink(vae),
      audio_vae: audio,
      clip,
      enabled: enabled === true,
      prompt: promptOf(graph),
      seed: seedOf(graph),
    },
  };
}

function applyVideoFace(graph, enabled) {
  const nodes = entries(graph);
  if (!nodes.length) return { applied: false, reason: 'empty' };
  if (nodes.some(([, node]) => node.class_type === 'MiniMaxH3Director')) {
    return { applied: false, reason: 'director' };
  }
  const creates = nodes.filter(([, node]) => node.class_type === 'CreateVideo');
  if (!creates.length) return { applied: false, reason: 'no-video' };
  let wired = 0;
  for (const [, create] of creates) {
    const images = create.inputs?.images;
    if (!isLink(images)) continue;
    const chain = decodeChain(graph, images);
    if (!chain) continue;
    if (chain.node.class_type === FACE) {
      chain.node.inputs.enabled = enabled === true;
      wired += 1;
      continue;
    }
    if (chain.node.class_type !== 'VAEDecode') continue;
    const built = faceNode(graph, chain.id, chain.node, enabled);
    if (!built) return { applied: false, reason: 'unwired' };
    const id = nextId(graph);
    graph[id] = built;
    if (chain.hook) chain.hook.node.inputs[chain.hook.key] = [ id, 0 ];
    else create.inputs.images = [ id, 0 ];
    wired += 1;
  }
  if (!wired) return { applied: false, reason: 'unwired' };
  return { applied: true };
}

module.exports = { applyVideoFace, FACE };
