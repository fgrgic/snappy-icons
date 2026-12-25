import { expect, mock, test } from 'bun:test';
import { createElement } from 'react';
import pathProps from '../Snappy/utils/pathProps';

mock.module('react-native', () => ({
  View: 'View',
  StyleSheet: { create: (styles: object) => styles },
}));
mock.module('react-native-svg', () => ({
  default: 'Svg',
  Circle: 'Circle',
  Ellipse: 'Ellipse',
  Path: 'Path',
  Rect: 'Rect',
}));

const { default: Snappy, allSvgIcons, snappyNameArray } = await import('../index');

test('exports every icon by name', () => {
  expect(Snappy).toBeFunction();
  expect(snappyNameArray).toContain('egg');
  expect(snappyNameArray).toEqual(Object.keys(allSvgIcons));
});

test('applies custom color and stroke width to SVG paths', () => {
  const stroke = createElement('path', { stroke: 'black' });
  const fill = createElement('path', { fill: 'black' });
  expect(pathProps(stroke, 'purple', 1.5)).toEqual({
    stroke: 'purple',
    strokeWidth: 1.5,
    vectorEffect: 'nonScalingStroke',
  });
  expect(pathProps(fill, 'purple', 1.5)).toEqual({ fill: 'purple' });
});
