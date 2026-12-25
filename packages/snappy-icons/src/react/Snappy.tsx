import type { IconName } from '../generated/names.js';
import { findShapes } from '../findShapes.js';
import { Icon, type IconProps } from './Icon.js';

export interface SnappyProps extends Omit<IconProps, 'name'> {
  /** Unknown names render question-circle. */
  name: IconName;
}

export const Snappy = ({ name, ...props }: SnappyProps) => (
  <Icon {...props} shapes={findShapes(name)} />
);
