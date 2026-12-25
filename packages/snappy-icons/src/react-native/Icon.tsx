import { Circle, Ellipse, Path, Rect, Svg, type SvgProps } from 'react-native-svg';
import type { Shapes } from '../types.js';

export interface IconProps extends SvgProps {
  /** Width and height. Defaults to 24. */
  size?: number | string;
  /** Defaults to black. */
  color?: SvgProps['color'];
  /** Outline width in points at any size. Defaults to 2. */
  strokeWidth?: number | string;
}

const elements = { path: Path, circle: Circle, ellipse: Ellipse, rect: Rect };

export const Icon = ({
  shapes,
  size = 24,
  color = '#000',
  strokeWidth = 2,
  children,
  ...props
}: IconProps & { shapes: Shapes }) => (
  <Svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    strokeLinecap='round'
    strokeLinejoin='round'
    {...props}
  >
    {children}
    {shapes.map(([tag, { stroke, fill, ...shape }], index) => {
      const Element = elements[tag];
      return (
        <Element
          key={index}
          {...shape}
          {...(fill && { fill: color })}
          {...(stroke && {
            stroke: color,
            strokeWidth,
            vectorEffect: 'nonScalingStroke',
          })}
        />
      );
    })}
  </Svg>
);
