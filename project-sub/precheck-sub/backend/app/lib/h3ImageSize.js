'use strict';

const TIERS = ['1K', '2K', '4K'];

// MiniMax-H3-Image 的面积档。16:9 的 1K 用工作流里的 1344×768；2K、4K 用官方预设。
const RATIOS = [
  ['1:1', [[1024, 1024], [2048, 2048], [4096, 4096]]],
  ['4:3', [[1184, 896], [2368, 1760], [4736, 3552]]],
  ['3:4', [[896, 1184], [1760, 2368], [3552, 4736]]],
  ['3:2', [[1248, 832], [2496, 1664], [5024, 3360]]],
  ['2:3', [[832, 1248], [1664, 2496], [3360, 5024]]],
  ['16:9', [[1344, 768], [2720, 1536], [5472, 3072]]],
  ['9:16', [[768, 1344], [1536, 2720], [3072, 5472]]],
  ['21:9', [[1568, 672], [3136, 1344], [6272, 2688]]],
  ['3:1', [[1728, 576], [3552, 1184], [7104, 2368]]],
  ['1:3', [[576, 1728], [1184, 3552], [2368, 7104]]],
];

const H3_IMAGE_SIZES = TIERS.flatMap((tier, index) => RATIOS.map(([ratio, sizes]) => {
  const [width, height] = sizes[index];
  return {
    value: `${width}x${height}`,
    label: `${tier} · ${ratio} · ${width}×${height}`,
    width,
    height,
  };
}));

const H3_IMAGE_FOLLOW = { value: '0x0', label: '跟随要改的图', width: 0, height: 0 };

function h3ImageSizeOptions(width, height, follow) {
  const options = follow ? [H3_IMAGE_FOLLOW, ...H3_IMAGE_SIZES] : H3_IMAGE_SIZES.slice();
  const value = `${Number(width) || 0}x${Number(height) || 0}`;
  if (!options.some(item => item.value === value)) {
    options.unshift({ value, label: `${width}×${height}`, width: Number(width) || 0, height: Number(height) || 0 });
  }
  return options;
}

module.exports = { H3_IMAGE_SIZES, H3_IMAGE_FOLLOW, h3ImageSizeOptions };
