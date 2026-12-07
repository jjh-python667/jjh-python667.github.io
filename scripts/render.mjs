import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function resolveHref(href, file) {
  if (!href || /^https?:\/\//i.test(href) || href.startsWith('#')) return href;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) throw new Error('Unsupported site link: ' + href);
  if (file === 'index.html' && href.startsWith('index.html#')) return href.slice('index.html'.length);
  if (file === '404.html') return '/' + href.replace(/^\/+/, '');
  if (file.startsWith('projects/')) return '../' + href.replace(/^\/+/, '');
  return href.replace(/^\/+/, '');
}

function headerPartial({site}, file) {
  const e = escapeHtml;
  const href = url => e(resolveHref(url, file));
  const links = site.navigation.map(({label, url, section}) => {
    const current = (section === 'works' && file.startsWith('projects/')) || url === file;
    return '<li><a href="' + href(url) + '"' + (section ? ' data-nav-section="' + e(section) + '"' : '') +
      (current ? ' aria-current="page"' : '') + '>' + e(label) + '</a></li>';
  });
  links.push('<li><a class="ext" href="' + href(site.githubUrl) +
    '" rel="noopener noreferrer" target="_blank">GitHub</a></li>');
  return `<header class="site-header">
  <div class="wrap inner">
    <a class="brand" href="${href('index.html')}">
      <span class="brand-mark" aria-hidden="true">${e(site.brandMark)}</span>
      <span class="brand-text">${e(site.brandName)}</span>
      <span class="brand-sub">${e(site.brandTagline)}</span>
    </a>
    <div class="header-tools">
      <button class="motion-toggle motion-toggle-header" type="button" data-motion-toggle aria-pressed="false" hidden>播放动效</button>
      <button type="button" class="icon-btn cmdk-trigger" data-cmdk-open aria-haspopup="dialog" aria-controls="cmdk" aria-label="打开命令板">
        <span aria-hidden="true">⌘</span><span class="cmdk-kbd">K</span>
      </button>
      <button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="切换浅色或深色主题">
        <span class="theme-icon-light" aria-hidden="true">🌙</span><span class="theme-icon-dark" aria-hidden="true">☀️</span>
      </button>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="打开导航">
        <span aria-hidden="true">☰</span>
      </button>
    </div>
    <nav class="site-nav" id="site-nav" aria-label="主导航">
      <ul>${links.join('')}</ul>
    </nav>
  </div>
</header>
<div class="scroll-progress" data-scroll-progress data-progress="0" aria-hidden="true"></div>`;
}

function footerPartial({site}, icp) {
  const e = escapeHtml;
  const filing = icp ? '<p class="icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">' +
    e(icp) + '</a></p>' : '<p class="icp" hidden data-icp-placeholder></p>';
  return `<footer class="site-footer">
  <div class="wrap row">
    <div><p>${e(site.footerLine)}</p>${filing}</div>
    <p><a href="${e(site.githubUrl)}" rel="noopener noreferrer" target="_blank">${e(site.handle)}</a></p>
  </div>
</footer>`;
}

function commandPartial(portfolioCfg, file) {
  const e = escapeHtml;
  const items = portfolioCfg.cmdk.map((item, i) => {
    const action = item.action || 'goto';
    const hrefAttr = item.href ? ' data-href="' + e(resolveHref(item.href, file)) + '"' : '';
    const fallback = item.fallback ? ' data-fallback-href="' + e(resolveHref(item.fallback, file)) + '"' : '';
    const extAttr = item.external ? ' data-external="1"' : '';
    const kwAttr = item.keywords ? ' data-keywords="' + e(item.keywords) + '"' : '';
    return '      <li role="presentation"><button type="button" class="cmdk-item" id="cmdk-option-' + i +
      '" role="option" data-cmdk-action="' + e(action) + '"' + hrefAttr + fallback + extAttr + kwAttr + ' aria-selected="false">' +
      e(item.label) + '<span class="hint">' + e(item.hint || '') + '</span></button></li>';
  }).join('\n');
  return [
    '<div class="cmdk-backdrop" id="cmdk-backdrop" data-cmdk-backdrop hidden>',
    '  <div class="cmdk" id="cmdk" role="dialog" aria-modal="true" aria-label="命令板" tabindex="-1">',
    '    <div class="cmdk-head"><strong>快速跳转与指令</strong><span class="hint">Esc 关闭</span></div>',
    '    <div class="cmdk-search-wrap"><input type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="cmdk-list" data-cmdk-search placeholder="搜索作品、技术或指令" aria-label="搜索作品、技术或指令" autocomplete="off"></div>',
    '    <ul class="cmdk-list" id="cmdk-list" role="listbox" aria-label="命令">',
    items,
    '    </ul>',
    '    <p class="cmdk-empty" data-cmdk-empty role="status" hidden>未找到匹配项。</p>',
    '    <div class="cmdk-foot">↑ ↓ 选择 · Enter 执行</div>',
    '  </div>',
    '</div>',
    '<dialog class="artisan-shortcuts-dialog" id="site-shortcuts" aria-labelledby="site-shortcuts-title">',
    '  <div class="artisan-shortcuts-head"><strong id="site-shortcuts-title">键盘快捷键</strong><form method="dialog"><button type="submit" class="btn btn-ghost" autofocus>关闭</button></form></div>',
    '  <ul class="artisan-shortcuts-list">',
    '    <li><span>打开命令板</span><kbd>Ctrl / ⌘ + K</kbd></li>',
    '    <li><span>查看快捷键</span><kbd>?</kbd></li>',
    '    <li><span>命令板内选择与执行</span><kbd>↑ ↓ · Enter</kbd></li>',
    '    <li><span>关闭弹窗或退出三维书</span><kbd>Esc</kbd></li>',
    '    <li><span>三维书内翻页</span><kbd>← →</kbd></li>',
    '  </ul>',
    '</dialog>'
  ].join('\n');
}

function buildJsonLd(portfolioCfg, file, html) {
  const baseUrl = portfolioCfg.site.baseUrl.replace(/\/+$/, '');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const pageTitle = titleMatch ? titleMatch[1].trim() : portfolioCfg.site.name;
  const pageDesc = descMatch ? descMatch[1].trim() : portfolioCfg.site.description;
  const pageUrl = file === 'index.html' ? baseUrl + '/' : baseUrl + '/' + file;

  const person = {
    '@type': 'Person',
    '@id': baseUrl + '/#author',
    name: portfolioCfg.author.name,
    alternateName: portfolioCfg.author.alternateName,
    url: baseUrl + '/',
    sameAs: [portfolioCfg.site.githubUrl],
    description: portfolioCfg.author.role,
    knowsAbout: portfolioCfg.author.knowsAbout
  };

  const website = {
    '@type': 'WebSite',
    '@id': baseUrl + '/#website',
    url: baseUrl + '/',
    name: portfolioCfg.site.name,
    description: portfolioCfg.site.description,
    inLanguage: portfolioCfg.site.locale,
    author: { '@id': person['@id'] }
  };
  const graph = [person, website];
  if (file !== 'index.html') {
    const page = {
      '@type': 'WebPage',
      '@id': pageUrl + '#page',
      url: pageUrl,
      name: pageTitle,
      description: pageDesc,
      inLanguage: portfolioCfg.site.locale,
      isPartOf: { '@id': website['@id'] },
      author: { '@id': person['@id'] }
    };
    graph.push(page);
    const project = portfolioCfg.works.flatMap(group => group.projects).find(item => item.href === file);
    if (project?.repository) {
      const sourceId = pageUrl + '#source';
      page.mainEntity = { '@id': sourceId };
      graph.push({
        '@type': 'SoftwareSourceCode',
        '@id': sourceId,
        name: project.title,
        codeRepository: project.repository,
        url: pageUrl,
        author: { '@id': person['@id'] }
      });
    }
  }
  const safeJson = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return '  <script type="application/ld+json">' + safeJson + '</script>\n';
}

function themeTokens({theme}) {
  return [['light', ':root'], ['dark', ':root[data-theme="dark"]']].map(([mode, selector]) => {
    const tokens = Object.entries(theme?.[mode] || {}).map(([name, value]) => {
      if (!['accent', 'accent-hover', 'accent-soft'].includes(name) || !/^#[0-9a-f]{6}$/i.test(value)) {
        throw new Error('Invalid theme token: ' + mode + '.' + name);
      }
      return '--' + name + ': ' + value + ';';
    });
    return tokens.length ? selector + ' { ' + tokens.join(' ') + ' }' : '';
  }).filter(Boolean).join('\n');
}

function includePartial(page, name, fragment, file) {
  const marker = '<!-- @include ' + name + ' -->';
  if (!page.includes(marker)) throw new Error(file + ' is missing the ' + name + ' partial');
  return page.replace(marker, () => fragment);
}

function applyPageMetadata(page, {site}, file) {
  const e = escapeHtml;
  const root = site.baseUrl.replace(/\/+$/, '');
  const canonical = root + '/' + (file === 'index.html' ? '' : file);
  const property = (html, name, value) => html.replace(
    new RegExp('(<meta (?:property|name)="' + name + '" content=")[^"]*"', 'i'),
    (_, open) => open + e(value) + '"'
  );
  let updated = page
    .replace(/(<html lang=")[^"]*"/i, (_, open) => open + e(site.locale) + '"')
    .replace(/(<link rel="canonical" href=")[^"]*"/i, (_, open) => open + e(canonical) + '"');
  for (const [name, value] of [
    ['og:url', canonical],
    ['og:locale', site.locale.replace('-', '_')],
    ['og:site_name', site.name],
    ['og:image', site.ogImage],
    ['twitter:image', site.ogImage]
  ]) updated = property(updated, name, value);
  if (file === 'index.html') {
    for (const [name, value] of [
      ['description', site.description],
      ['og:description', site.description],
      ['twitter:description', site.description],
      ['og:title', site.name],
      ['twitter:title', site.name]
    ]) updated = property(updated, name, value);
  }
  return updated;
}

async function renderPortfolioChapters(directory, chapters) {
  if (chapters.length !== 6 || chapters.some((chapter, index) =>
    chapter.index !== index || chapter.num !== String(index).padStart(2, '0') || !chapter.title)) {
    throw new Error('Expected the book cover and five ordered portfolio chapters');
  }
  const file = path.join(directory, 'assets/js/book-core.js');
  const engine = await readFile(file, 'utf8');
  const declaration = /^(  export const PORTFOLIO_CHAPTERS = )\[[\s\S]*?^  \];/m;
  if (!declaration.test(engine)) throw new Error('Missing PORTFOLIO_CHAPTERS declaration');
  const data = JSON.stringify(chapters, null, 2).replace(/\n/g, '\n  ');
  await writeFile(file, engine.replace(declaration, (_, prefix) => prefix + data + ';'));
}

function renderHomepageConfig(html, {site, author, chapters, works}) {
  const e = escapeHtml;
  const github = e(resolveHref(site.githubUrl, 'index.html'));
  const groups = new Map(works.map(group => [group.id, group]));
  const projectCount = works.reduce((count, group) => count + group.projects.length, 0);
  const projectCards = /<article\b[^>]*data-project="([^"]+)"[^>]*>[\s\S]*?<\/article>/g;
  const cards = new Map(Array.from(html.matchAll(projectCards), ([markup, id]) => [id, markup]));
  const renderCard = project => {
    const markup = cards.get(project.id);
    if (!markup) throw new Error('Missing homepage card: ' + project.id);
    const oldHref = markup.match(/<a class="card-title-link" href="([^"]+)"/)?.[1];
    if (!oldHref) throw new Error('Missing homepage card link: ' + project.id);
    const card = markup
      .replace(/data-tags="[^"]*"/, () => 'data-tags="' + e(project.tags.join(',')) + '"')
      .replace(/(<a class="card-title-link" href="[^"]+">)[^<]+/, (_, a) => a + e(project.title))
      .replaceAll('href="' + oldHref, () => 'href="' + e(resolveHref(project.href, 'index.html')));
    if (!project.repository) return card;
    return card.replace(/(<a\b[^>]*\bhref=")https:\/\/github\.com\/[^"]+("[^>]*>查看源码<\/a>)/,
      (_, open, close) => open + e(resolveHref(project.repository, 'index.html')) + close);
  };
  return html
    .replace(/<title>[^<]+<\/title>/, () => '<title>' + e(site.name) + '</title>')
    .replace(/(data-project-count role="status">)[^<]*/, (_, open) => open + projectCount + ' 个作品')
    .replace(/(<a class="hero-intro" href=")[^"]*("[^>]*><img\b[^>]*><span>)[^<]*(<small>)[^<]*/,
      (_, open, name, handle) => open + github + name + e(author.name) + handle + e(site.handle))
    .replace(/(<h1 id="hero-title">)[^<]*/, (_, open) => open + e(site.brandName) + '的')
    .replace(/(<h2 id="about-title"[^>]*>[^<]*<\/h2>\s*<p>)[^<]*/, (_, open) => open + e(author.bio))
    .replace(/(<a\b[^>]*\bhref=")[^"]*("[^>]*>访问 GitHub<\/a>)/, (_, open, close) => open + github + close)
    .replace(/(<dialog\b[^>]*\bid="archive-stage"[^>]*\baria-label=")[^"]*/, (_, open) => open + e(site.brandName) + '的作品集')
    .replace(/(<span class="archive-cover-seal">)[^<]+/, (_, open) => open + e(site.brandMark))
    .replace(/(<span class="archive-cover-title">)[^<]+/, (_, open) => open + e(site.brandName))
    .replace(/(<button[^>]*data-home-chapter="([1-5])"[^>]*>)[^<]+/g,
      (_, open, index) => open + e(chapters[index].title))
    .replace(/<section class="works-group[^"]*" id="works-([a-z-]+)"[\s\S]*?<\/section>/g, (section, id) => {
      const group = groups.get(id);
      if (!group) throw new Error('Missing homepage group: ' + id);
      const existing = [...section.matchAll(projectCards)];
      if (!existing.length) throw new Error('No homepage project slots in ' + id);
      const start = existing[0].index;
      const last = existing.at(-1);
      const end = last.index + last[0].length;
      return (section.slice(0, start) + group.projects.map(renderCard).join('\n            ') + section.slice(end))
        .replace(/(<h3 id="works-group-[a-z-]+-title">)[^<]+/, (_, open) => open + e(group.title));
    });
}

export async function renderSite(directory, { requireIcp = false } = {}) {
  const config = JSON.parse(await readFile(path.join(directory, 'data/site.json'), 'utf8'));
  const growth = JSON.parse(await readFile(path.join(directory, 'data/growth.json'), 'utf8'));
  const portfolioCfg = JSON.parse(await readFile(path.join(directory, 'data/portfolio.config.json'), 'utf8'));
  const icp = config.icp_number.trim();
  if (requireIcp && !icp) throw new Error("Fill the approved ICP number in site/data/site.json before releasing to the Shanghai ECS.");
  if (icp && !/^[\u4e00-\u9fff]ICP备\d{6,12}号(?:-\d+)?$/.test(icp)) throw new Error('Check the ICP number in site/data/site.json');
  const e = escapeHtml;
  const milestones = JSON.parse(await readFile(path.join(directory, 'data/milestones.json'), 'utf8'));
  const deliveryDate = item => '<time datetime="' + e(item.date) + '">' + e(item.date) + '</time>';
  const renderBookLinks = item => Array.isArray(item.bookLinks) && item.bookLinks.length
    ? ' <span class="book-chapter-jumps">' + item.bookLinks.map(link =>
        '<a class="book-chapter-jump" href="?book=' + e(link.chapter) + '" data-open-book-chapter="' +
        e(link.chapter) + '" data-fallback-href="' + e(link.fallback || '#works') + '">' + e(link.label) + '</a>'
      ).join('') + '</span>'
    : '';
  const extAttrs = href => /^https?:\/\//i.test(href || '') ? ' target="_blank" rel="noopener noreferrer"' : '';
  const updateHtml = milestones.map(item => '<article class="update-item">' + deliveryDate(item) +
    '<div><h3><a href="' + e(item.href) + '"' + extAttrs(item.href) + '>' + e(item.title) + '</a></h3><p>' +
    e(item.summary) + '</p>' + renderBookLinks(item) + '</div></article>').join('');
  const latest = milestones[0];
  const latestDelivery = latest ? deliveryDate(latest) + ' <a href="' + e(latest.href) + '"' + extAttrs(latest.href) + '>' +
    e(latest.title) + '</a>' + renderBookLinks(latest) : '';
  const growthIds = new Set();
  const shadowOrders = new Set();
  const growthDate = /^\d{4}-\d{2}-\d{2}$/;
  const renderTimelineItem = item => {
    if (!growthDate.test(item.date)) throw new Error('Invalid growth date');
    if (item.href && !/^(?:#works|projects\/[a-z0-9-]+\.html)$/.test(item.href)) throw new Error('Invalid growth link');
    if (item.id && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id) || growthIds.has(item.id))) throw new Error('Invalid or repeated growth milestone: ' + item.id);
    if (item.id) growthIds.add(item.id);
    const idAttrs = item.id ? ' id="growth-' + e(item.id) + '" data-growth-milestone="' + e(item.id) + '"' : '';
    const shadow = item.shadow;
    if (shadow) {
      if (!item.id || !Number.isInteger(shadow.order) || shadow.order < 0 || shadow.order > 3 || shadowOrders.has(shadow.order) ||
          !/^assets\/img\/[a-z0-9./-]+\.webp$/.test(shadow.img) || (shadow.legacyDate && !growthDate.test(shadow.legacyDate))) {
        throw new Error('Invalid shadow milestone: ' + item.title);
      }
      shadowOrders.add(shadow.order);
    }
    const shadowAttrs = shadow ? ' data-shadow-order="' + shadow.order + '" data-shadow-img="' + e(shadow.img) +
      '" data-shadow-alt="' + e(shadow.alt) + '" data-shadow-title="' + e(shadow.title) + '" data-shadow-detail="' + e(shadow.detail) + '"' +
      (shadow.legacyDate ? ' data-growth-legacy-date="' + e(shadow.legacyDate) + '"' : '') : '';
    return '<li class="timeline-item"' + idAttrs + shadowAttrs + '><div class="timeline-meta-row"><time datetime="' + e(item.date) + '">' + e(item.date) +
      '</time>' + (item.href ? '<a class="timeline-link" href="' + e(item.href) + '">相关作品 →</a>' : '') +
      '</div><div class="timeline-body"><strong>' + e(item.title) + '</strong><p>' + e(item.description) +
      '</p></div></li>';
  };
  const RECENT_DONE_COUNT = 5;
  const recentDone = growth.done.slice(0, RECENT_DONE_COUNT).map(renderTimelineItem).join('');
  const earlierItems = growth.done.slice(RECENT_DONE_COUNT);
  const earlierDone = earlierItems.length
    ? '<details class="growth-earlier"><summary class="growth-earlier-toggle"><span class="label-open">展开更早记录（其余 ' +
      earlierItems.length + ' 条）</span><span class="label-close">收起更早记录</span></summary><ol class="timeline timeline-earlier">' +
      earlierItems.map(renderTimelineItem).join('') + '</ol></details>'
    : '';
  const doing = growth.doing.length
    ? '<ul class="growth-doing-list">' + growth.doing.map((item, idx) =>
      '<li class="current-goal"><span class="growth-goal-index" aria-hidden="true">' + String(idx + 1).padStart(2, '0') +
      '</span><strong>' + e(item.title) + '</strong><p>' + e(item.description) + '</p></li>'
    ).join('') + '</ul>'
    : '<p class="empty">下一件想做的事，还在酝酿。</p>';
  const indexPath = path.join(directory, 'index.html');
  let html = renderHomepageConfig(await readFile(indexPath, 'utf8'), portfolioCfg);
  const updatesStart = html.indexOf('      <div class="updates">');
  const updatesEnd = html.indexOf('    </section>', updatesStart);
  const growthStart = html.indexOf('<div class="growth-grid">');
  const growthEnd = html.indexOf('    </section>', growthStart);
  if ([updatesStart, updatesEnd, growthStart, growthEnd].some(i => i < 0)) throw new Error('Expected homepage sections missing');
  html = html.slice(0, growthStart) +
    '<div class="growth-grid">' +
      '<div class="panel growth-panel"><div class="growth-panel-head"><h3>我正在做</h3><span class="growth-panel-count">' +
        growth.doing.length + ' 项推进中</span></div>' + doing +
        '<p class="growth-doing-foot">公开进度与本地仓库同步核对，私有密钥与未脱敏数据留在本地。</p></div>' +
      '<div class="panel growth-panel"><div class="growth-panel-head"><h3>已完成</h3><span class="growth-panel-count">最近 ' +
        Math.min(RECENT_DONE_COUNT, growth.done.length) + ' / 共 ' + growth.done.length + ' 条</span></div>' +
        '<ol class="timeline">' + recentDone + '</ol>' + earlierDone + '</div>' +
    '</div>\n' + html.slice(growthEnd);
  html = html.slice(0, updatesStart) + '<div class="updates">' + updateHtml + '</div>\n' + html.slice(updatesEnd);
  html = html.replace('data-latest-delivery></p>', 'data-latest-delivery>' + latestDelivery + '</p>');
  await writeFile(indexPath, html);
  await renderPortfolioChapters(directory, portfolioCfg.chapters);

  const files = ['index.html', '404.html', 'agent.html', ...(await readdir(path.join(directory, 'projects'))).filter(f => f.endsWith('.html')).map(f => 'projects/' + f)];
  const tokens = themeTokens(portfolioCfg);
  for (const file of files) {
    const filename = path.join(directory, file);
    let page = applyPageMetadata(await readFile(filename, 'utf8'), portfolioCfg, file);
    page = includePartial(page, 'header', headerPartial(portfolioCfg, file), file);
    page = includePartial(page, 'footer', footerPartial(portfolioCfg, icp), file);
    page = includePartial(page, 'cmdk', commandPartial(portfolioCfg, file), file);

    if (!page.includes('application/ld+json')) {
      const ld = buildJsonLd(portfolioCfg, file, page);
      if (ld) page = page.replace('</head>', ld + '</head>');
    }
    const headStyles = [
      '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }',
      tokens || ''
    ].filter(Boolean).join('\n');
    if (headStyles) page = page.replace('</head>', () => '  <style>\n' + headStyles + '\n  </style>\n</head>');

    const artisanJsSrc = resolveHref('assets/js/artisan-motion.js', file);
    if (!page.includes('artisan-motion.js')) {
      page = page.replace('</body>', '<script src="' + artisanJsSrc + '" defer></script>\n</body>');
    }

    await writeFile(filename, page);
  }
}
