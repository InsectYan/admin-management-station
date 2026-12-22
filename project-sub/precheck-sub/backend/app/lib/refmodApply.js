'use strict';

function fail(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

function nextNodeId(graph) {
  return Object.keys(graph).reduce((max, id) => {
    const value = Number(id);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);
}

function applyRefmod(apiJson, filenames) {
  const graph = JSON.parse(JSON.stringify(apiJson || {}));
  const files = (filenames || []).filter(Boolean).slice(0, 9);
  if (!files.length) fail('请选择至少一个包');
  const video = Object.values(graph).find(node => node?.class_type === 'MiniMaxH3ReferenceToVideo');
  if (video) {
    let nextId = nextNodeId(graph);
    files.forEach((filename, index) => {
      nextId += 1;
      const loaderId = String(nextId);
      graph[loaderId] = { class_type: 'LoadImage', inputs: { image: filename } };
      video.inputs[`ref_images.ref_image_${index}`] = [ loaderId, 0 ];
    });
    return graph;
  }
  const image = Object.values(graph).find(node => node?.class_type === 'MiniMaxH3ImageConditioning');
  if (!image) fail('这份工作流不能挂 RefMod 包');
  const used = Object.keys(image.inputs || {}).reduce((max, key) => {
    const match = key.match(/^images\.image_(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  const room = 16 - used;
  if (room < 1) fail('参考图已经满了，这份工作流最多 16 张');
  let nextId = nextNodeId(graph);
  files.slice(0, room).forEach((filename, index) => {
    nextId += 1;
    const loaderId = String(nextId);
    graph[loaderId] = { class_type: 'LoadImage', inputs: { image: filename } };
    image.inputs[`images.image_${used + index + 1}`] = [ loaderId, 0 ];
  });
  return graph;
}

const POSE_LINE = '动作参考是一张人台线稿，只借用身体动作、重心和镜头角度。人物的脸、衣服和画风以正文和其他参考图为准。不要把人台、线稿和空白脸画进成图。';

function appendPosePrompt(graph) {
  Object.values(graph || {}).forEach(node => {
    if (!node?.inputs) return;
    if (node.class_type !== 'TextEncodeQwenImage21' && node.class_type !== 'MiniMaxH3ImageConditioning') return;
    const prompt = String(node.inputs.prompt || '');
    if (prompt.includes(POSE_LINE)) return;
    node.inputs.prompt = prompt ? `${prompt}\n${POSE_LINE}` : POSE_LINE;
  });
  return graph;
}

function applyPoseImage(apiJson, filename) {
  const graph = apiJson;
  const qwen = Object.values(graph).find(node => node?.class_type === 'TextEncodeQwenImage21');
  const image = Object.values(graph).find(node => node?.class_type === 'MiniMaxH3ImageConditioning');
  const node = qwen || image;
  if (!node) fail('这条生图工作流没有参考图入口，动作参考接不进去');
  if (!node.inputs) node.inputs = {};
  const used = Object.keys(node.inputs).reduce((max, key) => {
    const match = key.match(/^images\.image_(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  if (used >= 16) fail('参考图已经满了，动作参考接不进去');
  const loaderId = String(nextNodeId(graph) + 1);
  graph[loaderId] = { class_type: 'LoadImage', inputs: { image: filename } };
  node.inputs[`images.image_${used + 1}`] = [ loaderId, 0 ];
  return graph;
}

module.exports = { appendPosePrompt, applyPoseImage, applyRefmod };
