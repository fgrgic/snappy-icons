import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generate } from '../../scripts/generate';
import { importIcons } from '../../scripts/import-icons';

const svg = '<svg viewBox="0 0 24 24"><circle r="4" fill="black"/></svg>';
const edited = svg.replace('r="4"', 'r="6"');
const metadata = { snap: { keywords: ['hand'], description: 'Snap', category: 'old' }, moon: {} };

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'snappy-import-'));
  const source = join(dir, 'export');
  const icons = join(dir, 'icons');
  const meta = join(dir, 'metadata.json');
  mkdirSync(icons);
  mkdirSync(join(source, 'general'), { recursive: true });
  writeFileSync(meta, JSON.stringify(metadata));
  for (const name of Object.keys(metadata)) writeFileSync(join(icons, name + '.svg'), svg);
  return { dir, source, icons, meta };
}

test('imports nested categories, preserves order and metadata, and keeps missing icons', () => {
  const { dir, source, icons, meta } = fixture();
  try {
    mkdirSync(join(source, 'arrow', 'small'), { recursive: true });
    writeFileSync(join(source, 'arrow/small/arrow-up.svg'), svg);
    writeFileSync(join(source, 'general/snap.svg'), edited);
    mkdirSync(join(source, 'logo'));
    writeFileSync(join(source, 'logo/discord.svg'), svg);
    writeFileSync(join(source, '.DS_Store'), '');
    const report = { added: ['arrow-up'], changed: ['snap'], missing: ['moon'] };
    expect(importIcons(dir, source, true)).toEqual(report);
    expect(readFileSync(meta, 'utf8')).toBe(JSON.stringify(metadata));
    expect(readFileSync(join(icons, 'snap.svg'), 'utf8')).toBe(svg);
    expect(readdirSync(icons)).toHaveLength(2);

    expect(importIcons(dir, source)).toEqual(report);
    expect(readFileSync(join(icons, 'snap.svg'), 'utf8')).toBe(edited);
    expect(readFileSync(join(icons, 'arrow-up.svg'), 'utf8')).toBe(svg);
    const result = JSON.parse(readFileSync(meta, 'utf8'));
    expect(Object.keys(result)).toEqual(['snap', 'moon', 'arrow-up']);
    expect(result.snap).toEqual({ ...metadata.snap, category: 'general' });
    expect(result['arrow-up']).toEqual({ keywords: [], category: 'arrow' });
    expect(generate(dir).get('metadata.ts')).toContain('"category": "arrow"');
    expect(importIcons(dir, source)).toEqual({ added: [], changed: [], missing: ['moon'] });
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('rejects invalid batches before changing any icons or metadata', () => {
  const { dir, source, icons, meta } = fixture();
  try {
    expect(() => importIcons(dir, source)).toThrow('No SVG');
    writeFileSync(join(source, 'general/snap.svg'), edited);
    for (const [file, contents, error] of [
      ['snap.svg', svg, 'Duplicate icon'],
      ['invalid.svg', '<svg/>', 'invalid.svg'],
      ['snappy.svg', svg, 'collides'],
      ['Bad Name.svg', svg, 'Invalid filename'],
    ]) {
      writeFileSync(join(source, file), contents);
      expect(() => importIcons(dir, source)).toThrow(error);
      expect(readFileSync(meta, 'utf8')).toBe(JSON.stringify(metadata));
      expect(readFileSync(join(icons, 'snap.svg'), 'utf8')).toBe(svg);
      expect(readdirSync(icons)).toHaveLength(2);
      rmSync(join(source, file));
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
});
