import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { request, resolveApiBase } from '../../services/apiConfig.js';
import { useRegionLoad } from '../../lib/useRegionLoad.js';
import { collapseFrameStyle } from '../../lib/framePrompt.js';
import { h3ImageSizeOptions } from '../../lib/h3ImageSize.js';
import { defaultRefNames } from '../../lib/sceneMaster.js';
import { takesImageGallery, takesVideoGallery } from '../../lib/galleryRefs.js';

export function installShotGeneratePart1(box) {
  const { props } = box;
  const { run: runRegionLoad } = useRegionLoad();
  const readOnly = computed(() => props.mode === 'detail');
  const formTab = ref(props.surface === 'frames'
    ? 'frame-text'
    : (props.initialTab === 'frames' ? 'frames' : (props.initialTab === 'image' ? 'image' : 'text')));
  const route = useRoute();
  const router = useRouter();
  const shot = ref(null);
  const chapterTitle = ref('');
  const promptText = ref('');
  const frameStartText = ref('');
  const frameEndText = ref('');
  const imageFrame = ref('start');
  const frameWorkflowId = ref(null);
  const frameWidth = ref(768);
  const frameHeight = ref(768);
  const frameSeed = ref(null);
  const frameSeedField = ref(null);
  const projectStyle = ref(null);
  const framePrompt = computed({
    get() { return imageFrame.value === 'end' ? frameEndText.value : frameStartText.value; },
    set(value) {
      if (imageFrame.value === 'end') frameEndText.value = value;
      else frameStartText.value = value;
    },
  });
  const negativeText = ref('');
  const shotSizes = ref([ '中景' ]);
  const cameraMoves = ref([ '固定' ]);
  const sizeOptions = ref([ '极远景', '远景', '全景', '中景', '近景', '特写', '大特写' ]);
  const moveOptions = ref([ '固定', '推', '急推', '拉', '急拉', '摇', '移', '跟', '升', '降', '甩', '震颤', '旋转' ]);
  const media = ref('video');
  const durationSec = ref(10);
  const faceRefine = ref(true);
  const workflowId = ref(null);
  const videoWorkflowId = ref(null);
  const imageWorkflowId = ref(null);
  const contracts = ref({});
  const IMAGE_TYPES = new Set([ 'image/png', 'image/jpeg', 'image/webp' ]);
  const files = reactive({});
  const imageLists = reactive({});
  const generating = ref(false);
  const packs = ref([]);
  const projectAssets = ref([]);
  const assetIds = ref([]);
  const assetMarks = ref([]);
  box.savedAssetKey = '';
  box.assetSaveTimer = null;
  function assetKey(ids) {
    return [ ...(ids || []) ].map(id => Number(id)).filter(id => id > 0).sort((a, b) => a - b).join(',');
  }
  const refmodPicks = ref({});
  const savingAssets = ref(false);
  const refmodDetailOpen = ref(false);
  const refmodDetail = ref(null);
  box.pollTimer = null;
  box.pollToken = 0;
  box.heldProjectId = '';
  function projectKey() {
    const live = String(route.params.id || '');
    if (live) box.heldProjectId = live;
    return box.heldProjectId;
  }
  const projectId = computed(() => projectKey());
  const shotId = computed(() => props.shotIdOverride || route.params.shotId || route.query.shot);
  const inWorkbench = computed(() => route.name === 'workbench');
  const choices = computed(() => (contracts.value.workflows || []).filter(item => item.media === media.value));
  const imageWorkflows = computed(() => (contracts.value.workflows || []).filter(item => item.media === 'image'));
  const frameTextWorkflows = computed(() => imageWorkflows.value.filter(item => !String(item.name || '').includes('图生图')));
  const frameEditWorkflows = computed(() => imageWorkflows.value.filter(item => String(item.name || '').includes('图生图')));
  const frameWorkflow = computed(() => imageWorkflows.value.find(item => item.id === frameWorkflowId.value) || null);
  const frameWorkflowIsEdit = computed(() => String(frameWorkflow.value?.name || '').includes('图生图'));
  const frameWorkflowTakesGallery = computed(() => takesImageGallery(frameWorkflow.value));
  const frameH3 = computed(() => /minimax/i.test(String(frameWorkflow.value?.name || '')));
  const frameSizeOptions = computed(() => h3ImageSizeOptions(
    frameWidth.value,
    frameHeight.value,
    frameWorkflowIsEdit.value || (Number(frameWidth.value) === 0 && Number(frameHeight.value) === 0),
  ));
  const frameSizeChoice = computed({
    get() { return `${Number(frameWidth.value) || 0}x${Number(frameHeight.value) || 0}`; },
    set(value) {
      const found = frameSizeOptions.value.find(item => item.value === value);
      if (!found) return;
      frameWidth.value = found.width;
      frameHeight.value = found.height;
    },
  });
  const selected = computed(() => choices.value.find(item => item.id === workflowId.value) || null);
  const slots = computed(() => selected.value?.images || []);
  const pictureSlots = computed(() => slots.value.filter(slot => slot.role !== 'audio'));
  const audioSlots = computed(() => slots.value.filter(slot => slot.role === 'audio'));
  const voicePicks = reactive({});
  const voicedCharacters = computed(() => projectAssets.value.filter(item => (
    item.kind === 'character' && !item.disabled && String(item.voice_key || '').trim()
  )));
  const needsRefmod = computed(() => String(selected.value?.name || '').includes('[RefMod]'));
  const usesGallery = computed(() => (
    media.value === 'video' ? takesVideoGallery(selected.value) : takesImageGallery(selected.value)
  ));
  const visualAssets = computed(() => projectAssets.value.filter(item => [ 'character', 'scene', 'prop' ].includes(item.kind) && !item.disabled));
  const assetGroups = computed(() => [
    { kind: 'character', label: '角色', items: visualAssets.value.filter(item => item.kind === 'character') },
    { kind: 'scene', label: '场景', items: visualAssets.value.filter(item => item.kind === 'scene') },
    { kind: 'prop', label: '道具', items: visualAssets.value.filter(item => item.kind === 'prop') },
  ].filter(group => group.items.length));
  const linkedVoices = computed(() => selectedAssets.value.filter(item => (
    item.kind === 'character' && String(item.voice_key || '').trim()
  )));
  const selectedAssets = computed(() => assetIds.value
    .map(id => visualAssets.value.find(item => item.id === id))
    .filter(Boolean));
  function storedAssetUrls(asset) {
    return [ asset?.reference_path, ...String(asset?.angle_paths || '').split('\n') ]
      .map(item => String(item || '').trim())
      .filter(item => item.startsWith('/projects/'));
  }
  const linkedSheets = computed(() => {
    const rows = [];
    selectedAssets.value.forEach(asset => {
      storedAssetUrls(asset).forEach(item => {
        rows.push({
          key: `${asset.id}-${item}`,
          name: asset.name,
          kind: asset.kind,
          url: `${resolveApiBase()}${item}`,
        });
      });
    });
    return rows;
  });
  const linkedPreview = computed(() => linkedSheets.value.map(item => item.url));
  const assetsLocked = computed(() => {
    const fields = shot.value?.overridden_fields;
    return Array.isArray(fields) && fields.includes('assets');
  });
  function mentionedVisualIds(text, assets, kinds = [ 'character', 'scene' ]) {
    const allow = new Set(kinds);
    const catalog = assets
      .filter(asset => allow.has(asset.kind) && String(asset.name || '').trim())
      .slice()
      .sort((a, b) => b.name.length - a.name.length);
    const source = String(text || '');
    const occupied = [];
    const ids = [];
    catalog.forEach(asset => {
      let from = 0;
      while (from < source.length) {
        const at = source.indexOf(asset.name, from);
        if (at < 0) break;
        const end = at + asset.name.length;
        const overlap = occupied.some(span => at < span.end && end > span.start);
        if (!overlap) {
          occupied.push({ start: at, end });
          ids.push(asset.id);
          break;
        }
        from = at + 1;
      }
    });
    return ids;
  }
  const lockVisuals = computed(() => {
    const ids = [];
    assetIds.value.forEach(id => {
      const asset = visualAssets.value.find(item => item.id === id);
      if ((asset?.kind === 'character' || asset?.kind === 'scene') && !ids.includes(id)) ids.push(id);
    });
    if (!assetsLocked.value) {
      const text = [ shot.value?.description, shot.value?.dialogue, promptText.value, frameStartText.value, frameEndText.value, negativeText.value ]
        .filter(Boolean)
        .join('\n');
      mentionedVisualIds(text, visualAssets.value).forEach(id => {
        if (!ids.includes(id)) ids.push(id);
      });
    }
    return ids.map(id => visualAssets.value.find(item => item.id === id)).filter(Boolean);
  });
  const frameAssetIds = reactive({ start: [], end: [] });
  const frameAssetTouched = reactive({ start: false, end: false });
  const frameRefPicks = reactive({ start: {}, end: {} });
  box.restoreFrameSize = null;
  function assetsFromIds(ids) {
    return (ids || []).map(id => visualAssets.value.find(item => item.id === id)).filter(Boolean);
  }
  function mentionedAssets(text) {
    return assetsFromIds(mentionedVisualIds(text, visualAssets.value, [ 'character', 'scene', 'prop' ]));
  }
  function syncFrameAssets(side) {
    if (frameAssetTouched[side]) return;
    const text = side === 'end' ? frameEndText.value : frameStartText.value;
    frameAssetIds[side] = mentionedAssets(text).map(item => item.id);
  }
  const frameSideAssetIds = computed({
    get() {
      const side = imageFrame.value === 'end' ? 'end' : 'start';
      return frameAssetIds[side];
    },
    set(ids) {
      const side = imageFrame.value === 'end' ? 'end' : 'start';
      frameAssetTouched[side] = true;
      frameAssetIds[side] = (Array.isArray(ids) ? ids : []).map(id => Number(id)).filter(id => id > 0);
    },
  });
  const frameUsedAssets = computed(() => assetsFromIds(frameSideAssetIds.value));
  const frameLinkedSheets = computed(() => {
    const rows = [];
    frameUsedAssets.value.forEach(asset => {
      storedAssetUrls(asset).forEach(item => {
        rows.push({
          key: `${asset.id}-${item}`,
          name: asset.name,
          kind: asset.kind,
          url: `${resolveApiBase()}${item}`,
        });
      });
    });
    return rows;
  });
  const frameLinkedPreview = computed(() => frameLinkedSheets.value.map(item => item.url));
  const conditionAssets = computed(() => (media.value === 'video' ? lockVisuals.value : mentionedAssets(activePrompt.value)));
  function packOf(assetId) {
    return packs.value.find(item => item.asset_id === assetId) || null;
  }
  function pickedNames(assetId, pack) {
    const names = pack?.images || [];
    const picked = refmodPicks.value[String(assetId)];
    if (Array.isArray(picked)) {
      const allow = new Set(picked);
      return names.filter(name => allow.has(name));
    }
    const asset = projectAssets.value.find(item => item.id === assetId);
    return defaultRefNames(asset, pack);
  }
  function setRefmodPick(assetId, name, checked) {
    const pack = packOf(assetId);
    const names = pack?.images || [];
    const next = new Set(pickedNames(assetId, pack));
    if (checked) next.add(name);
    else next.delete(name);
    refmodPicks.value = {
      ...refmodPicks.value,
      [String(assetId)]: names.filter(item => next.has(item)),
    };
  }
  function refmodFilesPayload() {
    const out = {};
    assetIds.value.forEach(id => {
      const pack = packOf(id);
      if (!pack?.images?.length) return;
      out[id] = pickedNames(id, pack);
    });
    return out;
  }
  const refmodChoices = computed(() => selectedAssets.value.map(asset => {
    const pack = packOf(asset.id);
    if (!pack?.images?.length) return null;
    const picked = new Set(pickedNames(asset.id, pack));
    return {
      id: asset.id,
      name: asset.name,
      kind: asset.kind,
      images: pack.images.map(name => ({
        name,
        note: pack.notes?.[name] || '',
        url: packFileUrl(pack, name),
        checked: picked.has(name),
      })),
    };
  }).filter(Boolean));
  const picturePlan = computed(() => {
    let cursor = 1;
    return lockVisuals.value.map(asset => {
      const pack = packOf(asset.id);
      const names = pack ? pickedNames(asset.id, pack) : [];
      const count = names.length;
      const hasPack = Boolean(pack?.images?.length);
      const from = count ? cursor : 0;
      if (count) cursor += count;
      return {
        id: asset.id,
        name: asset.name,
        kind: asset.kind,
        count,
        hasPack,
        from,
        to: count ? from + count - 1 : 0,
        images: names.map(name => ({
          name,
          note: pack?.notes?.[name] || '',
          url: packFileUrl(pack, name),
        })),
      };
    });
  });
  const refmodDetailTitle = computed(() => (
    refmodDetail.value ? `${kindLabel(refmodDetail.value.kind)}「${refmodDetail.value.name}」` : 'RefMod'
  ));
  const chapterScript = ref({ characters: [], places: [] });
  const stageNotes = reactive({ characters: {}, places: {} });
  const stageRows = computed(() => {
    const rows = [];
    (chapterScript.value.characters || []).forEach(person => {
      if (!person?.name) return;
      rows.push({ key: `c:${person.name}`, bucket: 'characters', name: person.name, label: `角色说明·${person.name}` });
    });
    (chapterScript.value.places || []).forEach(place => {
      if (!place?.name) return;
      rows.push({ key: `p:${place.name}`, bucket: 'places', name: place.name, label: `场景说明·${place.name}` });
    });
    return rows;
  });
  function assetText(kind, name) {
    const hit = projectAssets.value.find(item => !item.disabled && item.kind === kind && item.name === name);
    return String(hit?.description || '').trim();
  }
  function shownStage(row) {
    const note = String(stageNotes[row.bucket]?.[row.name] || '').trim();
    if (note) return note;
    const kind = row.bucket === 'places' ? 'scene' : 'character';
    return assetText(kind, row.name) || '未填写本章说明';
  }
  function stageOverflow(row) {
    const text = shownStage(row);
    if (!text || text === '未填写本章说明') return false;
    return text.split('\n').length > 2 || text.length > 56;
  }
  const stageLineText = computed(() => {
    const lines = [];
    stageRows.value.forEach(row => {
      const note = String(stageNotes[row.bucket]?.[row.name] || '').trim();
      const kind = row.bucket === 'places' ? '场景' : '角色';
      if (note) lines.push(`本章说明：${kind}「${row.name}」在这一章的差别：${note}`);
    });
    return lines.join('\n');
  });
  const activePrompt = computed(() => (
    media.value === 'image'
      ? (imageFrame.value === 'end' ? frameEndText.value : frameStartText.value)
      : promptText.value
  ));
  const conditionPreview = computed(() => {
    const base = box.composeCondition(
      conditionAssets.value,
      activePrompt.value,
      usesGallery.value,
      packs.value,
      media.value === 'video',
    );
    return collapseFrameStyle(
      [ base, stageLineText.value ].filter(Boolean).join('\n'),
      projectStyle.value?.label,
      projectStyle.value?.prompt,
    );
  });
  const usesFrames = computed(() => slots.value.some(slot => slot.role === 'start' || slot.role === 'end'));
  const hasStoredFrames = computed(() => Boolean(frameSrc('manual') || frameSrc('end') || frameSrc('auto')));
  const frameChoiceText = computed(() => {
    const start = files[startSlotId()]?.data_base64 || shot.value?.manual_frame_path
      ? '首帧用指定首帧。'
      : (shot.value?.first_frame_path ? '首帧用上镜尾帧。' : '还没有首帧。上传后记为指定首帧。');
    const end = files[endSlotId()]?.data_base64 || shot.value?.end_frame_mtime
      ? '尾帧用指定尾帧。'
      : '没有指定尾帧就不传尾帧。';
    return `${start}${end}`;
  });
  function startSlotId() {
    return slots.value.find(slot => slot.role === 'start')?.id || '';
  }
  function endSlotId() {
    return slots.value.find(slot => slot.role === 'end')?.id || '';
  }
  function frameSrc(which) {
    if (!shotId.value) return '';
    if (which === 'end') {
      if (!shot.value?.end_frame_mtime) return '';
      return `${resolveApiBase()}/projects/${projectId.value}/shots/${shotId.value}/frame/end?v=${shot.value.end_frame_mtime}`;
    }
    const stored = which === 'manual' ? shot.value?.manual_frame_path : shot.value?.first_frame_path;
    if (!stored) return '';
    const version = which === 'manual' ? shot.value?.manual_frame_mtime : shot.value?.first_frame_mtime;
    return `${resolveApiBase()}/projects/${projectId.value}/shots/${shotId.value}/frame/${which}?v=${version || encodeURIComponent(stored)}`;
  }
  function frameBox(which) {
    const width = Number(which === 'end' ? shot.value?.end_frame_width : (which === 'manual' ? shot.value?.manual_frame_width : shot.value?.first_frame_width)) || 0;
    const height = Number(which === 'end' ? shot.value?.end_frame_height : (which === 'manual' ? shot.value?.manual_frame_height : shot.value?.first_frame_height)) || 0;
    const base = { objectFit: 'contain', borderRadius: '6px', background: '#e7f3eb', display: 'block' };
    const long = 96;
    if (!width || !height) return { ...base, height: `${long}px`, width: 'auto' };
    if (height >= width) return { ...base, height: `${long}px`, width: `${Math.max(36, Math.round(long * width / height))}px` };
    return { ...base, width: `${long}px`, height: `${Math.max(36, Math.round(long * height / width))}px` };
  }
  async function persistStage() {
    try {
      await request(`/shots/${shotId.value}`, {
        method: 'put',
        data: { stage_notes: stagePayload() },
      });
    } catch (err) {
      ElMessage.error(err.message || '本章说明没有保存');
    }
  }
  function stagePayload() {
    return {
      characters: { ...stageNotes.characters },
      places: { ...stageNotes.places },
    };
  }
  function placesOfScript(data) {
    if (Array.isArray(data?.places) && data.places.length) return data.places;
    const seen = new Set();
    const list = [];
    (data?.scenes || []).forEach(scene => {
      let title = String(scene?.title || '').replace(/^Scene\s*\d+\s*[:：]\s*/i, '').trim();
      const cut = title.split(/\s[-—]\s/)[0].trim();
      if (cut) title = cut;
      if (!title || seen.has(title)) return;
      seen.add(title);
      list.push({ name: title, stage_note: '' });
    });
    return list;
  }
  function fillStage(data, saved) {
    const notes = saved && typeof saved === 'object' ? saved : {};
    const characters = {};
    const places = {};
    (data?.characters || []).forEach(person => {
      if (!person?.name) return;
      characters[person.name] = Object.prototype.hasOwnProperty.call(notes.characters || {}, person.name)
        ? String(notes.characters[person.name] ?? '')
        : String(person.stage_note || '');
    });
    placesOfScript(data).forEach(place => {
      if (!place?.name) return;
      places[place.name] = Object.prototype.hasOwnProperty.call(notes.places || {}, place.name)
        ? String(notes.places[place.name] ?? '')
        : String(place.stage_note || '');
    });
    chapterScript.value = {
      characters: data?.characters || [],
      places: placesOfScript(data),
    };
    stageNotes.characters = characters;
    stageNotes.places = places;
  }
  const submitKind = computed(() => {
    if (needsRefmod.value) return 'refmod';
    if (media.value === 'image') return slots.value.length ? 'edit' : 'image';
    if (slots.value.some(slot => slot.role === 'end') || slots.value.length >= 2) return 'video';
    if (slots.value.length) return 'i2v';
    return 't2v';
  });
  const contractError = computed(() => contracts.value.error || '');
  function packFileUrl(pack, name) {
    return `${resolveApiBase()}/projects/${projectId.value}/refmods/${pack.id}/files/${encodeURIComponent(name)}`;
  }
  function openRefmodDetail(item) {
    refmodDetail.value = item;
    refmodDetailOpen.value = true;
  }
  function kindLabel(kind) {
    return { character: '人物', scene: '场景', prop: '道具' }[kind] || '资产';
  }
  function cardFact(asset) {
    if (!asset || asset.kind !== 'character' || asset.disabled) return '';
    const bits = [];
    String(asset.description || '').split('\n').forEach(line => {
      const matched = line.trim().match(/^(性别|年龄)[：:]\s*([^｜]+)/);
      if (matched && matched[2].trim()) bits.push(`${matched[1]}：${matched[2].trim()}`);
    });
    const ordered = [ '性别', '年龄' ].map(label => bits.find(item => item.startsWith(`${label}：`))).filter(Boolean);
    return ordered.length ? `角色「${asset.name}」人物卡：${ordered.join('，')}` : '';
  }
  function pictureLock(entries) {
    const lines = [];
    let cursor = 0;
    let index = 0;
    const list = Array.isArray(entries) ? entries : [];
    while (index < list.length) {
      const entry = list[index] || {};
      const name = String(entry.name || '').trim();
      if (!name) {
        index += 1;
        continue;
      }
      const scene = Boolean(entry.scene);
      const prop = Boolean(entry.prop);
      const who = prop ? `道具「${name}」` : `${scene ? '场景' : '角色'}「${name}」`;
      const batch = [];
      while (index < list.length) {
        const next = list[index] || {};
        if (String(next.name || '').trim() !== name || Boolean(next.scene) !== scene || Boolean(next.prop) !== prop) break;
        batch.push(next);
        index += 1;
      }
      batch.forEach(item => {
        cursor += 1;
        const note = String(item.note || '').trim();
        if (note) lines.push(`<Picture ${cursor}>：${note}`);
        lines.push(`<Picture ${cursor}> 是${who}的参考图`);
      });
      lines.push(`这些图都是${who}，按每张图自己的说明使用，不要互相替代`);
      const fact = batch.map(item => String(item.fact || '').trim()).find(Boolean);
      if (fact) lines.push(fact);
    }
    return lines.join('\n');
  }
  box.runRegionLoad = runRegionLoad;
  box.readOnly = readOnly;
  box.formTab = formTab;
  box.route = route;
  box.router = router;
  box.shot = shot;
  box.chapterTitle = chapterTitle;
  box.promptText = promptText;
  box.frameStartText = frameStartText;
  box.frameEndText = frameEndText;
  box.imageFrame = imageFrame;
  box.frameWorkflowId = frameWorkflowId;
  box.frameWidth = frameWidth;
  box.frameHeight = frameHeight;
  box.frameSeed = frameSeed;
  box.frameSeedField = frameSeedField;
  box.projectStyle = projectStyle;
  box.framePrompt = framePrompt;
  box.negativeText = negativeText;
  box.shotSizes = shotSizes;
  box.cameraMoves = cameraMoves;
  box.sizeOptions = sizeOptions;
  box.moveOptions = moveOptions;
  box.media = media;
  box.durationSec = durationSec;
  box.faceRefine = faceRefine;
  box.workflowId = workflowId;
  box.videoWorkflowId = videoWorkflowId;
  box.imageWorkflowId = imageWorkflowId;
  box.contracts = contracts;
  box.IMAGE_TYPES = IMAGE_TYPES;
  box.files = files;
  box.imageLists = imageLists;
  box.generating = generating;
  box.packs = packs;
  box.projectAssets = projectAssets;
  box.assetIds = assetIds;
  box.assetMarks = assetMarks;
  box.assetKey = assetKey;
  box.refmodPicks = refmodPicks;
  box.savingAssets = savingAssets;
  box.refmodDetailOpen = refmodDetailOpen;
  box.refmodDetail = refmodDetail;
  box.projectKey = projectKey;
  box.projectId = projectId;
  box.shotId = shotId;
  box.inWorkbench = inWorkbench;
  box.choices = choices;
  box.imageWorkflows = imageWorkflows;
  box.frameTextWorkflows = frameTextWorkflows;
  box.frameEditWorkflows = frameEditWorkflows;
  box.frameWorkflow = frameWorkflow;
  box.frameWorkflowIsEdit = frameWorkflowIsEdit;
  box.frameWorkflowTakesGallery = frameWorkflowTakesGallery;
  box.frameH3 = frameH3;
  box.frameSizeOptions = frameSizeOptions;
  box.frameSizeChoice = frameSizeChoice;
  box.selected = selected;
  box.slots = slots;
  box.pictureSlots = pictureSlots;
  box.audioSlots = audioSlots;
  box.voicePicks = voicePicks;
  box.voicedCharacters = voicedCharacters;
  box.needsRefmod = needsRefmod;
  box.usesGallery = usesGallery;
  box.visualAssets = visualAssets;
  box.assetGroups = assetGroups;
  box.linkedVoices = linkedVoices;
  box.selectedAssets = selectedAssets;
  box.storedAssetUrls = storedAssetUrls;
  box.linkedSheets = linkedSheets;
  box.linkedPreview = linkedPreview;
  box.assetsLocked = assetsLocked;
  box.mentionedVisualIds = mentionedVisualIds;
  box.lockVisuals = lockVisuals;
  box.frameAssetIds = frameAssetIds;
  box.frameAssetTouched = frameAssetTouched;
  box.frameRefPicks = frameRefPicks;
  box.assetsFromIds = assetsFromIds;
  box.mentionedAssets = mentionedAssets;
  box.syncFrameAssets = syncFrameAssets;
  box.frameSideAssetIds = frameSideAssetIds;
  box.frameUsedAssets = frameUsedAssets;
  box.frameLinkedSheets = frameLinkedSheets;
  box.frameLinkedPreview = frameLinkedPreview;
  box.conditionAssets = conditionAssets;
  box.packOf = packOf;
  box.pickedNames = pickedNames;
  box.setRefmodPick = setRefmodPick;
  box.refmodFilesPayload = refmodFilesPayload;
  box.refmodChoices = refmodChoices;
  box.picturePlan = picturePlan;
  box.refmodDetailTitle = refmodDetailTitle;
  box.chapterScript = chapterScript;
  box.stageNotes = stageNotes;
  box.stageRows = stageRows;
  box.assetText = assetText;
  box.shownStage = shownStage;
  box.stageOverflow = stageOverflow;
  box.stageLineText = stageLineText;
  box.activePrompt = activePrompt;
  box.conditionPreview = conditionPreview;
  box.usesFrames = usesFrames;
  box.hasStoredFrames = hasStoredFrames;
  box.frameChoiceText = frameChoiceText;
  box.startSlotId = startSlotId;
  box.endSlotId = endSlotId;
  box.frameSrc = frameSrc;
  box.frameBox = frameBox;
  box.persistStage = persistStage;
  box.stagePayload = stagePayload;
  box.placesOfScript = placesOfScript;
  box.fillStage = fillStage;
  box.submitKind = submitKind;
  box.contractError = contractError;
  box.packFileUrl = packFileUrl;
  box.openRefmodDetail = openRefmodDetail;
  box.kindLabel = kindLabel;
  box.cardFact = cardFact;
  box.pictureLock = pictureLock;
}
