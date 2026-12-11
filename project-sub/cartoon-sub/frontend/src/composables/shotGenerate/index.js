import { installShotGeneratePart1 } from './part1.js';
import { installShotGeneratePart2 } from './part2.js';
import { installShotGeneratePart3 } from './part3.js';

export function installShotGenerate(box) {
  installShotGeneratePart1(box);
  installShotGeneratePart2(box);
  installShotGeneratePart3(box);
}
