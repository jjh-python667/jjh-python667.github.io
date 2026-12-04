import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const textFile = /\.(?:css|html|js|json|svg|txt|webmanifest|xml)$/i;

async function listFiles(root, folder = '') {
  const entries = await readdir(path.join(root, folder), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = folder ? folder + '/' + entry.name : entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(root, relative));
    else if (entry.isFile()) files.push(relative);
  }
  return files;
}

export async function warnOrphanAssets(root) {
  const files = await listFiles(root);
  const byName = new Map();
  const candidates = files.filter(file =>
    file.startsWith('assets/') && !/(?:license|provenance|notice|ofl)(?:[./-]|$)/i.test(file));
  for (const file of candidates) {
    const name = path.posix.basename(file);
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(file);
  }

  // Start at documents and public data. Follow relative, absolute and bare
  // filenames so lazy imports, SVG fragments and JS image variants count.
  const pending = files.filter(file => !file.startsWith('assets/') && textFile.test(file));
  const referenced = new Set(pending);
  for (let i = 0; i < pending.length; i++) {
    const body = await readFile(path.join(root, pending[i]), 'utf8');
    const names = body.matchAll(/[a-z0-9_][a-z0-9_.-]*\.[a-z0-9]+/gi);
    for (const [name] of names) {
      for (const file of byName.get(name) || []) {
        if (referenced.has(file)) continue;
        referenced.add(file);
        if (textFile.test(file)) pending.push(file);
      }
    }
  }

  const orphans = candidates.filter(file => !referenced.has(file)).sort();
  if (!orphans.length) return;
  const sizes = await Promise.all(orphans.map(file => stat(path.join(root, file))));
  const bytes = sizes.reduce((sum, file) => sum + file.size, 0);
  console.warn('Potential orphan assets (' + orphans.length + ', ' + Math.round(bytes / 1024) + ' KiB):\n' +
    orphans.map(file => '  ' + file).join('\n'));
}
