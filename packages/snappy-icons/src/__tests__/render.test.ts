import { expect, mock, test } from 'bun:test';
import type { ReactElement } from 'react';

mock.module('react-native-svg', () => ({
  Svg: 'Svg',
  Circle: 'Circle',
  Ellipse: 'Ellipse',
  Path: 'Path',
  Rect: 'Rect',
}));

const { iconMetadata, iconNames } = await import('../index');
const web = await import('../react');
const native = await import('../react-native');

function render(element: ReactElement<any>): { svg: any; shapes: any[] } {
  let node = element;
  while (typeof node.type === 'function') node = (node.type as any)(node.props);
  return {
    svg: node.props,
    shapes: node.props.children.flat().filter(Boolean).map((child: ReactElement) => child.props),
  };
}

test('lists the same icons in every entry point', () => {
  expect(Object.keys(iconMetadata)).toEqual([...iconNames]);
  expect(iconMetadata.snap.keywords).toContain('thanos');
  for (const entry of [web, native]) {
    expect(Object.keys(entry)).toHaveLength(iconNames.length + 1);
  }
});

for (const [platform, entry, color, vectorEffect] of [
  ['react', web, 'currentColor', 'non-scaling-stroke'],
  ['react-native', native, '#000', 'nonScalingStroke'],
] as const) {
  const { ChevronRight, HeartFilled, Snappy } = entry as typeof web;

  test(`${platform}: applies defaults and custom props`, () => {
    const defaults = render(ChevronRight({}));
    expect(defaults.svg).toMatchObject({ width: 24, height: 24, viewBox: '0 0 24 24' });
    expect(defaults.shapes[0]).toMatchObject({ stroke: color, strokeWidth: 2, vectorEffect });

    const custom = render(ChevronRight({ size: 40, color: 'tomato', strokeWidth: 1, id: 'next' }));
    expect(custom.svg).toMatchObject({ width: 40, height: 40, id: 'next' });
    expect(custom.shapes[0]).toMatchObject({ stroke: 'tomato', strokeWidth: 1 });

    const filled = render(HeartFilled({ color: 'tomato' })).shapes.find(({ fill }) => fill);
    expect(filled.fill).toBe('tomato');
  });

  test(`${platform}: looks up names and falls back to question-circle`, () => {
    expect(render(Snappy({ name: 'chevron-right' }))).toEqual(render(ChevronRight({})));
    for (const name of ['missing', 'constructor', undefined]) {
      expect(render(Snappy({ name: name as any }))).toEqual(render(entry.QuestionCircle({}) as any));
    }
  });
}
