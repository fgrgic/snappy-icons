import { expect, mock, test } from 'bun:test';
import { iconMetadata, iconNames } from 'snappy-icons';
import * as web from 'snappy-icons/react';
import { searchIcons } from '../src/catalogue';
import { reactSnippet, toSvg } from '../src/svg';

mock.module('react-native-svg', () => ({
  Svg: 'Svg', Circle: 'Circle', Ellipse: 'Ellipse', Path: 'Path', Rect: 'Rect',
}));
const native = await import('snappy-icons/react-native');

const style = { size: 36, strokeWidth: 1.5, color: '#123abc' };

test('featured icons lead the full catalogue without changing search order', () => {
  const names = searchIcons('  ');
  expect(names[0]).toBe('snap');
  expect(names.indexOf('chevron-down')).toBeLessThan(names.indexOf('arrow-big-down'));
  expect([...names].sort()).toEqual([...iconNames].sort());
  const matches = searchIcons('chevron');
  expect(matches).toEqual(iconNames.filter(name => matches.includes(name)));
});

test('icons after the featured selection sort by category and then name', () => {
  const keys = searchIcons('').slice(36).map(name => [iconMetadata[name].category, name].join('/'));
  expect(keys).toEqual([...keys].sort());
});

test('search covers names, keywords and empty results', () => {
  expect(searchIcons(' Arrow Big Right ')).toContain('arrow-big-right');
  expect(searchIcons('public announcement')).toContain('speaker');
  expect(searchIcons('FINGER')).toContain('snap');
  expect(searchIcons('no-such-icon')).toEqual([]);
});

test('both snippets use the selected settings and an exported component', () => {
  for (const name of iconNames) {
    for (const platform of ['react', 'react-native'] as const) {
      const snippet = reactSnippet(name, platform, style);
      const component = snippet.split(' ')[2];
      expect(platform === 'react' ? web : native).toHaveProperty(component);
      expect(snippet).toBe(
        `import { ${component} } from 'snappy-icons/${platform}';\n\n<${component} size={36} strokeWidth={1.5} color="#123abc" />`,
      );
    }
  }
});

test('direct imports resolve to the same component on every path', async () => {
  for (const name of iconNames) {
    for (const platform of ['react', 'react-native'] as const) {
      const component = reactSnippet(name, platform, style).split(' ')[2];
      const main = (platform === 'react' ? web : native) as Record<string, unknown>;
      for (const path of [`${platform}/${name}`, `${platform}/icons/${name}`]) {
        expect((await import(`snappy-icons/${path}`))[component]).toBe(main[component]);
      }
    }
  }
});

test('standalone SVGs include dimensions and explicit colors', () => {
  for (const name of iconNames) {
    const svg = toSvg(name, style);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('width="36" height="36"');
    expect(svg).toContain('#123abc');
    expect(svg).not.toContain('currentColor');
    if (svg.includes('stroke="')) expect(svg).toContain('stroke-width="1.5"');
  }
});
