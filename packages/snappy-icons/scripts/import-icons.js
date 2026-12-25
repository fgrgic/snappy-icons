import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { iconName, readCatalogue, validateCatalogue } from './generate.js';

function collect(dir, paths = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) collect(path, paths);
    else if (entry.isFile() && /\.svg$/i.test(entry.name)) paths.push(path);
  }
  return paths;
}

export function importIcons(dir, source, dryRun = false) {
  const { metadata, files } = readCatalogue(dir);
  const incoming = new Map();
  const updates = [];
  let metadataChanged = false;
  const report = { added: [], changed: [], missing: [] };

  for (const path of collect(source).sort()) {
    const name = iconName(basename(path));
    const file = relative(source, path);
    if (file.startsWith('logo' + sep)) continue;
    if (incoming.has(name)) throw Error(`Duplicate icon: ${incoming.get(name)} and ${file}`);
    incoming.set(name, file);
    const category = file.includes(sep) ? file.split(sep)[0] : undefined;
    const svg = readFileSync(path, 'utf8');
    const newIcon = !Object.hasOwn(metadata, name);
    if (newIcon) metadata[name] = { keywords: [] };
    const moved = category && metadata[name].category !== category;
    const edited = files.get(name) !== svg;
    if (newIcon) report.added.push(name);
    else if (edited || moved) report.changed.push(name);
    if (moved) metadata[name].category = category;
    if (newIcon || moved) metadataChanged = true;
    if (edited) updates.push(name);
    files.set(name, svg);
  }
  if (!incoming.size) throw Error(`No SVG files found in ${source}`);
  report.missing = Object.keys(metadata).filter(name => !incoming.has(name));
  validateCatalogue({ metadata, files });

  if (!dryRun) {
    for (const name of updates) {
      writeFileSync(join(dir, 'icons', name + '.svg'), files.get(name));
    }
    if (metadataChanged) {
      writeFileSync(join(dir, 'metadata.json'), JSON.stringify(metadata, null, 2) + '\n');
    }
  }
  return report;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const paths = args.filter(arg => arg !== '--dry-run');
  if (paths.length !== 1 || paths[0].startsWith('-')) {
    console.error('Usage: bun run import:icons <export-folder> [--dry-run]');
    process.exit(1);
  }
  try {
    const report = importIcons(join(import.meta.dir, '..'), paths[0], args.includes('--dry-run'));
    for (const [status, names] of Object.entries(report)) {
      console.log(`${status} (${names.length}): ${names.join(', ')}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
