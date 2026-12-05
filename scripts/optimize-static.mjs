import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import path from 'node:path';
import { Features, transform } from 'lightningcss';
import { minify } from 'csso';

function minifyStyles(css, content, keepTreeKinds) {
  const code = Buffer.from(css);
  const words = new Set(content.match(/[\w\u0080-\uFFFF-]+/g));
  const unusedSymbols = new Set();
  transform({
    code,
    visitor: {
      Rule: {
        style({ value }) {
          for (const selector of value.selectors) {
            for (const part of selector) {
              if (part.type !== 'class' && part.type !== 'id') continue;
              // Tree node kinds are read from project data and prefixed by the renderer.
              if (keepTreeKinds && part.name.startsWith('kind-')) continue;
              if (!words.has(part.name)) unusedSymbols.add(part.name);
            }
          }
        },
      },
    },
  });
  const pruned = transform({
    code,
    minify: true,
    // Keep legacy media syntax for CSSO, which cannot parse range comparisons.
    include: Features.MediaRangeSyntax | Features.MediaIntervalSyntax,
    unusedSymbols: [...unusedSymbols],
  }).code;
  return Buffer.from(minify(pruned.toString()).css);
}

export async function optimizeStatic(directory) {
  const files = ['index.html', '404.html', 'agent.html', ...(await readdir(path.join(directory, 'projects'))).filter(x => x.endsWith('.html')).map(x => 'projects/' + x)];
  const written = new Map();
  async function readAssets(filename, tags) {
    return Promise.all(tags.map(async tag => {
      const href = tag.match(/(?:src|href)="([^"]+)"/)[1];
      const source = href.startsWith('/') ? path.resolve(directory, '.' + href) : path.resolve(path.dirname(filename), href);
      const relative = path.relative(directory, source);
      if (relative.startsWith('..') || path.isAbsolute(relative) || !relative.startsWith('assets' + path.sep)) throw new Error('Bundle input must stay in assets');
      return readFile(source, 'utf8');
    }));
  }
  async function combine(contents, type, label, selectorContent = '', keepTreeKinds = false) {
    // Stable bundle fingerprints across Windows and Linux checkouts.
    const input = contents.join(type === 'js' ? '\n;\n' : '\n').replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd() + '\n';
    const body = type === 'css'
      ? minifyStyles(input, selectorContent, keepTreeKinds)
      : Buffer.from(input.replace(/\/\/[#@] sourceMappingURL=.*$/gm, ''));
    const digest = createHash('sha256').update(body).digest('hex').slice(0, 12);
    const relative = 'assets/' + (type === 'js' ? 'js/' : 'css/') + label + '-' + digest + '.' + type;
    if (!written.has(relative)) { await mkdir(path.dirname(path.join(directory, relative)), { recursive: true }); await writeFile(path.join(directory, relative), body); written.set(relative, Buffer.byteLength(body)); }
    return '/' + relative;
  }
  for (const file of files) {
    const filename = path.join(directory, file);
    let html = await readFile(filename, 'utf8');
    const scripts = [...html.matchAll(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g)].map(x => x[0]);
    const vendors = scripts.filter(x => x.includes('/vendor/gsap/'));
    const application = scripts.filter(x => !vendors.includes(x));
    const applicationCode = await readAssets(filename, application);
    const archiveEntry = html.match(/<link\b[^>]*\bdata-archive-entry\b[^>]*>/)?.[0];
    const archiveCode = archiveEntry ? await readAssets(filename, [archiveEntry]) : [];
    const selectorContent = [html, ...applicationCode, ...archiveCode].join('\n');
    const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(x => x[0]);
    if (styles.length) {
      const css = await readAssets(filename, styles);
      const url = await combine(css, 'css', 'site', selectorContent, file === 'projects/platform-tree.html');
      for (const [index, tag] of styles.entries()) html = html.replace(tag, index === 0 ? '<link rel="stylesheet" href="' + url + '">' : '');
    }
    const archive = html.match(/<link\b[^>]*\bdata-archive-styles\b[^>]*>/)?.[0];
    if (archive) {
      const css = await readAssets(filename, [archive]);
      const url = await combine(css, 'css', 'site', selectorContent);
      html = html.replace(archive, archive.replace(/href="[^"]+"/, 'href="' + url + '"'));
    }
    if (archiveEntry) {
      const url = await combine(archiveCode, 'js', 'portfolio');
      html = html.replace(archiveEntry, archiveEntry.replace(/href="[^"]+"/, 'href="' + url + '"'));
    }
    const urls = [];
    if (vendors.length) urls.push(await combine(await readAssets(filename, vendors), 'js', 'vendor-gsap'));
    if (application.length) urls.push(await combine(applicationCode, 'js', 'portfolio'));
    for (const [index, tag] of scripts.entries()) html = html.replace(tag, index === 0 ? urls.map(url => '<script src="' + url + '" defer></script>').join('\n') : '');
    await writeFile(filename, html.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, ''));
  }
  // Keep source assets for diagnostics and the independent learning workspace.
  // Precompressed files are also directly usable by Nginx gzip_static.
  async function compress(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const filename = path.join(folder, entry.name);
      if (entry.isDirectory()) await compress(filename);
      else if (/\.(?:html|js|css|json|svg|xml|txt)$/.test(entry.name)) {
        const body = await readFile(filename);
        if (body.length < 512) continue;
        await writeFile(filename + '.gz', gzipSync(body, { level: 9 }));
        await writeFile(filename + '.br', brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }));
      }
    }
  }
  await compress(directory);
  return Object.fromEntries(written);
}
