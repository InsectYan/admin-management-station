import { installWorkbenchPart1 } from './part1.js';
import { installWorkbenchPart2 } from './part2.js';

export function installWorkbench(box) {
  installWorkbenchPart1(box);
  installWorkbenchPart2(box);
}
