import type { IconName } from './generated/names.js';
import { shapes } from './generated/shapes.js';

export const findShapes = (name: IconName) =>
  Object.hasOwn(shapes, name) ? shapes[name] : shapes['question-circle'];
