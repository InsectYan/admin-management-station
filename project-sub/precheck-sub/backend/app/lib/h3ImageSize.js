'use strict';

const H3_IMAGE_SIZES = [
  { value: '1024x1024', label: '1:1 · 1024×1024（约 1MP）', width: 1024, height: 1024 },
  { value: '1152x864', label: '4:3 · 1152×864（约 1MP）', width: 1152, height: 864 },
  { value: '864x1152', label: '3:4 · 864×1152（约 1MP）', width: 864, height: 1152 },
  { value: '1248x832', label: '3:2 · 1248×832（约 1MP）', width: 1248, height: 832 },
  { value: '832x1248', label: '2:3 · 832×1248（约 1MP）', width: 832, height: 1248 },
  { value: '1344x768', label: '16:9 · 1344×768（约 1MP）', width: 1344, height: 768 },
  { value: '768x1344', label: '9:16 · 768×1344（约 1MP）', width: 768, height: 1344 },
  { value: '1568x672', label: '21:9 · 1568×672（约 1MP）', width: 1568, height: 672 },
  { value: '4096x4096', label: '1:1 · 4096×4096（约 16MP）', width: 4096, height: 4096 },
  { value: '4736x3552', label: '4:3 · 4736×3552', width: 4736, height: 3552 },
  { value: '3552x4736', label: '3:4 · 3552×4736', width: 3552, height: 4736 },
  { value: '5024x3360', label: '3:2 · 5024×3360', width: 5024, height: 3360 },
  { value: '3360x5024', label: '2:3 · 3360×5024', width: 3360, height: 5024 },
  { value: '5472x3072', label: '16:9 · 5472×3072', width: 5472, height: 3072 },
  { value: '3072x5472', label: '9:16 · 3072×5472', width: 3072, height: 5472 },
  { value: '6272x2688', label: '21:9 · 6272×2688', width: 6272, height: 2688 },
  { value: '2048x2048', label: '1:1 · 2048×2048（约 4MP）', width: 2048, height: 2048 },
];

const H3_IMAGE_FOLLOW = { value: '0x0', label: '跟随要改的图', width: 0, height: 0 };

function h3ImageSizeOptions(width, height, follow) {
  const options = follow ? [ H3_IMAGE_FOLLOW, ...H3_IMAGE_SIZES ] : H3_IMAGE_SIZES.slice();
  const value = `${Number(width) || 0}x${Number(height) || 0}`;
  if (!options.some(item => item.value === value)) {
    options.unshift({ value, label: `${width}×${height}`, width: Number(width) || 0, height: Number(height) || 0 });
  }
  return options;
}

module.exports = { H3_IMAGE_SIZES, H3_IMAGE_FOLLOW, h3ImageSizeOptions };
