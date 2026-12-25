'use strict';

const SIZE_WORDS = [
  '极近特写',
  '大特写',
  '极特写',
  '中近景',
  '中全景',
  '极远景',
  '近景',
  '特写',
  '全景',
  '远景',
  '中景',
];

const BEAT_RE = /【\s*(\d+(?:\.\d+)?)\s*[—–\-－~～到至]\s*(\d+(?:\.\d+)?)\s*】/g;

function sizesIn(text) {
  const source = String(text || '');
  const found = [];
  let index = 0;
  while (index < source.length) {
    const hit = SIZE_WORDS.find(word => source.startsWith(word, index));
    if (hit) {
      found.push(hit);
      index += hit.length;
    } else {
      index += 1;
    }
  }
  return found;
}

function sizeFamily(size) {
  const text = String(size || '');
  if ([ '近景', '特写', '大特写', '极特写', '极近特写' ].includes(text)) return 'close';
  if ([ '中近景', '中景', '中全景' ].includes(text)) return 'mid';
  if ([ '全景', '远景', '极远景' ].includes(text)) return 'wide';
  return '';
}

function videoBeats(text) {
  const source = String(text || '');
  const marks = [];
  const re = new RegExp(BEAT_RE.source, 'g');
  let match = re.exec(source);
  while (match) {
    marks.push({
      start: Number(match[1]),
      end: Number(match[2]),
      index: match.index,
    });
    match = re.exec(source);
  }
  return marks.map((mark, i) => {
    const to = i + 1 < marks.length ? marks[i + 1].index : source.length;
    return {
      start: mark.start,
      end: mark.end,
      text: source.slice(mark.index, to).trim(),
    };
  }).filter(beat => Number.isFinite(beat.start) && Number.isFinite(beat.end) && beat.end > beat.start);
}

function freezeBeat(positive, side) {
  const beats = videoBeats(positive);
  if (!beats.length) return null;
  return side === 'end' ? beats[beats.length - 1] : beats[0];
}

function freezeSize(beat, side) {
  const sizes = sizesIn(beat?.text);
  if (!sizes.length) return '';
  if (side !== 'end') return sizes[0];
  const hold = String(beat.text || '').split(/[。；\n]/).filter(line => /定格|结束姿态|收尾|落点/.test(line));
  const held = hold.flatMap(line => sizesIn(line));
  if (held.length) return held[held.length - 1];
  return sizes[sizes.length - 1];
}

function cropLine(size) {
  const family = sizeFamily(size);
  if (family === 'close' && /特写/.test(size)) {
    return '画面只框这一拍看得见的面部、肩颈和上装局部，背景虚化或只留少量空间锚点。';
  }
  if (size === '近景') return '画面框到胸部以上，人物面部是主体。';
  if (size === '中近景') return '画面框到腰腹以上，人物是画面主体。';
  if (family === 'mid') return '画面框到膝上或半身，人物是画面主体。';
  if (family === 'wide') return '按这一拍的远近画出全身和空间关系。';
  return '景别、机位距离和画面框入范围与这一拍一致。';
}

function clipBeat(text, limit = 360) {
  const value = String(text || '').replace(/\s+/g, ' ').trim();
  if (value.length <= limit) return value;
  return `${value.slice(0, limit)}…`;
}

function freezeExcerpt(beat, side) {
  const text = String(beat?.text || '');
  const picture = (text.match(/画面：[^。]+。/) || [])[0] || '';
  const pose = side === 'end'
    ? ((text.match(/结束姿态[:：为][^。]+。/) || [])[0] || '')
    : ((text.match(/起始姿态[:：为][^。]+。/) || [])[0] || '');
  return clipBeat([ picture, pose ].filter(Boolean).join('') || text);
}

function freezeLock(positive, side) {
  const beat = freezeBeat(positive, side);
  if (!beat) return '';
  const size = freezeSize(beat, side);
  const when = side === 'end' ? `最后一拍（${beat.start} 到 ${beat.end} 秒）落点` : '0.0 秒起幅';
  const lines = [
    `【定格】这张图是视频提示词${when}的静帧。`,
    size ? `景别锁定为${size}。${cropLine(size)}` : cropLine(''),
    side === 'end'
      ? '按这一拍结束时的姿态和景别定格。'
      : '按这一拍开头的姿态和景别定格，不要画成这一拍结束时的景别。',
    '场景参考图只锁定房间外观、家具和光线，这一帧的远近按上面的景别。',
    '脸朝向跟这一拍走。身体侧转时按定格原文写面向镜头或侧脸，不要改成另一面。',
    sizeFamily(size) === 'wide'
      ? '人物参考图只锁定脸、发型、体态和服装。'
      : '人物参考图只锁定脸、发型、体态和服装，按这一帧的景别裁切，不要按三视图把全身画进画面。',
    `定格原文：${freezeExcerpt(beat, side)}`,
  ];
  return lines.join('\n');
}

function closeLeak(text) {
  return /鞋|拖鞋|脚踝|裤管|裤脚|脚踩|全身站|全身入画/.test(String(text || ''));
}

function facingWords(text) {
  return /面向镜头|正脸|侧脸|背对镜头|四分之三侧脸|脸转向镜头|脸转向对方/.test(String(text || ''));
}

function frameAlignIssue(positive, frameText, side) {
  const beat = freezeBeat(positive, side);
  const frame = String(frameText || '').trim();
  if (!beat || !frame) return '';
  const want = freezeSize(beat, side);
  const got = sizesIn(frame);
  const wantFamily = sizeFamily(want);
  const label = side === 'end' ? '尾帧' : '首帧';
  const when = side === 'end' ? '最后一拍落点' : '0.0 秒起幅';
  if (want && !got.length) {
    return `${label}没有写出视频提示词${when}的景别「${want}」。按这一拍定格重写，景别、机位距离和框入范围与这一拍一致。`;
  }
  if (wantFamily && got.length && !got.some(size => sizeFamily(size) === wantFamily)) {
    return `${label}景别写成了「${got.join('、')}」，视频提示词${when}是「${want}」。按这一拍定格重写。`;
  }
  if (wantFamily === 'close' && closeLeak(frame)) {
    return `${label}是特写或近景定格，却写到了鞋、裤脚或全身。只写这一帧看得见的部位，按视频提示词${when}重写。`;
  }
  if (facingWords(beat.text) && !facingWords(frame)) {
    return `${label}没有写出视频提示词${when}的脸朝向。按这一拍写明面向镜头、侧脸或背对，身体侧转时不要只写侧身。`;
  }
  return '';
}

function withFreezeLock(text, positive, side) {
  const lock = freezeLock(positive, side);
  const body = String(text || '').trim();
  if (!lock) return body;
  if (body.startsWith('【定格】')) return body;
  return body ? `${lock}\n${body}` : lock;
}

module.exports = {
  videoBeats,
  freezeBeat,
  freezeSize,
  freezeLock,
  freezeExcerpt,
  frameAlignIssue,
  withFreezeLock,
  sizesIn,
  sizeFamily,
};
