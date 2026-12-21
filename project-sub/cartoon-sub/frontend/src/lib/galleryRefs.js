const IMAGE_PACK_CAP = 9;

export function imageSlots(workflow) {
  return (workflow?.images || []).filter(slot => slot.role === 'reference' || slot.role === 'image');
}

export function takesImageGallery(workflow) {
  if (!workflow) return false;
  if (workflow.gallery === true) return true;
  if (workflow.gallery === false) return false;
  if (/反推|改图/.test(String(workflow.name || ''))) return false;
  if (imageSlots(workflow).length) return true;
  return /minimax-h3/i.test(String(workflow.name || '')) || /图生图/.test(String(workflow.name || ''));
}

export function takesVideoGallery(workflow) {
  if (!workflow) return false;
  if (workflow.gallery === true) return true;
  if (workflow.gallery === false) return false;
  const name = String(workflow.name || '');
  return /\[RefMod\]/i.test(name) || /文生视频/.test(name);
}

export function imageGalleryCap(workflow) {
  const slots = imageSlots(workflow);
  if (slots.length) {
    const expanded = slots.find(slot => slot.expand && Number(slot.limit) > 1);
    if (expanded) return Number(expanded.limit);
    return slots.reduce((sum, slot) => sum + (Number(slot.limit) > 0 ? Number(slot.limit) : 1), 0);
  }
  return takesImageGallery(workflow) ? IMAGE_PACK_CAP : 0;
}
