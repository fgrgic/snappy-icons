import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const geometry = {
  path: ['d'],
  circle: ['r', 'cx', 'cy'],
  ellipse: ['rx', 'ry', 'cx', 'cy'],
  rect: ['width', 'height', 'x', 'y', 'rx', 'ry'],
};
const common = [
  'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
  'fill-rule', 'clip-rule', 'transform', 'opacity',
];

function attributes(source, allowed) {
  const props = new Map();
  while (source.trim()) {
    const match = /^\s+([\w-]+)\s*=\s*(["'])([\w., ()+#:/-]+)\2/.exec(source);
    if (!match) throw Error(`Invalid attribute near ${source.slice(0, 40)}`);
    const [, name, , value] = match;
    if (!allowed.includes(name)) throw Error(`Unsupported attribute ${name}`);
    if (props.has(name)) throw Error(`Duplicate attribute ${name}`);
    if (!value.trim() || /url\s*\(/i.test(value)) throw Error(`Invalid ${name}`);
    props.set(name, value);
    source = source.slice(match[0].length);
  }
  return props;
}

export function renderSvg(source) {
  const root = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(source.trim());
  if (!root) throw Error('Expected one svg element');
  const attrs = attributes(root[1],
    ['xmlns', 'width', 'height', 'viewBox', 'fill']);
  if (attrs.get('viewBox') !== '0 0 24 24') throw Error('Expected viewBox="0 0 24 24"');
  for (const [key, value] of [['xmlns', 'http://www.w3.org/2000/svg'], ['width', '24'], ['height', '24'], ['fill', 'none']]) {
    if (attrs.has(key) && attrs.get(key) !== value) throw Error(`Unsupported svg ${key}`);
  }

  let body = root[2].trim();
  const children = [];
  while (body) {
    const match = /^<(\w+)([^<>]*)\/>/.exec(body);
    if (!match || !Object.hasOwn(geometry, match[1])) {
      throw Error(`Unsupported shape near ${body.slice(0, 40)}`);
    }
    const [tag, shape, raw] = match;
    const props = attributes(raw, [...geometry[shape], ...common]);
    const required = { path: ['d'], circle: ['r'], ellipse: ['rx', 'ry'], rect: ['width', 'height'] };
    for (const key of required[shape]) {
      if (!props.has(key)) throw Error(`Missing ${shape} ${key}`);
    }
    if (!props.has('stroke') && !props.has('fill')) throw Error('Expected stroke or fill');
    for (const [key, value] of props) {
      if (key === 'd') {
        if (!/^[Mm][\d., +eEMmLlHhVvCcSsQqTtAaZz-]+$/.test(value)) throw Error('Invalid path data');
      } else if (key === 'transform') {
        if (!/^(rotate|matrix)\([\d., +eE-]+\)$/.test(value)) throw Error('Unsupported transform');
      } else if (key === 'stroke' || key === 'fill') {
        if (value !== 'black') throw Error(`Expected black ${key}`);
      } else if (key === 'stroke-linecap' || key === 'stroke-linejoin') {
        if (value !== 'round') throw Error(`Expected round ${key}`);
      } else if (key === 'fill-rule' || key === 'clip-rule') {
        if (!['evenodd', 'nonzero'].includes(value)) throw Error(`Invalid ${key}`);
      } else if (!Number.isFinite(Number(value))) {
        throw Error(`Invalid ${key}`);
      }
    }
    const component = shape[0].toUpperCase() + shape.slice(1);
    const fields = [...props].map(([key, value]) => {
      const prop = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return `${prop}='${value}'`;
    });
    const line = `        <${component} ${fields.join(' ')} />`;
    children.push(line.length <= 80 ? line :
      `        <${component}\n          ${fields.join('\n          ')}\n        />`);
    body = body.slice(tag.length).trim();
  }
  if (!children.length) throw Error('Empty svg');
  return `      <Svg width='24' height='24' viewBox='0 0 24 24' fill='none'>
${children.join('\n')}
      </Svg>`;
}

function quote(value) {
  if (typeof value !== 'string') throw Error('Expected a string');
  const escaped = JSON.stringify(value).slice(1, -1).replaceAll("'", "\\'");
  return `'${escaped}'`;
}

export function generate(dir) {
  const source = readFileSync(join(dir, 'metadata.json'), 'utf8');
  const metadata = JSON.parse(source);
  if (!metadata || Array.isArray(metadata) || typeof metadata !== 'object') {
    throw Error('metadata.json: expected an object');
  }
  // JSON.parse silently drops duplicate keys.
  const object = ts.parseJsonText('metadata.json', source).statements[0].expression;
  const names = new Set();
  for (const { name } of object.properties) {
    if (names.has(name.text)) throw Error(`metadata.json: duplicate icon ${name.text}`);
    names.add(name.text);
  }
  const files = readdirSync(join(dir, 'icons'));
  for (const file of files) {
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\.svg$/.test(file)) throw Error(`Invalid filename: ${file}`);
    if (!Object.hasOwn(metadata, file.slice(0, -4))) throw Error(`${file}: missing metadata entry`);
  }
  const entries = Object.entries(metadata).map(([name, meta]) => {
    const file = name + '.svg';
    if (!files.includes(file)) throw Error(`metadata.json: missing ${file}`);
    try {
      const svg = renderSvg(readFileSync(join(dir, 'icons', file), 'utf8'));
      const lines = [`  ${name.includes('-') ? quote(name) : name}: {`, '    svg: (', svg, '    ),'];
      if (!meta || typeof meta !== 'object' || Array.isArray(meta) ||
          Object.keys(meta).some(key => !['keywords', 'description'].includes(key))) {
        throw Error('Invalid metadata');
      }
      if ('keywords' in meta) {
        const words = meta.keywords.map(quote);
        const line = `    keywords: [${words.join(', ')}],`;
        lines.push(line.length <= 80 ? line : `    keywords: [\n      ${words.join(',\n      ')},\n    ],`);
      }
      if ('description' in meta) lines.push(`    description: ${quote(meta.description)},`);
      return [...lines, '  },'].join('\n');
    } catch (error) {
      throw Error(`${file}: ${error.message}`);
    }
  });
  return `// Generated by bun run generate. Edit icons/ and metadata.json.
import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { IconConfig } from '../types';

const icons = {
${entries.join('\n')}
};

const exportIcons: Record<string, IconConfig> = icons;

export { icons as tightlyTyped };
export default exportIcons;
`;
}

if (import.meta.main) {
  const dir = join(import.meta.dir, '..');
  writeFileSync(join(dir, 'src/Snappy/svg/index.tsx'), generate(dir));
}
