import type { SVGProps } from 'react';
import type { Shapes } from '../types.js';

export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Width and height. Defaults to 24. */
  size?: number | string;
  /** Defaults to currentColor. */
  color?: string;
  /** Outline width in pixels at any size. Defaults to 2. */
  strokeWidth?: number | string;
}

export const Icon = ({
  shapes,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  children,
  ...props
}: IconProps & { shapes: Shapes }) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    strokeLinecap='round'
    strokeLinejoin='round'
    {...props}
  >
    {children}
    {shapes.map(([Tag, { stroke, fill, ...shape }], index) => (
      <Tag
        key={index}
        {...shape}
        {...(fill && { fill: color })}
        {...(stroke && {
          stroke: color,
          strokeWidth,
          vectorEffect: 'non-scaling-stroke',
        })}
      />
    ))}
  </svg>
);
