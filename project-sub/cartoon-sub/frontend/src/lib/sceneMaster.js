export function isSceneMasterNote(note) {
  return String(note || '').includes('场景参考图');
}

export function defaultRefNames(asset, pack) {
  const names = pack?.images || [];
  if (asset?.kind !== 'scene') return names.slice();
  const notes = pack?.notes || {};
  return names.filter(name => isSceneMasterNote(notes[name]));
}
