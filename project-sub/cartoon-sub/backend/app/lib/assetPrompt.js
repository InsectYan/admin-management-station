'use strict';

const FACE_LABEL = '【面部特写】';
const VIEW_LABEL = '【三视图】';
const PERSON_WORD = /人物|角色|人影|人脸|行人|路人|男人|女人|男孩|女孩|少年|少女|小孩|孩童|有人|一个人|几个人|站着一个人|坐着一个人/;

function cleanText(value) {
  return String(value || '').replace(/\r\n/g, '\n').trim();
}

function keepSceneSentence(sentence) {
  const text = String(sentence || '');
  if (!text.trim()) return false;
  if (/禁止|不要|不能|无人|没有人|不出现|空无一人/.test(text)) return true;
  return !PERSON_WORD.test(text);
}

function stripScenePeople(text) {
  const source = cleanText(text);
  if (!source) return '';
  const kept = source
    .split(/(?<=[。！？\n])/)
    .filter(keepSceneSentence)
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return kept;
}

function withNoPeople(text) {
  const cleaned = stripScenePeople(text);
  if (!cleaned) return '';
  if (/禁止出现人物|画面里禁止出现人物|不要出现人物/.test(cleaned)) return cleaned;
  return `${cleaned}\n画面里禁止出现人物、角色、人影、人脸、手脚和人体局部。`;
}

function labeledBlock(source, label, others) {
  const text = cleanText(source);
  const start = text.indexOf(label);
  if (start < 0) return '';
  const from = start + label.length;
  let end = text.length;
  others.forEach(other => {
    const at = text.indexOf(other, from);
    if (at >= 0 && at < end) end = at;
  });
  return text.slice(from, end).replace(/^[\s：:]+/, '').trim();
}

function splitCharacterViews(note) {
  const text = cleanText(note);
  return {
    face: labeledBlock(text, FACE_LABEL, [ VIEW_LABEL ]),
    views: labeledBlock(text, VIEW_LABEL, [ FACE_LABEL ]),
    text,
  };
}

function formatCharacterViews(face, views) {
  return [
    face ? `${FACE_LABEL}\n${cleanText(face)}` : '',
    views ? `${VIEW_LABEL}\n${cleanText(views)}` : '',
  ].filter(Boolean).join('\n\n');
}

function noteHasFace(note) {
  return /面部特写|人脸|面部细节/.test(String(note || ''));
}

function noteHasViews(note) {
  return /三视图/.test(String(note || ''));
}

module.exports = {
  FACE_LABEL,
  VIEW_LABEL,
  stripScenePeople,
  withNoPeople,
  splitCharacterViews,
  formatCharacterViews,
  noteHasFace,
  noteHasViews,
};
