import { expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { generate } from '../../scripts/generate';

test('generates every icon in metadata order', async () => {
  const dir = join(import.meta.dir, '../..');
  const names = Object.keys(await Bun.file(join(dir, 'metadata.json')).json());
  const output = generate(dir);
  const listed = [...output.get('names.ts').matchAll(/\| '([^']+)'/g)].map(([, name]) => name);
  expect(listed).toEqual(names);
  for (const name of names) {
    expect(output.has(`react/${name}.tsx`)).toBe(true);
    expect(output.has(`react-native/${name}.tsx`)).toBe(true);
  }
});

test('rejects invalid SVGs and mismatched metadata by name', () => {
  const dir = mkdtempSync(join(tmpdir(), 'snappy-'));
  try {
    mkdirSync(join(dir, 'icons'));
    const file = join(dir, 'icons/example.svg');
    const metadata = join(dir, 'metadata.json');
    writeFileSync(metadata, '{"example":{}}');
    const svg = '<svg viewBox="0 0 24 24"><circle r="4" fill="black"/></svg>';
    for (const invalid of [
      svg.replace('24 24', '24 25'),
      svg.replace('circle', 'polygon'),
      svg.replace('fill', 'style'),
      svg.replace('fill', 'r'),
      svg.replace('r="4"', ''),
      svg.replace('/>', '>'),
      svg.replace('</svg>', '<script/></svg>'),
    ]) {
      writeFileSync(file, invalid);
      expect(() => generate(dir)).toThrow('example.svg');
    }
    writeFileSync(file, svg);
    expect(generate(dir).get('react/index.ts')).toContain('export { Example }');
    for (const [names, message] of [
      [['card2', 'card-2'], 'Card2 collides with card2.svg'],
      [['snappy'], 'Snappy collides with a package export'],
    ] as const) {
      for (const name of names) writeFileSync(join(dir, `icons/${name}.svg`), svg);
      writeFileSync(metadata, JSON.stringify(Object.fromEntries(['example', ...names].map((name) => [name, {}]))));
      expect(() => generate(dir)).toThrow(message);
      for (const name of names) rmSync(join(dir, `icons/${name}.svg`));
    }
    writeFileSync(metadata, '{"example":{}, "example":{}}');
    expect(() => generate(dir)).toThrow('duplicate icon example');
    writeFileSync(metadata, '{"example":{}, "missing":{}}');
    expect(() => generate(dir)).toThrow('missing.svg');
    writeFileSync(metadata, '{}');
    expect(() => generate(dir)).toThrow('example.svg');
  } finally {
    rmSync(dir, { recursive: true });
  }
});
