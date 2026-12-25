import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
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
// The renderers set these for every icon.
const inherited = ['stroke-width', 'stroke-linecap', 'stroke-linejoin'];
const reservedNames = ['Snappy', 'SnappyProps', 'IconProps', 'IconName'];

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

export function parseSvg(source) {
  const root = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(source.trim());
  if (!root) throw Error('Expected one svg element');
  const attrs = attributes(root[1],
    ['xmlns', 'width', 'height', 'viewBox', 'fill']);
  if (attrs.get('viewBox') !== '0 0 24 24') throw Error('Expected viewBox="0 0 24 24"');
  for (const [key, value] of [['xmlns', 'http://www.w3.org/2000/svg'], ['width', '24'], ['height', '24'], ['fill', 'none']]) {
    if (attrs.has(key) && attrs.get(key) !== value) throw Error(`Unsupported svg ${key}`);
  }

  let body = root[2].trim();
  const shapes = [];
  let previousStroke;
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
    const fields = [...props]
      .filter(([key]) => !inherited.includes(key))
      .map(([key, value]) => [key.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), value]);
    const shapeProps = Object.fromEntries(fields);
    // Paint overlapping stroke caps together to avoid seams at their junctions.
    const plainStroke = shape === 'path' && shapeProps.stroke && fields.length === 2;
    if (plainStroke && previousStroke && shapeProps.d.startsWith('M')) {
      previousStroke.d += ' ' + shapeProps.d;
    } else {
      shapes.push([shape, shapeProps]);
      previousStroke = plainStroke ? shapeProps : undefined;
    }
    body = body.slice(tag.length).trim();
  }
  if (!shapes.length) throw Error('Empty svg');
  return shapes;
}

export function componentName(name) {
  return name.replace(/(?:^|-)([a-z0-9])/g, (_, c) => c.toUpperCase());
}

function validateMetadata(meta) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta) ||
      Object.keys(meta).some(key => !['keywords', 'description', 'category'].includes(key))) {
    throw Error('Invalid metadata');
  }
  const { keywords = [], description = '', category = '' } = meta;
  if (!Array.isArray(keywords) || [...keywords, description, category].some(value => typeof value !== 'string')) {
    throw Error('Invalid metadata');
  }
}

export function iconName(file) {
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\.svg$/.test(file)) throw Error(`Invalid filename: ${file}`);
  return file.slice(0, -4);
}

export function readCatalogue(dir) {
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
  const files = new Map();
  for (const file of readdirSync(join(dir, 'icons'))) {
    const name = iconName(file);
    if (!Object.hasOwn(metadata, name)) throw Error(`${file}: missing metadata entry`);
    files.set(name, readFileSync(join(dir, 'icons', file), 'utf8'));
  }
  return { metadata, files };
}

export function validateCatalogue({ metadata, files }) {
  const components = new Map(reservedNames.map(name => [name, 'a package export']));
  return Object.entries(metadata).map(([name, meta]) => {
    const file = name + '.svg';
    if (!files.has(name)) throw Error(`metadata.json: missing ${file}`);
    const component = componentName(name);
    try {
      if (components.has(component)) {
        throw Error(`${component} collides with ${components.get(component)}`);
      }
      components.set(component, file);
      validateMetadata(meta);
      const shapes = parseSvg(files.get(name));
      return { name, component, shapes };
    } catch (error) {
      throw Error(`${file}: ${error.message}`);
    }
  });
}

export function generate(dir) {
  const catalogue = readCatalogue(dir);
  const { metadata } = catalogue;
  const icons = validateCatalogue(catalogue);
  const output = new Map();
  const emit = (path, lines) => output.set(path, lines.join('\n') + '\n');
  emit('names.ts', [
    `export type IconName =\n${icons.map(({ name }) => `  | '${name}'`).join('\n')};`,
    `export const iconNames: readonly IconName[] = ${JSON.stringify(icons.map(({ name }) => name), null, 2)};`,
  ]);
  emit('metadata.ts', [
    "import type { IconMetadata } from '../types.js';",
    "import type { IconName } from './names.js';",
    `export const iconMetadata: Readonly<Record<IconName, IconMetadata>> = ${JSON.stringify(metadata, null, 2)};`,
  ]);
  emit('shapes.ts', [
    "import type { Shapes } from '../types.js';",
    "import type { IconName } from './names.js';",
    ...icons.map(({ name, component }) => `import ${component} from './shapes/${name}.js';`),
    'export const shapes: Readonly<Record<IconName, Shapes>> = {',
    ...icons.map(({ name, component }) => `  '${name}': ${component},`),
    '};',
  ]);
  for (const { name, shapes } of icons) {
    emit(`shapes/${name}.ts`, [
      "import type { Shapes } from '../../types.js';",
      `const shapes: Shapes = ${JSON.stringify(shapes, null, 2)};`,
      'export default shapes;',
    ]);
  }
  for (const platform of ['react', 'react-native']) {
    emit(`${platform}/index.ts`, icons.map(({ name, component }) =>
      `export { ${component} } from './${name}.js';`));
    for (const { name, component } of icons) {
      emit(`${platform}/${name}.tsx`, [
        `import { Icon, type IconProps } from '../../${platform}/Icon.js';`,
        `import shapes from '../shapes/${name}.js';`,
        `export const ${component} = (props: IconProps) => <Icon {...props} shapes={shapes} />;`,
      ]);
    }
  }
  return output;
}

if (import.meta.main) {
  const dir = join(import.meta.dir, '..');
  const target = join(dir, 'src/generated');
  const output = generate(dir);
  rmSync(target, { recursive: true, force: true });
  for (const [path, contents] of output) {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(join(target, path), contents);
  }
}
