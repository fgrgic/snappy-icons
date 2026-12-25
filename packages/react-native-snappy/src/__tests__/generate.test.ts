import { expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { generate } from '../../scripts/generate';

test('the published registry matches the SVG collection', async () => {
  const dir = join(import.meta.dir, '../..');
  expect(generate(dir)).toBe(await Bun.file(join(dir, 'src/Snappy/svg/index.tsx')).text());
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
    expect(generate(dir)).toContain('example: {');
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
